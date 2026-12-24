const crypto = require("crypto");
const mongoose = require("mongoose");
const Razorpay = require("razorpay");
const Plan = require("../models/pricing.model");
const Payment = require("../models/payment.model");
const User = require("../models/User.model");
const {
  DAY,
  getMembershipSummary,
} = require("../services/membershipService");

const MIN_AMOUNT_PAISE = 100; // Razorpay's minimum order amount

let razorpayClient = null;
const getRazorpay = () => {
  const { RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET } = process.env;
  if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) return null;
  if (!razorpayClient) {
    razorpayClient = new Razorpay({
      key_id: RAZORPAY_KEY_ID,
      key_secret: RAZORPAY_KEY_SECRET,
    });
  }
  return razorpayClient;
};

const requireEmployer = (req, res) => {
  if (req.user?.role !== "employer") {
    res.status(403).json({
      success: false,
      message: "Membership plans are available to employer accounts only",
    });
    return false;
  }
  return true;
};

// GET /membership/me
exports.getMyMembership = async (req, res) => {
  try {
    if (!requireEmployer(req, res)) return;
    const membership = await getMembershipSummary(req.user);
    res.json({ success: true, membership });
  } catch (err) {
    console.error("Error fetching membership:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// POST /membership/create-order   body: { planId }
// The amount always comes from the plan in the database, never the client.
exports.createOrder = async (req, res) => {
  try {
    if (!requireEmployer(req, res)) return;

    const { planId } = req.body;
    if (!planId || !mongoose.isValidObjectId(planId)) {
      return res
        .status(400)
        .json({ success: false, message: "A valid planId is required" });
    }

    const plan = await Plan.findById(planId);
    if (!plan) {
      return res.status(404).json({ success: false, message: "Plan not found" });
    }
    if (!Number.isInteger(plan.amount) || plan.amount < MIN_AMOUNT_PAISE) {
      return res.status(400).json({
        success: false,
        message: "This plan is free and does not need a payment",
      });
    }

    const razorpay = getRazorpay();
    if (!razorpay) {
      console.error("Razorpay keys are missing from the environment");
      return res
        .status(500)
        .json({ success: false, message: "Payments are not configured" });
    }

    // receipt: max 40 characters
    const receipt = `mbr_${String(req.user._id).slice(-10)}_${Date.now()}`;

    let order;
    try {
      order = await razorpay.orders.create({
        amount: plan.amount,
        currency: plan.currency || "INR",
        receipt,
        notes: {
          userId: String(req.user._id),
          planId: String(plan._id),
          plan: plan.slug || plan.title,
        },
      });
    } catch (err) {
      console.error("Razorpay order creation failed:", err?.error || err);
      // Bad API keys. Not sent as 401: the app treats 401 as "log the user out".
      if (err?.statusCode === 401) {
        return res.status(502).json({
          success: false,
          message: "The payment gateway rejected our credentials. Please try again later.",
        });
      }
      return res.status(500).json({
        success: false,
        message: err?.error?.description || "Could not start the payment",
      });
    }

    await Payment.create({
      user: req.user._id,
      plan: plan._id,
      planSlug: plan.slug,
      amount: order.amount,
      currency: order.currency,
      receipt,
      orderId: order.id,
      status: "created",
    });

    res.json({
      success: true,
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
      key_id: process.env.RAZORPAY_KEY_ID, // public key; the secret never leaves the server
      plan: { _id: plan._id, title: plan.title },
    });
  } catch (err) {
    console.error("Error creating order:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const signatureMatches = (orderId, paymentId, signature) => {
  const expected = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(String(signature), "utf8");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
};

// POST /membership/verify-payment
// body: { razorpay_order_id, razorpay_payment_id, razorpay_signature }
exports.verifyPayment = async (req, res) => {
  try {
    if (!requireEmployer(req, res)) return;

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      req.body;
    if (
      typeof razorpay_order_id !== "string" || !razorpay_order_id ||
      typeof razorpay_payment_id !== "string" || !razorpay_payment_id ||
      typeof razorpay_signature !== "string" || !razorpay_signature
    ) {
      return res.status(400).json({
        success: false,
        message: "razorpay_order_id, razorpay_payment_id and razorpay_signature are required",
      });
    }
    if (!process.env.RAZORPAY_KEY_SECRET) {
      return res
        .status(500)
        .json({ success: false, message: "Payments are not configured" });
    }

    // the order must be one this user created
    const payment = await Payment.findOne({
      orderId: razorpay_order_id,
      user: req.user._id,
    });
    if (!payment) {
      return res
        .status(400)
        .json({ success: false, message: "Unknown order for this account" });
    }

    if (!signatureMatches(razorpay_order_id, razorpay_payment_id, razorpay_signature)) {
      return res
        .status(400)
        .json({ success: false, message: "Payment verification failed" });
    }

    // already processed (e.g. the request was retried): don't extend twice
    if (payment.status === "paid") {
      if (payment.paymentId !== razorpay_payment_id) {
        return res
          .status(400)
          .json({ success: false, message: "This order has already been paid" });
      }
      const user = await User.findById(req.user._id);
      return res.json({
        success: true,
        message: "Payment already verified",
        membership: await getMembershipSummary(user),
      });
    }

    // mark paid only once, even if two verify requests race
    const updated = await Payment.findOneAndUpdate(
      { _id: payment._id, status: "created" },
      {
        $set: {
          status: "paid",
          paymentId: razorpay_payment_id,
          signature: razorpay_signature,
          paidAt: new Date(),
        },
      },
      { new: true }
    );
    if (!updated) {
      const user = await User.findById(req.user._id);
      return res.json({
        success: true,
        message: "Payment already verified",
        membership: await getMembershipSummary(user),
      });
    }

    const plan = await Plan.findById(payment.plan);
    if (!plan) {
      console.error("Paid plan no longer exists:", payment.plan, razorpay_payment_id);
      return res.status(500).json({
        success: false,
        message: "Payment received but the plan could not be found. Please contact support.",
      });
    }

    // Renewing the same plan early adds time to the end; a new plan starts now.
    const now = new Date();
    const current = req.user.membership;
    const renewing =
      current?.plan && String(current.plan) === String(plan._id) &&
      current.expiresAt && current.expiresAt > now;
    const startedAt = renewing ? current.startedAt || now : now;
    const periodStart = renewing ? current.expiresAt : now;
    const expiresAt = new Date(
      periodStart.getTime() + (Number(plan.durationDays) || 30) * DAY
    );

    await User.updateOne(
      { _id: req.user._id },
      {
        $set: {
          membership: {
            plan: plan._id,
            planSlug: plan.slug,
            planTitle: plan.title,
            startedAt,
            expiresAt,
            lastPaymentId: razorpay_payment_id,
          },
        },
      }
    );

    const user = await User.findById(req.user._id);
    res.json({
      success: true,
      message: `${plan.title} plan activated`,
      membership: await getMembershipSummary(user),
    });
  } catch (err) {
    console.error("Error verifying payment:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

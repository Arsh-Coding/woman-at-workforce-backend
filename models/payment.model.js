const mongoose = require("mongoose");

// One record per Razorpay order created for a membership purchase.
const paymentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    plan: { type: mongoose.Schema.Types.ObjectId, ref: "Plan", required: true },
    planSlug: { type: String },
    amount: { type: Number, required: true }, // paise
    currency: { type: String, default: "INR" },
    receipt: { type: String, required: true },
    orderId: { type: String, required: true, unique: true }, // razorpay_order_id
    paymentId: { type: String }, // razorpay_payment_id
    signature: { type: String }, // razorpay_signature
    status: {
      type: String,
      enum: ["created", "paid"],
      default: "created",
    },
    paidAt: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Payment", paymentSchema, "payments");

const express = require("express");
const auth = require("../middlewares/auth");
const {
  getMyMembership,
  createOrder,
  verifyPayment,
} = require("../controller/membershipController");

const router = express.Router();

router.get("/me", auth, getMyMembership);
router.post("/create-order", auth, createOrder);
router.post("/verify-payment", auth, verifyPayment);

module.exports = router;

const express = require("express");
const router = express.Router();
const { getAllPlans } = require("../controller/planController");

// GET all plans
router.get("/", getAllPlans);

// Plans are created and updated with scripts/seedPlans.js.
// The old open `POST /plans` route was removed: it had no authentication,
// so anyone could create a plan (including a free copy of a paid one).

module.exports = router;

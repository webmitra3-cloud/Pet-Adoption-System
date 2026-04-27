const express = require("express");
const {
  initiateKhaltiPayment,
  verifyKhaltiPayment,
} = require("../controllers/paymentController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/khalti/initiate", protect, authorize("user"), initiateKhaltiPayment);
router.post("/khalti/verify", protect, authorize("user"), verifyKhaltiPayment);

module.exports = router;

const express = require("express");
const {
  getAdminDashboard,
  getVendorDashboard,
} = require("../controllers/dashboardController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/admin", protect, authorize("admin"), getAdminDashboard);
router.get("/vendor", protect, authorize("vendor"), getVendorDashboard);

module.exports = router;

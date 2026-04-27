const express = require("express");
const {
  createAdoptionRequest,
  getMyAdoptionRequests,
  getVendorAdoptionRequests,
  getAllAdoptionRequests,
  updateAdoptionRequestStatus,
} = require("../controllers/adoptionController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", protect, authorize("user"), createAdoptionRequest);
router.get("/mine", protect, authorize("user"), getMyAdoptionRequests);
router.get("/vendor", protect, authorize("vendor"), getVendorAdoptionRequests);
router.get("/admin", protect, authorize("admin"), getAllAdoptionRequests);
router.put("/:id/status", protect, authorize("vendor", "admin"), updateAdoptionRequestStatus);

module.exports = router;

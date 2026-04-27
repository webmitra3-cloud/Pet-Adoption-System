const express = require("express");
const {
  getPets,
  getPetById,
  getMyPets,
  createPet,
  updatePet,
  deletePet,
} = require("../controllers/petController");
const { protect, authorize } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

router.get("/", getPets);
router.get("/mine", protect, authorize("vendor", "admin"), getMyPets);
router.get("/:id", getPetById);
router.post("/", protect, authorize("vendor", "admin"), upload.array("images", 6), createPet);
router.put("/:id", protect, authorize("vendor", "admin"), upload.array("images", 6), updatePet);
router.delete("/:id", protect, authorize("vendor", "admin"), deletePet);

module.exports = router;

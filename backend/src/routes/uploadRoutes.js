const express = require("express");
const {
  uploadSingleImage,
  uploadMultipleImages,
} = require("../controllers/uploadController");
const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

router.use(protect);

router.post("/single", upload.single("image"), uploadSingleImage);
router.post("/multiple", upload.array("images", 6), uploadMultipleImages);

module.exports = router;

const express = require("express");
const {
  getHomeContent,
  updateHomeContent,
} = require("../controllers/siteContentController");
const { protect, authorize } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

router.get("/home", getHomeContent);
router.put(
  "/home",
  protect,
  authorize("admin"),
  upload.single("homeHeroImageFile"),
  updateHomeContent
);

module.exports = router;

const SiteContent = require("../models/SiteContent");
const asyncHandler = require("../utils/asyncHandler");
const { uploadImage } = require("../utils/cloudinaryUpload");

const getOrCreateContent = async () => {
  let content = await SiteContent.findOne({ key: "main" });

  if (!content) {
    content = await SiteContent.create({ key: "main" });
  }

  return content;
};

const getHomeContent = asyncHandler(async (_req, res) => {
  const content = await getOrCreateContent();

  res.json({
    content: {
      homeHeroImage: content.homeHeroImage || "",
      updatedAt: content.updatedAt,
    },
  });
});

const updateHomeContent = asyncHandler(async (req, res) => {
  const content = await getOrCreateContent();

  if (req.file) {
    content.homeHeroImage = await uploadImage(req.file, "pawpets/site-content");
  } else if (req.body.homeHeroImage !== undefined) {
    content.homeHeroImage = req.body.homeHeroImage;
  }

  const updatedContent = await content.save();

  res.json({
    message: "Home banner updated successfully",
    content: {
      homeHeroImage: updatedContent.homeHeroImage || "",
      updatedAt: updatedContent.updatedAt,
    },
  });
});

module.exports = {
  getHomeContent,
  updateHomeContent,
};

const asyncHandler = require("../utils/asyncHandler");
const {
  ensureCloudinaryConfig,
  uploadImage,
  uploadImages,
} = require("../utils/cloudinaryUpload");

const uploadSingleImage = asyncHandler(async (req, res) => {
  ensureCloudinaryConfig();

  if (!req.file) {
    res.status(400);
    throw new Error("Please select an image to upload");
  }

  const folder = req.body.folder || "pawpets/general";
  const url = await uploadImage(req.file, folder);

  res.status(201).json({
    message: "Image uploaded successfully",
    url,
  });
});

const uploadMultipleImages = asyncHandler(async (req, res) => {
  ensureCloudinaryConfig();

  if (!req.files?.length) {
    res.status(400);
    throw new Error("Please select at least one image to upload");
  }

  const folder = req.body.folder || "pawpets/general";
  const urls = await uploadImages(req.files, folder);

  res.status(201).json({
    message: "Images uploaded successfully",
    urls,
  });
});

module.exports = {
  uploadSingleImage,
  uploadMultipleImages,
};

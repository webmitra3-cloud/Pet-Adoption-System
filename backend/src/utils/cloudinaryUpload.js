const cloudinary = require("../config/cloudinary");

const ensureCloudinaryConfig = () => {
  if (
    !process.env.CLOUDINARY_CLOUD_NAME ||
    !process.env.CLOUDINARY_API_KEY ||
    !process.env.CLOUDINARY_API_SECRET
  ) {
    const error = new Error("Cloudinary environment variables are missing");
    error.statusCode = 500;
    throw error;
  }
};

const uploadImage = async (file, folder = "pawpets/general") => {
  ensureCloudinaryConfig();

  const dataUri = `data:${file.mimetype};base64,${file.buffer.toString("base64")}`;
  const result = await cloudinary.uploader.upload(dataUri, {
    folder,
    resource_type: "image",
  });

  return result.secure_url;
};

const uploadImages = async (files = [], folder = "pawpets/general") => {
  if (!files?.length) {
    return [];
  }

  return Promise.all(files.map((file) => uploadImage(file, folder)));
};

module.exports = {
  ensureCloudinaryConfig,
  uploadImage,
  uploadImages,
};

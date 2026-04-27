import api from "../api/client";

export const uploadService = {
  uploadSingle: async (file, folder = "pawpets/general") => {
    const formData = new FormData();
    formData.append("image", file);
    formData.append("folder", folder);

    return (
      await api.post("/uploads/single", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      })
    ).data;
  },

  uploadMultiple: async (files, folder = "pawpets/general") => {
    const formData = new FormData();
    files.forEach((file) => formData.append("images", file));
    formData.append("folder", folder);

    return (
      await api.post("/uploads/multiple", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      })
    ).data;
  },
};

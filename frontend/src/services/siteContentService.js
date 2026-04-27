import api from "../api/client";

export const siteContentService = {
  getHomeContent: async () => (await api.get("/site-content/home")).data,
  updateHomeContent: async (payload) =>
    (
      await api.put("/site-content/home", payload, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      })
    ).data,
};

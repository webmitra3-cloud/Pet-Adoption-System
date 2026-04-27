import api from "../api/client";

export const adoptionService = {
  create: async (payload) => (await api.post("/adoptions", payload)).data,
  getMine: async () => (await api.get("/adoptions/mine")).data,
  getVendor: async () => (await api.get("/adoptions/vendor")).data,
  getAdmin: async () => (await api.get("/adoptions/admin")).data,
  updateStatus: async (id, payload) => (await api.put(`/adoptions/${id}/status`, payload)).data,
};

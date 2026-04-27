import api from "../api/client";

export const petService = {
  getPets: async (params = {}) => (await api.get("/pets", { params })).data,
  getPet: async (id) => (await api.get(`/pets/${id}`)).data,
  getMine: async () => (await api.get("/pets/mine")).data,
  create: async (payload) => (await api.post("/pets", payload)).data,
  update: async (id, payload) => (await api.put(`/pets/${id}`, payload)).data,
  remove: async (id) => (await api.delete(`/pets/${id}`)).data,
};

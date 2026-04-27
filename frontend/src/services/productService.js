import api from "../api/client";

export const productService = {
  getProducts: async (params = {}) => (await api.get("/products", { params })).data,
  getProduct: async (id) => (await api.get(`/products/${id}`)).data,
  getMine: async () => (await api.get("/products/mine")).data,
  create: async (payload) => (await api.post("/products", payload)).data,
  update: async (id, payload) => (await api.put(`/products/${id}`, payload)).data,
  remove: async (id) => (await api.delete(`/products/${id}`)).data,
};

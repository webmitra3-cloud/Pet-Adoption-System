import api from "../api/client";

export const orderService = {
  getMine: async () => (await api.get("/orders/mine")).data,
  getVendor: async () => (await api.get("/orders/vendor")).data,
  getAdmin: async () => (await api.get("/orders/admin")).data,
  getById: async (id) => (await api.get(`/orders/${id}`)).data,
  track: async (trackingCode) => (await api.get(`/orders/track/${trackingCode}`)).data,
  updateStatus: async (id, payload) => (await api.put(`/orders/${id}/status`, payload)).data,
};

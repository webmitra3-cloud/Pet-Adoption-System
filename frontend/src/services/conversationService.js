import api from "../api/client";

export const conversationService = {
  getAll: async () => (await api.get("/conversations")).data,
  create: async (payload) => (await api.post("/conversations", payload)).data,
  getMessages: async (id) => (await api.get(`/conversations/${id}/messages`)).data,
  sendMessage: async (id, payload) => (await api.post(`/conversations/${id}/messages`, payload)).data,
  markRead: async (id) => (await api.patch(`/conversations/${id}/read`)).data,
};

import api from "../api/client";

export const authService = {
  signup: async (payload) => (await api.post("/auth/signup", payload)).data,
  login: async (payload) => (await api.post("/auth/login", payload)).data,
  getMe: async () => (await api.get("/auth/me")).data,
  updateProfile: async (payload) => (await api.put("/auth/profile", payload)).data,
};

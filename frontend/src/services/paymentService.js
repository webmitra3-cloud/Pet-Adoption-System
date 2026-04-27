import api from "../api/client";

export const paymentService = {
  initiateKhalti: async (payload) => (await api.post("/payments/khalti/initiate", payload)).data,
  verifyKhalti: async (payload) => (await api.post("/payments/khalti/verify", payload)).data,
};

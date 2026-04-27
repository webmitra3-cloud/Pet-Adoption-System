import api from "../api/client";

export const dashboardService = {
  getAdmin: async () => (await api.get("/dashboard/admin")).data,
  getVendor: async () => (await api.get("/dashboard/vendor")).data,
};

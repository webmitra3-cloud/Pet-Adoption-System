import api from "../api/client";

export const adminService = {
  getUsers: async (params = {}) => (await api.get("/admin/users", { params })).data,
  getVendors: async (params = {}) => (await api.get("/admin/vendors", { params })).data,
  getMessages: async () => (await api.get("/admin/messages")).data,
  updateRole: async (id, payload) => (await api.put(`/admin/users/${id}/role`, payload)).data,
  updateUserStatus: async (id, payload) => (await api.put(`/admin/users/${id}/status`, payload)).data,
  updateVendorApproval: async (id, payload) =>
    (await api.put(`/admin/vendors/${id}/approval`, payload)).data,
  removeUser: async (id) => (await api.delete(`/admin/users/${id}`)).data,
};

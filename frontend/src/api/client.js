import axios from "axios";

export const CART_NO_CACHE_HEADERS = {
  "Cache-Control": "no-cache",
  Pragma: "no-cache",
  Expires: "0",
};

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("pawpets_token");
  let nextHeaders = { ...(config.headers || {}) };
  const isCartRequest = typeof config.url === "string" && config.url.startsWith("/cart");
  const isCartGetRequest = isCartRequest && config.method?.toLowerCase() === "get";

  if (token) {
    nextHeaders.Authorization = `Bearer ${token}`;
  }

  if (isCartGetRequest) {
    nextHeaders = { ...nextHeaders, ...CART_NO_CACHE_HEADERS };
    config.params = { ...(config.params || {}), _ts: Date.now() };
  }

  config.headers = nextHeaders;
  config.withCredentials = true;
  return config;
});

export default api;

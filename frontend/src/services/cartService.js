import api, { CART_NO_CACHE_HEADERS } from "../api/client";

const normalizeCartResponse = (data) => {
  if (data?.cart && typeof data.cart === "object" && !Array.isArray(data.cart)) {
    return {
      ...data,
      cart: {
        user: data.cart.user || data.userId || null,
        items: Array.isArray(data.cart.items) ? data.cart.items : [],
        subtotal: Number(data.cart.subtotal || 0),
        _id: data.cart._id || data.cartId || null,
      },
    };
  }

  if (Array.isArray(data?.items)) {
    return {
      ...data,
      cart: {
        user: data.userId || null,
        items: data.items,
        subtotal: Number(data.subtotal || 0),
        _id: data.cartId || null,
      },
    };
  }

  if (Array.isArray(data)) {
    return {
      cart: {
        user: null,
        items: data,
        subtotal: 0,
        _id: null,
      },
    };
  }

  return {
    cart: {
      user: null,
      items: [],
      subtotal: 0,
      _id: null,
    },
  };
};

const fetchFreshCart = async () => {
  const response = await api.get("/cart", {
    headers: CART_NO_CACHE_HEADERS,
    params: { _ts: Date.now() },
  });

  return normalizeCartResponse(response.data);
};

export const cartService = {
  getCart: fetchFreshCart,
  addItem: async (payload) => {
    await api.post("/cart/items", payload, { headers: CART_NO_CACHE_HEADERS });
    return fetchFreshCart();
  },
  updateItem: async (productId, payload) => {
    await api.put(`/cart/items/${productId}`, payload, { headers: CART_NO_CACHE_HEADERS });
    return fetchFreshCart();
  },
  removeItem: async (productId) => {
    await api.delete(`/cart/items/${productId}`, { headers: CART_NO_CACHE_HEADERS });
    return fetchFreshCart();
  },
  clear: async () => {
    await api.delete("/cart/clear", { headers: CART_NO_CACHE_HEADERS });
    return fetchFreshCart();
  },
};

import { format } from "date-fns";

export const formatCurrency = (value = 0) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "NPR",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));

export const formatDate = (value) => {
  if (!value) return "-";
  return format(new Date(value), "MMM dd, yyyy");
};

export const formatDateTime = (value) => {
  if (!value) return "-";
  return format(new Date(value), "MMM dd, yyyy p");
};

export const getRoleHome = (role) => {
  if (role === "admin") return "/admin";
  if (role === "vendor") return "/vendor";
  return "/";
};

export const getConversationTitle = (conversation, currentUserId) => {
  if (conversation.pet?.name) return conversation.pet.name;
  if (conversation.product?.name) return conversation.product.name;
  if (conversation.order?.trackingCode) return conversation.order.trackingCode;

  const other = conversation.participants?.find(
    (item) => String(item._id) !== String(currentUserId)
  );
  return other?.organizationName || other?.name || "Conversation";
};

export const getSubjectBadge = (conversation) => {
  if (conversation.pet) return "Pet";
  if (conversation.product) return "Product";
  if (conversation.order) return "Order";
  return "General";
};

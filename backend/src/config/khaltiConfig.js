const DEFAULT_BASE_URL = "https://dev.khalti.com/api/v2/epayment";
const BASE_URL = process.env.KHALTI_BASE_URL || DEFAULT_BASE_URL;
const NORMALIZED_BASE_URL = BASE_URL.replace(/\/$/, "");

const KHALTI_CONFIG = {
  BASE_URL,
  INITIATE_URL:
    process.env.KHALTI_INITIATE_URL ||
    process.env.KHALTI_INIT_URL ||
    `${NORMALIZED_BASE_URL}/initiate/`,
  LOOKUP_URL: process.env.KHALTI_LOOKUP_URL || `${NORMALIZED_BASE_URL}/lookup/`,
  SECRET_KEY: process.env.KHALTI_SECRET_KEY || "",
  PUBLIC_KEY: process.env.KHALTI_PUBLIC_KEY || "",
  WEBSITE_URL:
    process.env.WEBSITE_URL ||
    process.env.CLIENT_URL ||
    process.env.FRONTEND_URL ||
    "http://localhost:5173",
  TIMEOUT: Number(process.env.KHALTI_TIMEOUT) || 45000,
};

module.exports = KHALTI_CONFIG;

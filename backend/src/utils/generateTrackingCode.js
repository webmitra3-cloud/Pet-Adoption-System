const crypto = require("crypto");

const generateTrackingCode = () =>
  `PAW-${crypto.randomBytes(3).toString("hex").toUpperCase()}-${Date.now()
    .toString()
    .slice(-6)}`;

module.exports = generateTrackingCode;

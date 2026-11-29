const crypto = require("crypto");

const DEFAULT_CLIENT_URL = "http://localhost:5173";

function cleanEmail(value) {
  if (typeof value !== "string") {
    return "";
  }
  return value.trim().toLowerCase();
}

function checkNewPassword(password) {
  if (typeof password !== "string" || password.length < 8) {
    return "password must be at least 8 characters";
  }
  if (Buffer.byteLength(password) > 72) {
    return "password is too long, use 72 characters or fewer";
  }
  return "";
}

function makeResetToken() {
  return crypto.randomBytes(32).toString("hex");
}

function looksLikeResetToken(token) {
  return typeof token === "string" && /^[a-f0-9]{64}$/.test(token);
}

function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

function buildResetLink(clientUrl, token) {
  let base = clientUrl || DEFAULT_CLIENT_URL;
  while (base.endsWith("/")) {
    base = base.slice(0, -1);
  }
  return base + "/reset-password?token=" + token;
}

module.exports = {
  cleanEmail,
  checkNewPassword,
  makeResetToken,
  looksLikeResetToken,
  hashToken,
  buildResetLink,
};

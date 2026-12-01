const crypto = require("crypto");

const DEFAULT_CLIENT_URL = "http://localhost:5173";

// trims spaces and lowercases an email safely
function cleanEmail(value) {
  if (typeof value !== "string") {
    return "";
  }
  return value.trim().toLowerCase();
}

// returns a problem message if the new password is not allowed
function checkNewPassword(password) {
  if (typeof password !== "string" || password.length < 8) {
    return "password must be at least 8 characters";
  }
  if (Buffer.byteLength(password) > 72) {
    return "password is too long, use 72 characters or fewer";
  }
  return "";
}

// makes a random secret code for a password reset
function makeResetToken() {
  return crypto.randomBytes(32).toString("hex");
}

// checks that a reset code has the right shape
function looksLikeResetToken(token) {
  return typeof token === "string" && /^[a-f0-9]{64}$/.test(token);
}

// scrambles a reset code so it is safe to store
function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

// builds the web link the user clicks to reset the password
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

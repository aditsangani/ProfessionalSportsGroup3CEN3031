const test = require("node:test");
const assert = require("node:assert");
const {
  cleanEmail,
  checkNewPassword,
  makeResetToken,
  looksLikeResetToken,
  hashToken,
  buildResetLink,
} = require("./resetRules");

test("email is trimmed and lowercased", function () {
  assert.strictEqual(cleanEmail("  Rohan@UFL.edu "), "rohan@ufl.edu");
});

test("email that is not a string becomes an empty string", function () {
  assert.strictEqual(cleanEmail(undefined), "");
  assert.strictEqual(cleanEmail(42), "");
  assert.strictEqual(cleanEmail({ $ne: "" }), "");
});

test("password under 8 characters is rejected", function () {
  assert.strictEqual(checkNewPassword("short"), "password must be at least 8 characters");
});

test("password that is not a string is rejected", function () {
  assert.notStrictEqual(checkNewPassword(12345678), "");
  assert.notStrictEqual(checkNewPassword(undefined), "");
});

test("password over 72 bytes is rejected", function () {
  assert.notStrictEqual(checkNewPassword("a".repeat(73)), "");
});

test("good password has no error", function () {
  assert.strictEqual(checkNewPassword("goodpassword1"), "");
  assert.strictEqual(checkNewPassword("a".repeat(72)), "");
});

test("a new reset token looks valid and is different each time", function () {
  const first = makeResetToken();
  const second = makeResetToken();
  assert.strictEqual(looksLikeResetToken(first), true);
  assert.notStrictEqual(first, second);
});

test("bad tokens are rejected", function () {
  assert.strictEqual(looksLikeResetToken(""), false);
  assert.strictEqual(looksLikeResetToken("abc"), false);
  assert.strictEqual(looksLikeResetToken(null), false);
  assert.strictEqual(looksLikeResetToken({ $gt: "" }), false);
  assert.strictEqual(looksLikeResetToken("Z".repeat(64)), false);
});

test("hashing the same token gives the same hash and not the token", function () {
  const token = makeResetToken();
  assert.strictEqual(hashToken(token), hashToken(token));
  assert.notStrictEqual(hashToken(token), token);
});

test("reset link uses the default address when none is set", function () {
  assert.strictEqual(buildResetLink(undefined, "abc"), "http://localhost:5173/reset-password?token=abc");
});

test("reset link uses CLIENT_URL and ignores a trailing slash", function () {
  assert.strictEqual(buildResetLink("https://dynasty.example.com/", "abc"), "https://dynasty.example.com/reset-password?token=abc");
});

const express = require("express");
const bcrypt = require("bcrypt");
const User = require("../models/User");
const { makeToken } = require("../middleware/auth");
const { sendResetEmail } = require("../email");
const {
  cleanEmail,
  checkNewPassword,
  makeResetToken,
  looksLikeResetToken,
  hashToken,
  buildResetLink,
} = require("../resetRules");

const router = express.Router();

// creates a new account and logs the person in
router.post("/signup", async function (req, res) {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({ message: "username, email and password are all needed" });
  }
  if (password.length < 8) {
    return res.status(400).json({ message: "password must be at least 8 characters" });
  }

  const taken = await User.findOne({ email: email.toLowerCase() });
  if (taken) {
    return res.status(400).json({ message: "that email already has an account" });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ username, email, passwordHash });

  res.status(201).json({
    token: makeToken(user._id),
    user: { id: user._id, username: user.username, email: user.email },
  });
});

// checks the email and password and logs the person in
router.post("/login", async function (req, res) {
  const { email, password } = req.body;

  const user = await User.findOne({ email: (email || "").toLowerCase() });
  if (!user) {
    return res.status(400).json({ message: "wrong email or password" });
  }

  const matches = await bcrypt.compare(password || "", user.passwordHash);
  if (!matches) {
    return res.status(400).json({ message: "wrong email or password" });
  }

  res.json({
    token: makeToken(user._id),
    user: { id: user._id, username: user.username, email: user.email },
  });
});

// makes a reset link and emails it when the account exists
router.post("/forgot-password", async function (req, res) {
  const body = req.body || {};
  const email = cleanEmail(body.email);
  const reply = { message: "if that email has an account, a reset link was sent" };

  try {
    let user = null;
    if (email) {
      user = await User.findOne({ email: email });
    }

    if (user) {
      const token = makeResetToken();
      user.resetToken = hashToken(token);
      user.resetTokenExpires = new Date(Date.now() + 60 * 60 * 1000);
      await user.save();

      const link = buildResetLink(process.env.CLIENT_URL, token);
      await sendResetEmail(user.email, link);
    }

    res.json(reply);
  } catch (err) {
    console.log("forgot-password error:", err.message);
    res.status(500).json({ message: "could not send reset email, please try again" });
  }
});

// saves a new password if the reset link is still valid
router.post("/reset-password", async function (req, res) {
  const body = req.body || {};

  if (!body.token || !body.password) {
    return res.status(400).json({ message: "token and new password are needed" });
  }

  const passwordError = checkNewPassword(body.password);
  if (passwordError) {
    return res.status(400).json({ message: passwordError });
  }
  if (!looksLikeResetToken(body.token)) {
    return res.status(400).json({ message: "this reset link is not valid or has expired" });
  }

  try {
    const user = await User.findOne({
      resetToken: hashToken(body.token),
      resetTokenExpires: { $gt: new Date() },
    });
    if (!user) {
      return res.status(400).json({ message: "this reset link is not valid or has expired" });
    }

    user.passwordHash = await bcrypt.hash(body.password, 10);
    user.resetToken = undefined;
    user.resetTokenExpires = undefined;
    await user.save();

    res.json({ message: "password updated, you can log in now" });
  } catch (err) {
    console.log("reset-password error:", err.message);
    res.status(500).json({ message: "something went wrong, please try again" });
  }
});

module.exports = router;

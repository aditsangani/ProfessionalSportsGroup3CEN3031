const nodemailer = require("nodemailer");

// emails the password reset link to the user
async function sendResetEmail(to, link) {
  const gmailUser = process.env.GMAIL_USER;
  const gmailPassword = (process.env.GMAIL_APP_PASSWORD || "").replace(/\s/g, "");

  if (!gmailUser || !gmailPassword) {
    throw new Error("Gmail email settings are missing");
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: gmailUser,
      pass: gmailPassword,
    },
  });

  await transporter.sendMail({
    from: `"Dynasty Drafters" <${gmailUser}>`,
    to: to,
    subject: "Reset your Dynasty Drafters password",
    text:
      "We received a request to reset your Dynasty Drafters password.\n\n" +
      "Open this link to choose a new password:\n" +
      link +
      "\n\nThis link expires in one hour.\n" +
      "If you did not request a password reset, you can ignore this email.",
  });
}

module.exports = { sendResetEmail };

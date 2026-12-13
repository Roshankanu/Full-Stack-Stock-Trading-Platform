const nodemailer = require("nodemailer");

const smtpHost = process.env.SMTP_HOST || "smtp.gmail.com";
const smtpPort = Number(process.env.SMTP_PORT || (smtpHost === "smtp.gmail.com" ? 465 : 587));
const smtpSecure = process.env.SMTP_SECURE
  ? process.env.SMTP_SECURE.toLowerCase() === "true"
  : smtpPort === 465;

// Timeouts make a blocked SMTP port fail fast instead of hanging the request.
const transporter = nodemailer.createTransport({
  host: smtpHost,
  port: smtpPort,
  secure: smtpSecure,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
  connectionTimeout: 10000,
  greetingTimeout: 10000,
  socketTimeout: 15000,
});

transporter.verify((error) => {
  if (error) {
    console.warn(
      "Email service connection failed; OTP delivery may be unavailable:",
      error.message
    );
  } else {
    console.log("Email service configured successfully and ready to send OTP");
  }
});

const sendOtpToEmail = async (email, otp, firstName, expiryMinutes = 10) => {
  const html = `
    <div style="font-family: Arial, sans-serif; color: #333; line-height: 1.6;">
      <h2 style="color: #387ed1;">🔐 Zerrodha Email Verification</h2>

      <p>Hi ${firstName || "there"},</p>

      <p>Your one-time password (OTP) to verify your Zerrodha account is:</p>

      <h1 style="background: #e8f1fc; color: #000; padding: 10px 20px; display: inline-block; border-radius: 5px; letter-spacing: 4px;">
        ${otp}
      </h1>

      <p><strong>This OTP is valid for the next ${expiryMinutes} minutes.</strong> Please do not share this code with anyone.</p>

      <p>If you didn’t request this OTP, please ignore this email.</p>

      <p style="margin-top: 20px;">Thanks &amp; Regards,<br/>Zerrodha Security Team</p>

      <hr style="margin: 30px 0;" />

      <small style="color: #777;">This is an automated message. Please do not reply.</small>
    </div>
  `;

  await transporter.sendMail({
    from: `Zerrodha Team <${process.env.EMAIL_USER}>`,
    to: email,
    subject: "Your Zerrodha verification code",
    html,
  });
};

module.exports = sendOtpToEmail;

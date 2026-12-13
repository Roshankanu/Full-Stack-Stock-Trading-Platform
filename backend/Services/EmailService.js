const nodemailer = require("nodemailer");

// Generic SMTP sender. Defaults to Gmail (use a Google App Password).
// NOTE: Render's free plan blocks SMTP ports 25/465/587, so this only works
// on a paid Render instance or on hosts that allow outbound SMTP.
const port = Number(process.env.SMTP_PORT) || 465;

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port,
  secure: port === 465, // 465 = implicit TLS, 587 = STARTTLS
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
  connectionTimeout: 10000,
  greetingTimeout: 10000,
  socketTimeout: 15000,
});

const sendOtpToEmail = async (email, otp, firstName, expiryMinutes = 10) => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    throw new Error("EMAIL_USER and EMAIL_PASS must be set to send OTP emails");
  }

  const html = `
    <div style="font-family: Arial, sans-serif; color: #333; line-height: 1.6;">
      <h2 style="color: #387ed1;">Zerodha Email Verification</h2>
      <p>Hi ${firstName || "there"},</p>
      <p>Your one-time password (OTP) to verify your account is:</p>
      <h1 style="background: #e8f1fc; color: #000; padding: 10px 20px; display: inline-block; border-radius: 5px; letter-spacing: 4px;">
        ${otp}
      </h1>
      <p><strong>This OTP is valid for the next ${expiryMinutes} minutes.</strong> Please do not share this code with anyone.</p>
      <p>If you didn’t request this OTP, please ignore this email.</p>
      <hr style="margin: 30px 0;" />
      <small style="color: #777;">This is an automated message. Please do not reply.</small>
    </div>
  `;

  await transporter.sendMail({
    from: `Zerodha Team <${process.env.EMAIL_FROM || process.env.EMAIL_USER}>`,
    to: email,
    subject: "Your verification code",
    html,
  });
};

module.exports = sendOtpToEmail;
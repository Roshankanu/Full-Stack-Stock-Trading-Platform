const nodemailer = require("nodemailer");

const clean = (value = "") => String(value).trim();

const host = clean(process.env.SMTP_HOST) || "smtp.gmail.com";
const port = Number(process.env.SMTP_PORT) || 587;

const transporter = nodemailer.createTransport({
  host,
  port,
  secure: port === 465, // 465 = implicit TLS, 587 = STARTTLS
  requireTLS: port !== 465,
  family: 4, // force IPv4 (avoids ENETUNREACH on IPv6-less hosts)
  auth: {
    user: clean(process.env.EMAIL_USER),
    // Google shows App Passwords as "abcd efgh ijkl mnop": remove spaces
    pass: clean(process.env.EMAIL_PASS).replace(/\s+/g, ""),
  },
  tls: { servername: host },
  connectionTimeout: 15000,
  greetingTimeout: 15000,
  socketTimeout: 20000,
});

// Turn low-level SMTP errors into a readable cause
const describeError = (err) => {
  switch (err.code) {
    case "EAUTH":
      return "SMTP login rejected: use a 16-character Google App Password (2-Step Verification must be on)";
    case "ETIMEDOUT":
    case "ECONNECTION":
    case "ESOCKET":
    case "ECONNREFUSED":
    case "ENETUNREACH":
      return `Cannot reach ${host}:${port}: the hosting plan probably blocks outbound SMTP`;
    case "EENVELOPE":
      return "Invalid recipient or sender address";
    default:
      return err.message;
  }
};

const assertConfigured = () => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    throw new Error("EMAIL_USER and EMAIL_PASS must be set to send OTP emails");
  }
};

// Call once at startup so misconfiguration shows up in the logs immediately
const verifyEmailTransport = async () => {
  try {
    assertConfigured();
    await transporter.verify();
    console.log(`SMTP ready (${host}:${port})`);
  } catch (err) {
    console.error(`SMTP NOT ready [${err.code || "ERR"}]: ${describeError(err)}`);
  }
};

const escapeHtml = (s = "") =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const sendOtpToEmail = async (email, otp, firstName, expiryMinutes = 10) => {
  assertConfigured();

  const html = `
    <div style="font-family: Arial, sans-serif; color: #333; line-height: 1.6;">
      <h2 style="color: #387ed1;">Zerodha Email Verification</h2>
      <p>Hi ${escapeHtml(firstName) || "there"},</p>
      <p>Your one-time password (OTP) to verify your account is:</p>
      <h1 style="background:#e8f1fc;color:#000;padding:10px 20px;display:inline-block;border-radius:5px;letter-spacing:4px;">${otp}</h1>
      <p><strong>This OTP is valid for the next ${expiryMinutes} minutes.</strong> Do not share this code with anyone.</p>
      <p>If you didn't request this OTP, please ignore this email.</p>
    </div>`;

  try {
    await transporter.sendMail({
      from: `Zerodha Team <${clean(process.env.EMAIL_FROM) || clean(process.env.EMAIL_USER)}>`,
      to: email,
      subject: "Your verification code",
      html,
      text: `Your verification code is ${otp}. It is valid for ${expiryMinutes} minutes.`,
    });
  } catch (err) {
    console.error(`sendMail failed [${err.code || "ERR"}]: ${describeError(err)}`);
    throw err;
  }
};

module.exports = sendOtpToEmail;
module.exports.verifyEmailTransport = verifyEmailTransport;
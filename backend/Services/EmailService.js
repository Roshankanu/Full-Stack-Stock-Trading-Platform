const nodemailer = require("nodemailer");

const clean = (value = "") => String(value).trim();
const host = clean(process.env.SMTP_HOST) || "smtp.gmail.com";
const port = Number(process.env.SMTP_PORT) || 587;

const transporter = nodemailer.createTransport({
  host,
  port,
  secure: port === 465,
  requireTLS: port !== 465,
  family: 4,
  auth: {
    user: clean(process.env.EMAIL_USER),
    pass: clean(process.env.EMAIL_PASS).replace(/\s+/g, ""),
  },
  tls: { servername: host },
  connectionTimeout: 15000,
  greetingTimeout: 15000,
  socketTimeout: 20000,
});

const verifyEmailTransport = async () => {
  if (clean(process.env.BREVO_API_KEY)) {
    console.log("Email transport ready (Brevo HTTP API)");
    return;
  }
  if (clean(process.env.RESEND_API_KEY)) {
    console.log("Email transport ready (Resend HTTP API)");
    return;
  }
  try {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      throw new Error("Set BREVO_API_KEY, RESEND_API_KEY, or EMAIL_USER + EMAIL_PASS");
    }
    await transporter.verify();
    console.log(`SMTP ready (${host}:${port})`);
  } catch (err) {
    console.error(`Email transport NOT ready [${err.code || "ERR"}]: ${err.message}`);
  }
};

const escapeHtml = (s = "") =>
  String(s).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
  );

const sendOtpToEmail = async (email, otp, firstName, expiryMinutes = 10) => {
  const safeName = escapeHtml(firstName) || "there";
  const html = `
    <div style="font-family: Arial, sans-serif; color: #333; line-height: 1.6;">
      <h2 style="color: #387ed1;">Zerodha Email Verification</h2>
      <p>Hi ${safeName},</p>
      <p>Your one-time password (OTP) to verify your account is:</p>
      <h1 style="background:#e8f1fc;color:#000;padding:10px 20px;display:inline-block;border-radius:5px;letter-spacing:4px;">${otp}</h1>
      <p><strong>This OTP is valid for the next ${expiryMinutes} minutes.</strong> Do not share this code with anyone.</p>
      <p>If you didn't request this OTP, please ignore this email.</p>
    </div>`;
  const text = `Your verification code is ${otp}. It is valid for ${expiryMinutes} minutes.`;

  // 1. Brevo HTTP API (free, no custom domain needed, works on Render)
  if (clean(process.env.BREVO_API_KEY)) {
    const senderEmail = clean(process.env.EMAIL_FROM) || clean(process.env.EMAIL_USER);
    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "api-key": clean(process.env.BREVO_API_KEY),
        "Content-Type": "application/json",
        accept: "application/json",
      },
      body: JSON.stringify({
        sender: { name: "Zerodha Clone", email: senderEmail },
        to: [{ email, name: firstName || email }],
        subject: "Your verification code",
        htmlContent: html,
        textContent: text,
      }),
    });

    if (!res.ok) {
      const body = await res.text();
      throw new Error(`Brevo API error (${res.status}): ${body}`);
    }
    return;
  }

  // 2. Resend HTTP API
  if (clean(process.env.RESEND_API_KEY)) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${clean(process.env.RESEND_API_KEY)}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: clean(process.env.EMAIL_FROM) || "Zerodha Clone <onboarding@resend.dev>",
        to: [email],
        subject: "Your verification code",
        html,
        text,
      }),
    });

    if (!res.ok) {
      const body = await res.text();
      throw new Error(`Resend API error (${res.status}): ${body}`);
    }
    return;
  }

  // 3. Nodemailer SMTP fallback (local dev)
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    throw new Error("No email provider configured");
  }
  await transporter.sendMail({
    from: `Zerodha Team <${clean(process.env.EMAIL_FROM) || clean(process.env.EMAIL_USER)}>`,
    to: email,
    subject: "Your verification code",
    html,
    text,
  });
};

module.exports = sendOtpToEmail;
module.exports.verifyEmailTransport = verifyEmailTransport;
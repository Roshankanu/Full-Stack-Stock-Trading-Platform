const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../Models/UsersModel");
const Otp = require("../Models/OtpModel");
const { createSecretToken } = require("../Utils/SecretToken");
const sendOtpToEmail = require("../Services/EmailService");
const otpGenerator = require("../Utils/OtpGenerator");
const response = require("../Utils/ResponseHandler");

const OTP_TTL_MS = 10 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;

const normalizeEmail = (email = "") => String(email).trim().toLowerCase();
const normalizeOtp = (otp = "") => String(otp).trim();

const safeUserResponse = (user) => ({
  id: user._id,
  firstName: user.firstName,
  lastName: user.lastName,
  age: user.age,
  gender: user.gender,
  email: user.email,
  username: user.username,
  createdAt: user.createdAt,
});

const getCookieOptions = () => ({
  httpOnly: true,
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  secure: process.env.NODE_ENV === "production",
  maxAge: 3 * 24 * 60 * 60 * 1000,
});

const setAuthCookie = (res, token) => {
  res.cookie("token", token, getCookieOptions());
};

// SEND / RESEND OTP
const sendSignupOtp = async (req, res) => {
  try {
    const { firstName, lastName, age, gender, email } = req.body || {};
    const normalizedEmail = normalizeEmail(email);

    if (!firstName || !lastName || !age || !gender || !normalizedEmail) {
      return response(res, 400, "All fields are required");
    }

    const numericAge = Number(age);
    if (Number.isNaN(numericAge) || numericAge < 13 || numericAge > 120) {
      return response(res, 400, "Age must be between 13 and 120");
    }

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return response(res, 409, "An account with this email already exists");
    }

    const existingOtp = await Otp.findOne({ email: normalizedEmail });
    if (existingOtp) {
      const elapsed = Date.now() - new Date(existingOtp.lastSentAt).getTime();
      if (elapsed < RESEND_COOLDOWN_MS) {
        const waitSec = Math.ceil((RESEND_COOLDOWN_MS - elapsed) / 1000);
        return response(res, 429, `Please wait ${waitSec}s before requesting a new OTP.`);
      }
    }

    const otp = otpGenerator();

    await sendOtpToEmail(
      normalizedEmail,
      otp,
      firstName.trim(),
      OTP_TTL_MS / 60000
    );

    await Otp.findOneAndUpdate(
      { email: normalizedEmail },
      {
        email: normalizedEmail,
        profile: {
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          age: numericAge,
          gender: gender.trim(),
          email: normalizedEmail,
        },
        otp,
        attempts: 0,
        verified: false,
        verifiedAt: null,
        lastSentAt: new Date(),
        expiresAt: new Date(Date.now() + OTP_TTL_MS),
      },
      { upsert: true, new: true }
    );

    return response(res, 200, "OTP sent to your email successfully", {
      email: normalizedEmail,
      cooldownSeconds: RESEND_COOLDOWN_MS / 1000,
    });
  } catch (error) {
    console.error("send-otp failed:", error.code, error.message);
    return response(
      res,
      502,
      "We couldn't send the verification email right now. Please try again later."
    );
  }
};

// VERIFY OTP
const verifySignupOtp = async (req, res) => {
  try {
    const { email, otp } = req.body || {};
    const normalizedEmail = normalizeEmail(email);
    const normalizedOtp = normalizeOtp(otp);

    if (!normalizedEmail || !normalizedOtp) {
      return response(res, 400, "Email and OTP required");
    }

    const record = await Otp.findOne({ email: normalizedEmail });
    if (!record || record.expiresAt <= new Date()) {
      await Otp.deleteOne({ email: normalizedEmail });
      return response(res, 404, "OTP expired or not found");
    }

    if (record.otp !== normalizedOtp) {
      record.attempts += 1;
      if (record.attempts >= 5) {
        await Otp.deleteOne({ email: normalizedEmail });
        return response(res, 429, "Too many wrong attempts. Request a new OTP.");
      }
      await record.save();
      return response(
        res,
        400,
        `Invalid OTP (${5 - record.attempts} attempts remaining)`
      );
    }

    record.verified = true;
    record.verifiedAt = new Date();
    await record.save();

    return response(res, 200, "OTP verified successfully", {
      email: normalizedEmail,
    });
  } catch (error) {
    console.error(error);
    return response(res, 500, "Internal Server Error");
  }
};

// SIGNUP
const signup = async (req, res) => {
  try {
    const { firstName, lastName, age, gender, email, password } = req.body || {};
    const normalizedEmail = normalizeEmail(email);

    if (!firstName || !lastName || !age || !gender || !normalizedEmail || !password) {
      return res.status(400).json({ success: false, message: "All fields required" });
    }

    if (String(password).length < 6) {
      return res
        .status(400)
        .json({ success: false, message: "Password must be at least 6 characters" });
    }

    const numericAge = Number(age);
    if (Number.isNaN(numericAge) || numericAge < 13 || numericAge > 120) {
      return res.status(400).json({ success: false, message: "Age must be between 13 and 120" });
    }

    const record = await Otp.findOne({ email: normalizedEmail });
    if (!record || !record.verified || record.expiresAt <= new Date()) {
      return res.status(400).json({ success: false, message: "Verify OTP first" });
    }

    const p = record.profile;
    if (
      p.firstName !== firstName.trim() ||
      p.lastName !== lastName.trim() ||
      p.gender !== gender.trim() ||
      p.email !== normalizedEmail ||
      Number(p.age) !== numericAge
    ) {
      return res.status(400).json({ success: false, message: "Signup data mismatch" });
    }

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      await Otp.deleteOne({ email: normalizedEmail });
      return res.status(409).json({ success: false, message: "User already exists" });
    }

    const user = await User.create({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      age: numericAge,
      gender: gender.trim(),
      email: normalizedEmail,
      username: normalizedEmail,
      password,
    });

    await Otp.deleteOne({ email: normalizedEmail });

    const token = createSecretToken(user._id);
    setAuthCookie(res, token);

    return res.json({
      success: true,
      message: "Signup successful",
      token,
      user: safeUserResponse(user),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Signup failed",
    });
  }
};

// LOGIN
const login = async (req, res) => {
  try {
    const { email, password } = req.body || {};
    const normalizedEmail = normalizeEmail(email);

    if (!normalizedEmail || !password) {
      return res.status(400).json({ success: false, message: "Email and password required" });
    }

    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    const token = createSecretToken(user._id);
    setAuthCookie(res, token);

    return res.json({
      success: true,
      message: "Login successful",
      token,
      user: safeUserResponse(user),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Login failed",
    });
  }
};

// CURRENT USER (supports cookie OR Authorization Bearer token)
const currentUser = async (req, res) => {
  try {
    const authHeader = req.headers.authorization || "";
    const bearerToken = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : null;
    const token = req.cookies?.token || bearerToken;

    if (!token) {
      return res.json({ status: false, user: null });
    }

    const decoded = jwt.verify(token, process.env.TOKEN_KEY);
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.json({ status: false, user: null });
    }

    return res.json({
      status: true,
      user: safeUserResponse(user),
    });
  } catch {
    return res.json({ status: false, user: null });
  }
};

// LOGOUT
const logout = (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    secure: process.env.NODE_ENV === "production",
  });

  return res.json({ success: true, message: "Logged out successfully" });
};

module.exports = {
  currentUser,
  login,
  logout,
  sendSignupOtp,
  signup,
  verifySignupOtp,
};
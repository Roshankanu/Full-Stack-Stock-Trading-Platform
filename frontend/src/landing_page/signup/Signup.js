import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "../Auth.css";
import API_BASE_URL, { DASHBOARD_URL } from "../../config";

const initialFormValues = {
  firstName: "",
  lastName: "",
  age: "",
  gender: "",
  email: "",
  otp: "",
  password: "",
  confirmPassword: "",
};

const getPasswordStrength = (pwd) => {
  if (!pwd) return { label: "", color: "#e2e8f0", width: "0%" };
  let score = 0;
  if (pwd.length >= 6) score += 1;
  if (pwd.length >= 10) score += 1;
  if (/[A-Z]/.test(pwd)) score += 1;
  if (/[0-9]/.test(pwd)) score += 1;
  if (/[^A-Za-z0-9]/.test(pwd)) score += 1;

  if (score <= 2) return { label: "Weak", color: "#ef4444", width: "33%" };
  if (score <= 3) return { label: "Medium", color: "#f59e0b", width: "66%" };
  return { label: "Strong", color: "#10b981", width: "100%" };
};

const Signup = () => {
  const [step, setStep] = useState(1);
  const [otpVerified, setOtpVerified] = useState(false);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);
  const [formValues, setFormValues] = useState(initialFormValues);

  const { firstName, lastName, age, gender, email, otp, password, confirmPassword } =
    formValues;
  const strength = getPasswordStrength(password);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const id = setInterval(() => {
      setResendTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [resendTimer]);

  const handleOnChange = (e) => {
    const { name, value } = e.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));
    if (name === "otp") setOtpVerified(false);
  };

  const handleError = (message) => toast.error(message, { position: "bottom-left" });
  const handleSuccess = (message) => toast.success(message, { position: "bottom-right" });

  const sendOtp = async () => {
    if (!firstName || !lastName || !age || !gender || !email) {
      return handleError("First name, last name, age, gender and email are required");
    }
    const numericAge = Number(age);
    if (Number.isNaN(numericAge) || numericAge < 13 || numericAge > 120) {
      return handleError("Age must be between 13 and 120");
    }

    setIsSendingOtp(true);
    try {
      const { data } = await axios.post(
        `${API_BASE_URL}/signup/send-otp`,
        { firstName, lastName, age: numericAge, gender, email },
        { withCredentials: true }
      );

      if (data.status === "success") {
        handleSuccess(data.message || "OTP sent to your email");
        setResendTimer(data?.data?.cooldownSeconds || 60);
        setStep(2);
      } else {
        handleError(data.message || "Unable to send OTP");
      }
    } catch (error) {
      handleError(error?.response?.data?.message || "Unable to send OTP right now");
    } finally {
      setIsSendingOtp(false);
    }
  };

  const verifyOtp = async () => {
    if (!otp.trim()) {
      return handleError("Enter the OTP sent to your email");
    }

    setIsVerifyingOtp(true);
    try {
      const { data } = await axios.post(
        `${API_BASE_URL}/signup/verify-otp`,
        { email, otp: otp.trim() },
        { withCredentials: true }
      );

      if (data.status === "success") {
        setOtpVerified(true);
        handleSuccess(data.message || "OTP verified! Set your password.");
        setStep(3);
      } else {
        handleError(data.message || "OTP verification failed");
      }
    } catch (error) {
      handleError(error?.response?.data?.message || "Unable to verify OTP right now");
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  const createAccount = async () => {
    if (!password) return handleError("Password is required");
    if (password.length < 6) return handleError("Password must be at least 6 characters");
    if (password !== confirmPassword) return handleError("Passwords do not match");
    if (!otpVerified) return handleError("Verify the OTP before setting the password");

    setIsSubmitting(true);
    try {
      const { data } = await axios.post(
        `${API_BASE_URL}/signup`,
        { firstName, lastName, age: Number(age), gender, email, password },
        { withCredentials: true }
      );

      if (data.success) {
        handleSuccess(data.message || "Signup completed successfully!");
        const redirectUrl = data.token
          ? `${DASHBOARD_URL}#token=${encodeURIComponent(data.token)}`
          : DASHBOARD_URL;
        setFormValues(initialFormValues);
        setOtpVerified(false);
        setTimeout(() => {
          window.location.href = redirectUrl;
        }, 1000);
      } else {
        handleError(data.message || "Signup failed");
      }
    } catch (error) {
      handleError(error?.response?.data?.message || "Unable to sign up right now");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (step === 1) return sendOtp();
    if (step === 2) return verifyOtp();
    return createAccount();
  };

  return (
    <div className="auth-page">
      <div className="auth-card auth-card-large">
        <div className="auth-stepper">
          <span>Step {step} of 3</span>
          <p>
            {step === 1 && "Create your profile"}
            {step === 2 && "Verify your email"}
            {step === 3 && "Set your password"}
          </p>
        </div>

        <h2 className="auth-title">Signup Account</h2>

        <form onSubmit={handleFormSubmit} className="auth-form">
          {step === 1 && (
            <>
              <div className="auth-field">
                <label htmlFor="firstName">First Name</label>
                <input
                  type="text"
                  id="firstName"
                  name="firstName"
                  value={firstName}
                  placeholder="Enter your first name"
                  autoComplete="given-name"
                  onChange={handleOnChange}
                />
              </div>

              <div className="auth-field">
                <label htmlFor="lastName">Last Name</label>
                <input
                  type="text"
                  id="lastName"
                  name="lastName"
                  value={lastName}
                  placeholder="Enter your last name"
                  autoComplete="family-name"
                  onChange={handleOnChange}
                />
              </div>

              <div className="auth-field">
                <label htmlFor="age">Age</label>
                <input
                  type="number"
                  id="age"
                  name="age"
                  value={age}
                  min="13"
                  max="120"
                  placeholder="Enter your age (13+)"
                  inputMode="numeric"
                  onChange={handleOnChange}
                />
              </div>

              <div className="auth-field">
                <label htmlFor="gender">Gender</label>
                <select id="gender" name="gender" value={gender} onChange={handleOnChange}>
                  <option value="">Select gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
              </div>

              <div className="auth-field">
                <label htmlFor="email">Email</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={email}
                  placeholder="Enter your email"
                  autoComplete="email"
                  onChange={handleOnChange}
                />
              </div>

              <button type="submit" className="auth-button" disabled={isSendingOtp}>
                {isSendingOtp ? "Sending OTP..." : "Next"}
              </button>
            </>
          )}

          {step === 2 && (
            <>
              <div className="auth-summary">
                <p>{`${firstName} ${lastName}`.trim()}</p>
                <span>{email}</span>
              </div>

              <div className="auth-field">
                <label htmlFor="otp">OTP</label>
                <input
                  type="text"
                  id="otp"
                  name="otp"
                  value={otp}
                  maxLength={6}
                  placeholder="Enter the 6-digit OTP"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  onChange={handleOnChange}
                />
              </div>

              <div className="auth-actions">
                <button type="submit" className="auth-button" disabled={isVerifyingOtp}>
                  {isVerifyingOtp ? "Verifying..." : "Verify & Continue"}
                </button>

                <button
                  type="button"
                  className="auth-button auth-button-secondary"
                  onClick={sendOtp}
                  disabled={isSendingOtp || resendTimer > 0}
                >
                  {resendTimer > 0 ? `Resend in ${resendTimer}s` : "Resend OTP"}
                </button>

                <button
                  type="button"
                  className="auth-button auth-button-secondary"
                  onClick={() => setStep(1)}
                >
                  Edit Email
                </button>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div className="auth-summary">
                <p>{`${firstName} ${lastName}`.trim()}</p>
                <span>{email}</span>
              </div>

              <div className="auth-field">
                <label htmlFor="password">Password</label>
                <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                  <input
                    style={{ flex: 1 }}
                    type={showPassword ? "text" : "password"}
                    id="password"
                    name="password"
                    value={password}
                    placeholder="Set your password (min 6 chars)"
                    autoComplete="new-password"
                    onChange={handleOnChange}
                  />
                  <button
                    type="button"
                    className="auth-button auth-button-secondary"
                    style={{ marginTop: 0, padding: "10px 12px" }}
                    onClick={() => setShowPassword((s) => !s)}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>

                {password && (
                  <div style={{ marginTop: "6px" }}>
                    <div
                      style={{
                        height: "6px",
                        borderRadius: "4px",
                        background: "#e2e8f0",
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          height: "100%",
                          width: strength.width,
                          background: strength.color,
                          transition: "width 0.25s ease",
                        }}
                      />
                    </div>
                    <small style={{ color: strength.color, fontWeight: 600 }}>
                      Strength: {strength.label}
                    </small>
                  </div>
                )}
              </div>

              <div className="auth-field">
                <label htmlFor="confirmPassword">Confirm Password</label>
                <input
                  type={showPassword ? "text" : "password"}
                  id="confirmPassword"
                  name="confirmPassword"
                  value={confirmPassword}
                  placeholder="Re-enter your password"
                  autoComplete="new-password"
                  onChange={handleOnChange}
                />
              </div>

              <button type="submit" className="auth-button" disabled={isSubmitting}>
                {isSubmitting ? "Creating account..." : "Create Account"}
              </button>
            </>
          )}

          <span className="auth-switch">
            Already have an account? <Link to="/login">Login</Link>
          </span>
        </form>
      </div>
      <ToastContainer />
    </div>
  );
};

export default Signup;
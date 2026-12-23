import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import { loginUser } from "../../api/auth";
import { DASHBOARD_URL } from "../../config";
import "../Auth.css";

const Login = () => {
  const [inputValue, setInputValue] = useState({
    email: "",
    password: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleOnChange = (e) => {
    const { name, value } = e.target;

    setInputValue((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleError = (msg) =>
    toast.error(msg, { position: "bottom-left" });

  const handleSuccess = (msg) =>
    toast.success(msg, { position: "bottom-right" });

  const handleSubmit = async (e) => {
    e.preventDefault();

    const email = inputValue.email.trim();
    const password = inputValue.password;

    if (!email || !password) {
      return handleError("All fields are required");
    }

    setIsSubmitting(true);
    try {
      const { data } = await loginUser({ email, password });
      const { success, message, token } = data;

      if (success) {
        handleSuccess(message || "Login successful");

        const redirectUrl = token
          ? `${DASHBOARD_URL}#token=${encodeURIComponent(token)}`
          : DASHBOARD_URL;

        setInputValue({ email: "", password: "" });

        setTimeout(() => {
          window.location.href = redirectUrl;
        }, 1000);
      } else {
        handleError(message || "Login failed");
      }
    } catch (error) {
      handleError(
        error?.response?.data?.message || "Unable to log in right now"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h2 className="auth-title">Login Account</h2>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="auth-field">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              value={inputValue.email}
              placeholder="Enter email"
              onChange={handleOnChange}
              autoComplete="email"
            />
          </div>

          <div className="auth-field">
            <label htmlFor="password">Password</label>
            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
              <input
                style={{ flex: 1 }}
                type={showPassword ? "text" : "password"}
                id="password"
                name="password"
                value={inputValue.password}
                placeholder="Enter password"
                onChange={handleOnChange}
                autoComplete="current-password"
              />
              <button
                type="button"
                className="auth-button auth-button-secondary"
                style={{ marginTop: 0, padding: "10px 12px" }}
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="auth-button"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Logging in..." : "Login"}
          </button>

          <span className="auth-switch">
            Don&apos;t have an account? <Link to="/signup">Signup</Link>
          </span>
        </form>
      </div>

      <ToastContainer />
    </div>
  );
};

export default Login;

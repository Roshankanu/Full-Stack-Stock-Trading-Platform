import React, { useContext } from "react";
import { Link } from "react-router-dom";
import UserContext from "./UserContext";
import { useTheme } from "./ThemeContext";
import { LOGIN_URL } from "../config";

const getInitials = (user) => {
  if (!user) return "GU";
  const first = user.firstName || user.username || "";
  const last = user.lastName || "";
  const initials = `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();
  return initials || first.slice(0, 2).toUpperCase() || "US";
};

const Profile = () => {
  const { user } = useContext(UserContext) || {};
  const { theme, toggleTheme } = useTheme();

  const fullName = user
    ? `${user.firstName || user.username || "User"} ${user.lastName || ""}`.trim()
    : "Guest User";

  const email = user?.email || "Not provided";
  const rawId = user?._id || user?.id || user?.userId || "";
  const userId = rawId
  ? String(rawId).slice(-8).toUpperCase()
  : user?.email
    ? user.email.split("@")[0].toUpperCase()
    : "GUEST";

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = LOGIN_URL || "/";
  };

  return (
    <div className="page-section">
      <div className="page-header">
        <h2 className="page-title">Profile</h2>
        <button type="button" className="btn-danger-outline" onClick={handleLogout}>
          Logout
        </button>
      </div>

      {/* Header Card */}
      <div className="profile-hero-card">
        <div className="profile-hero-avatar">{getInitials(user)}</div>
        <div className="profile-hero-info">
          <h3 className="profile-hero-name">{fullName}</h3>
          <div className="profile-hero-email">{email}</div>
          <div className="profile-hero-badges">
            <span className="filter-pill active">ID: {userId}</span>
            <span className="pill profit">{user ? "Active Account" : "Guest"}</span>
          </div>
        </div>
      </div>

      {/* Details Grid */}
      <div className="funds-grid">
        <div className="funds-card">
          <h3 className="funds-card-title">Account Details</h3>
          <div className="funds-row">
            <span className="funds-row-label">Full Name</span>
            <span className="funds-row-value">{fullName}</span>
          </div>
          <div className="funds-row">
            <span className="funds-row-label">Email</span>
            <span className="funds-row-value">{email}</span>
          </div>
          <div className="funds-row">
            <span className="funds-row-label">Client ID</span>
            <span className="funds-row-value">{userId}</span>
          </div>
          <div className="funds-row">
            <span className="funds-row-label">Segments</span>
            <span className="funds-row-value">NSE, BSE, MF</span>
          </div>
        </div>

        <div className="funds-card">
          <h3 className="funds-card-title">Preferences &amp; Shortcuts</h3>
          <div className="funds-row">
            <span className="funds-row-label">Appearance</span>
            <button type="button" className="btn-outline" onClick={toggleTheme}>
              {theme === "dark" ? "☀️ Light Mode" : "🌙 Dark Mode"}
            </button>
          </div>
          <div className="funds-row">
            <span className="funds-row-label">Portfolio</span>
            <Link to="/holdings" className="profile-quick-link">
              View Holdings →
            </Link>
          </div>
          <div className="funds-row">
            <span className="funds-row-label">Order History</span>
            <Link to="/orders" className="profile-quick-link">
              View Orders →
            </Link>
          </div>
          <div className="funds-row">
            <span className="funds-row-label">Wallet &amp; Margin</span>
            <Link to="/funds" className="profile-quick-link">
              Manage Funds →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
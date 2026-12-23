import React, { useContext, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import UserContext from "./UserContext";
import { useTheme } from "./ThemeContext";
import { LOGIN_URL } from "../config";

const NAV_ITEMS = [
  { label: "Dashboard", path: "/" },
  { label: "Orders", path: "/orders" },
  { label: "Holdings", path: "/holdings" },
  { label: "Positions", path: "/positions" },
  { label: "Funds", path: "/funds" },
  { label: "Apps", path: "/apps" },
];

const getInitials = (user) => {
  if (!user) return "GU";
  const first = user.firstName || user.username || "";
  const last = user.lastName || "";
  const initials = `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();
  return initials || first.slice(0, 2).toUpperCase() || "US";
};

const Menu = () => {
  const location = useLocation();
  const { user } = useContext(UserContext) || {};
  const { theme, toggleTheme } = useTheme();

  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const dropdownRef = useRef(null);

  const displayName = user
    ? `${user.firstName || user.username || "User"} ${user.lastName || ""}`.trim()
    : "Guest";

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    setIsMobileOpen(false);
    setIsProfileOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = LOGIN_URL || "/";
  };

  return (
    <div className="menu-container">
      <div className="menu-left">
        <Link to="/" aria-label="Dashboard home">
          <img src="/logo.png" alt="Logo" className="menu-logo" />
        </Link>
      </div>

      <div className="menus">
        <nav className={`menu-links ${isMobileOpen ? "open" : ""}`}>
          {NAV_ITEMS.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`menu-link ${isActive ? "active" : ""}`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="menu-divider" />

        <button
          type="button"
          className="theme-toggle-btn"
          onClick={toggleTheme}
          title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          aria-label="Toggle color theme"
        >
          {theme === "dark" ? "☀️" : "🌙"}
        </button>

        <div className="profile-wrapper" ref={dropdownRef}>
          <button
            type="button"
            className="profile-btn"
            onClick={() => setIsProfileOpen((prev) => !prev)}
            aria-expanded={isProfileOpen}
          >
            <span className="profile-avatar">{getInitials(user)}</span>
            <span className="profile-name">{displayName}</span>
          </button>

          {isProfileOpen && (
            <div className="profile-dropdown">
              <div className="dropdown-header">
                <div className="dropdown-name">{displayName}</div>
                {user?.email && (
                  <div className="dropdown-email">{user.email}</div>
                )}
              </div>

              <Link
                to="/profile"
                className="dropdown-item"
                style={{ textDecoration: "none" }}
                onClick={() => setIsProfileOpen(false)}
              >
                <span>My Profile</span>
                <span>→</span>
              </Link>

              <button
                type="button"
                className="dropdown-item"
                onClick={toggleTheme}
              >
                <span>Appearance</span>
                <span>{theme === "dark" ? "Dark" : "Light"}</span>
              </button>

              <button
                type="button"
                className="dropdown-item danger"
                onClick={handleLogout}
              >
                <span>Logout</span>
                <span>↪</span>
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          className="mobile-menu-btn"
          onClick={() => setIsMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
        >
          {isMobileOpen ? "✕" : "☰"}
        </button>
      </div>
    </div>
  );
};

export default Menu;
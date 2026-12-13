const runtimeConfig = window.__APP_CONFIG__ || {};

const stripSlash = (url) => url.replace(/\/$/, "");

const API_BASE_URL = stripSlash(runtimeConfig.API_URL || "http://localhost:3002");
export const DASHBOARD_URL = stripSlash(
  runtimeConfig.DASHBOARD_URL || "http://localhost:3001"
);

export default API_BASE_URL;

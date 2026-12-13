const runtimeConfig = window.__APP_CONFIG__ || {};

const stripSlash = (url) => url.replace(/\/$/, "");

const API_BASE_URL = stripSlash(runtimeConfig.API_URL || "http://localhost:3002");
export const LOGIN_URL =
  runtimeConfig.LOGIN_URL || "http://localhost:3000/login";

export default API_BASE_URL;

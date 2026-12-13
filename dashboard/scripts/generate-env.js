// Writes public/env.js so the API / dashboard URLs are injected at build time.
// Usage: node scripts/generate-env.js [--require]
//   --require  fail the build if a variable is missing (used by `npm run build`)
const fs = require("fs");
const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env"), quiet: true });

const required = process.argv.includes("--require");
const keys = {
  API_URL: "http://localhost:3002",
  LOGIN_URL: "http://localhost:3000/login",
};

const config = {};
const missing = [];
for (const [key, fallback] of Object.entries(keys)) {
  if (process.env[key]) {
    config[key] = process.env[key];
  } else {
    config[key] = fallback;
    missing.push(key);
  }
}

if (required && missing.length) {
  console.error(
    `\nBuild stopped: set ${missing.join(", ")} in your hosting environment variables.\n` +
      "Without them the site would call localhost and nothing would work in production.\n"
  );
  process.exit(1);
}

fs.writeFileSync(
  path.resolve(__dirname, "../public/env.js"),
  `window.__APP_CONFIG__ = ${JSON.stringify(config)};\n`
);

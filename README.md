# Full-Stack Stock Trading Platform

Three independent apps in one repo. Deploy each from its own folder:

| Folder       | What it is                  | Suggested host      |
| ------------ | --------------------------- | ------------------- |
| `backend/`   | Express + MongoDB API       | Render / Railway    |
| `frontend/`  | Landing, signup, login site | Vercel              |
| `dashboard/` | Trading dashboard           | Vercel              |

There is no root `package.json`. Always set the host's **Root Directory** to the app's folder.

## 1. Backend (`backend/`)

- Node **20.19 or newer** (declared in `engines`).
- Build command: `npm install`  Start command: `npm start`
- Environment variables (see `backend/.env.example`):

| Variable        | Notes                                                                 |
| --------------- | --------------------------------------------------------------------- |
| `NODE_ENV`      | `production`                                                          |
| `MONGO_URL`     | MongoDB Atlas connection string (allow the host's IPs in Atlas)       |
| `TOKEN_KEY`     | Long random secret for login tokens                                   |
| `EMAIL_USER`    | SMTP username / sender address                                        |
| `EMAIL_PASS`    | SMTP password (for Gmail, use an **App Password**)                   |
| `SMTP_HOST`     | SMTP server hostname (Gmail: `smtp.gmail.com`)                        |
| `SMTP_PORT`     | SMTP port from your provider (commonly `465` or `587`)                |
| `SMTP_SECURE`   | `true` for implicit TLS (usually port `465`); otherwise `false`       |
| `FRONTEND_URLS` | Deployed frontend + dashboard URLs, comma-separated, no trailing `/`  |

- If SMTP times out on your hosting provider, use an email provider and SMTP
  endpoint/port permitted by that host. A timeout is a network connection
  failure; changing the SMTP password alone will not resolve it.
- Health check path: `/health`
- Optional sample data for the Holdings / Positions pages: `npm run seed`

## 2. Frontend (`frontend/`)

- Root Directory `frontend`, framework Create React App, build `npm run build`, output `build`.
- Environment variables (needed **at build time**; the build stops if they are missing):
  - `API_URL` – the deployed backend URL
  - `DASHBOARD_URL` – the deployed dashboard URL

## 3. Dashboard (`dashboard/`)

- Root Directory `dashboard`, same build settings as the frontend.
- Environment variables (needed **at build time**):
  - `API_URL` – the deployed backend URL
  - `LOGIN_URL` – the deployed frontend URL + `/login`

After changing any of these variables, redeploy so the build picks them up.

## Run locally

```bash
cd backend   && cp .env.example .env && npm install && npm run dev   # set NODE_ENV=development in .env first
cd frontend  && cp .env.example .env && npm install && npm start     # port 3000
cd dashboard && cp .env.example .env && npm install && PORT=3001 npm start
```

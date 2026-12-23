# Zerodha Clone — Full-Stack Trading Platform

A full-stack financial trading platform and portfolio dashboard inspired by Zerodha (Kite). Built with **React**, **Node.js/Express**, and **MongoDB Atlas**, featuring a modern **Dark/Light mode** UI, interactive charts, real-time watchlist management, order execution, and email-verified authentication via **Brevo**.

---

## ✨ Features

### 🎨 Frontend (Auth & Landing Site)
- Modern landing pages showcasing products, pricing, and trading ecosystem.
- Secure **Sign Up / Login** flow with **OTP email verification** powered by the **Brevo HTTP API**.
- Token-based authentication redirecting authenticated users seamlessly to the trading dashboard.

### 📊 Trading Dashboard
- **Global Dark / Light Mode** powered by CSS custom properties (`theme.css`) with persistence.
- **Responsive TopBar & Navigation**: Market indices (`NIFTY 50`, `SENSEX`), active route links, theme toggle, mobile hamburger menu, and user profile dropdown.
- **WatchList Panel**:
  - Live search filter, sorting (A–Z, Price High/Low, % Change), and **pin/favorite** stocks saved in `localStorage`.
  - Hover actions for quick **Buy / Sell** order triggers.
  - Responsive slide-out **mobile drawer** toggle on smaller screens.
- **Interactive Order Modal (`BuyActionWindow`)**:
  - **BUY / SELL** toggle tabs, **CNC / MIS** product selector, and **Market / Limit** order types.
  - Live margin calculation, input validation, and toast notifications.
- **Summary**: Portfolio KPI cards (Margin Available, Total Investment, Current Value, Total P&L) and interactive Recharts visualizations.
- **Holdings & Positions**: Searchable, sortable data tables, color-coded P&L pills, KPI summaries, and **CSV export**.
- **Orders**: Filterable order book (`ALL`, `BUY`, `SELL`), sortable columns, CSV export, and **Cancel / Delete Order** synced directly with MongoDB.
- **Funds**: Interactive **Add / Withdraw Funds** modal with quick-amount chips, balance tracking, and transaction history (`localStorage`).
- **Profile Page**: Account overview, Client ID display, appearance toggle, and quick navigation shortcuts.

### ⚙️ Backend API
- RESTful **Node.js / Express** server connected to **MongoDB Atlas** via Mongoose.
- CORS configured dynamically via `FRONTEND_URLS` for multi-app Vercel deployments.
- Transactional email delivery using **Brevo HTTP API** (`BREVO_API_KEY`).

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend & Dashboard** | React, React Router v6, Axios, Recharts, CSS Variables |
| **Backend** | Node.js, Express.js, Mongoose, JWT, Brevo HTTP API |
| **Database** | MongoDB Atlas |
| **Deployment** | Vercel (Frontend & Dashboard), Render (Backend) |

---

## 📁 Project Structure

```text
zerodha-clone/
├── backend/              # Node/Express API, Mongoose models, auth & Brevo email service
│   ├── index.js
│   └── package.json
├── dashboard/            # React trading dashboard (authenticated app)
│   ├── public/
│   ├── src/
│   │   ├── components/   # Summary, Holdings, Orders, Positions, Funds, WatchList, Menu, Profile, Apps
│   │   ├── theme.css     # Global Light/Dark theme tokens & responsive styles
│   │   ├── config.js     # API_URL & LOGIN_URL configuration
│   │   └── index.js
│   └── package.json
├── frontend/             # Public landing site & Login/Signup (OTP verification)
│   ├── public/
│   ├── src/
│   └── package.json
├── .gitignore
└── README.md
```

---

## 🔌 Core API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/allHoldings` | Fetch all stock holdings from MongoDB |
| `GET` | `/allPositions` | Fetch all open positions from MongoDB |
| `GET` | `/allOrders` | Fetch all placed orders from MongoDB |
| `POST` | `/newOrder` | Create a new BUY/SELL order |
| `DELETE` | `/orders/:id` | Cancel/delete an existing order by ID |

*(Plus authentication and OTP verification routes used by the frontend app.)*

---

## 🔐 Environment Variables

### Backend (`backend/.env` or Render Environment)
```env
NODE_ENV=production
PORT=3002
MONGO_URL=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/<db-name>?retryWrites=true&w=majority
TOKEN_KEY=your_jwt_secret_key
BREVO_API_KEY=your_brevo_v3_api_key
EMAIL_FROM=your_verified_sender@example.com
FRONTEND_URLS=https://your-frontend.vercel.app,https://your-dashboard.vercel.app
```

### Frontend (`frontend` on Vercel)
```env
API_URL=https://your-backend.onrender.com
```

### Dashboard (`dashboard` on Vercel)
```env
API_URL=https://your-backend.onrender.com
LOGIN_URL=https://your-frontend.vercel.app/login
```

---

## 💻 Local Development

1. **Clone the repository**
   ```bash
   git clone https://github.com/<your-username>/<your-repo>.git
   cd <your-repo>
   ```

2. **Start the Backend**
   ```bash
   cd backend
   npm install
   node index.js
   ```

3. **Start the Frontend**
   ```bash
   cd frontend
   npm install
   npm start
   ```

4. **Start the Dashboard**
   ```bash
   cd dashboard
   npm install
   npm start
   ```

---

## 🚀 Deployment Guide

1. **Backend (Render)**
   - Create a **Web Service** pointing to the `backend` root directory.
   - Build Command: `npm install` | Start Command: `node index.js`.
   - Add all required environment variables listed above.
   - **Brevo Note:** Ensure your `EMAIL_FROM` sender is verified and unknown-IP blocking is deactivated under **Brevo → Security → Authorized IPs** so Render's outbound IPs are not blocked.

2. **Frontend & Dashboard (Vercel)**
   - Deploy `frontend` and `dashboard` as two separate Vercel projects with their respective root directories.
   - Build Command: `npm run build` | Output Directory: `build`.
   - Add `API_URL` (and `LOGIN_URL` on the dashboard) with **no trailing slashes**.

3. **CORS Sync**
   - Update `FRONTEND_URLS` on Render with both live Vercel URLs (comma-separated, no spaces, no trailing slashes) and redeploy the backend.

---

## 📄 License

This project is built for educational and portfolio purposes.
const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, ".env"), quiet: true });
require("dns").setDefaultResultOrder("ipv4first");
const { verifyEmailTransport } = require("./Services/EmailService");

const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const mongoose = require("mongoose");
const authRoute = require("./Routes/AuthRoute");
const { HoldingsModel } = require("./Models/HolidingsModel");
const { PositionsModel } = require("./Models/PositionsModel");
const { OrdersModel } = require("./Models/OrdersModel");

const app = express();
const isProduction = process.env.NODE_ENV === "production";

// Hosts such as Render, Railway and Heroku put a proxy in front of the app.
app.set("trust proxy", 1);

// Origins allowed to call this API (frontend + dashboard).
// Set FRONTEND_URLS to a comma-separated list, e.g.
// FRONTEND_URLS=https://my-site.vercel.app,https://my-dashboard.vercel.app
const allowedOrigins = [
  ...(process.env.FRONTEND_URLS || "").split(","),
  ...(isProduction
    ? []
    : [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3001",
      ]),
]
  .map((origin) => origin.trim().replace(/\/$/, ""))
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) =>
      callback(null, !origin || allowedOrigins.includes(origin)),
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  })
);
app.use(cookieParser());
app.use(express.json());
app.use("/", authRoute);

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.get("/allHoldings", async (req, res) => {
  res.json(await HoldingsModel.find({}));
});

app.get("/allPositions", async (req, res) => {
  res.json(await PositionsModel.find({}));
});

app.post("/newOrder", async (req, res) => {
  const { name, qty, price, mode } = req.body || {};
  await new OrdersModel({ name, qty, price, mode }).save();
  res.send("Order saved!");
});

app.get("/allOrders", async (req, res) => {
  try {
    const allOrders = await OrdersModel.find({});
    res.json(allOrders);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch orders" });
  }
});

app.delete("/orders/:id", async (req, res) => {
  try {
    const deletedOrder = await OrdersModel.findByIdAndDelete(req.params.id);
    if (!deletedOrder) {
      return res.status(404).json({ error: "Order not found" });
    }
    res.json({ message: "Order cancelled", id: req.params.id });
  } catch (err) {
    res.status(500).json({ error: "Failed to cancel order" });
  }
});

const PORT = process.env.PORT || 3002;

const startServer = async () => {
  if (!process.env.MONGO_URL) {
    throw new Error("MONGO_URL is required");
  }
  if (!process.env.TOKEN_KEY) {
    throw new Error("TOKEN_KEY is required");
  }

  await mongoose.connect(process.env.MONGO_URL);
  console.log("DB connected");

  if (allowedOrigins.length === 0) {
    console.warn("FRONTEND_URLS is empty: browsers will be blocked by CORS");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`App started on port ${PORT}`);
      verifyEmailTransport(); // logs "SMTP ready" or the exact reason it isn't
  });
};

startServer().catch((error) => {
  console.error("Unable to start server:", error.message);
  process.exit(1);
});

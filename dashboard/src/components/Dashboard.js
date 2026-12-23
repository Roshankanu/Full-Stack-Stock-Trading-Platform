import React, { useState } from "react";
import { Route, Routes } from "react-router-dom";
import Profile from "./Profile";
import Apps from "./Apps";
import Funds from "./Funds";
import Holdings from "./Holdings";
import Orders from "./Orders";
import Positions from "./Positions";
import Summary from "./Summary";
import WatchList from "./WatchList";
import { GeneralContextProvider } from "./GeneralContext";

const Dashboard = () => {
  const [isWatchlistOpen, setIsWatchlistOpen] = useState(false);

  return (
    <div className="dashboard-shell">
      <GeneralContextProvider>
        <div
          className={`wl-drawer-backdrop ${isWatchlistOpen ? "open" : ""}`}
          onClick={() => setIsWatchlistOpen(false)}
        />

        <div className={`watchlist-wrapper ${isWatchlistOpen ? "open" : ""}`}>
          <WatchList />
        </div>

        <button
          type="button"
          className="wl-mobile-fab"
          onClick={() => setIsWatchlistOpen((prev) => !prev)}
          aria-label="Toggle watchlist drawer"
        >
          {isWatchlistOpen ? "✕ Close Watchlist" : "📊 Watchlist"}
        </button>

        <main className="dashboard-content">
          <Routes>
            <Route exact path="/" element={<Summary />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/holdings" element={<Holdings />} />
            <Route path="/positions" element={<Positions />} />
            <Route path="/funds" element={<Funds />} />
            <Route path="/apps" element={<Apps />} />
            <Route path="/profile" element={<Profile />} />
          </Routes>
        </main>
      </GeneralContextProvider>
    </div>
  );
};

export default Dashboard;
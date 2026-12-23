import React from "react";

const APPS = [
  {
    name: "Console",
    tag: "Analytics",
    description: "Backoffice dashboard for tax P&L reports, tradebooks, and portfolio statements.",
  },
  {
    name: "Coin",
    tag: "Mutual Funds",
    description: "Invest in direct mutual funds with zero commission and automated SIP tracking.",
  },
  {
    name: "Kite Connect API",
    tag: "Developer",
    description: "Build automated trading strategies and real-time market apps with HTTP/WebSocket APIs.",
  },
  {
    name: "Varsity",
    tag: "Education",
    description: "Structured market modules covering equity fundamentals, technicals, and options.",
  },
];

const Apps = () => {
  return (
    <div className="page-section">
      <div className="page-header">
        <h2 className="page-title">Apps &amp; Ecosystem</h2>
      </div>

      <div className="apps-grid">
        {APPS.map((app) => (
          <div className="app-card" key={app.name}>
            <span className="app-card-badge">{app.tag}</span>
            <h3 className="app-card-title">{app.name}</h3>
            <p className="app-card-desc">{app.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Apps;
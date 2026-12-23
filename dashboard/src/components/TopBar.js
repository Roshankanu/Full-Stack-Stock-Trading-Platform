import React from "react";
import Menu from "./Menu";

const INDICES = [
  { name: "NIFTY 50", value: "24,685.40", change: "+0.62%", up: true },
  { name: "SENSEX", value: "81,342.15", change: "+0.48%", up: true },
];

const TopBar = () => {
  return (
    <header className="topbar-container">
      <div className="indices-container" aria-label="Market indices">
        {INDICES.map((index) => (
          <div className="index-pill" key={index.name}>
            <span className="index-name">{index.name}</span>
            <span className={`index-value ${index.up ? "up" : ""}`}>
              {index.value}
            </span>
            <span className="index-change">({index.change})</span>
          </div>
        ))}
      </div>

      <Menu />
    </header>
  );
};

export default TopBar;
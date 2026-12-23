import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import API_URL from "../config";

const Positions = () => {
  const [allPositions, setAllPositions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [sortDir, setSortDir] = useState("asc");

  useEffect(() => {
    const fetchPositions = async () => {
      try {
        const res = await axios.get(`${API_URL}/allPositions`);
        setAllPositions(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error("Failed to fetch positions:", err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchPositions();
  }, []);

  const enriched = useMemo(() => {
    return allPositions.map((stock) => {
      const curValue = stock.price * stock.qty;
      const invested = stock.avg * stock.qty;
      const pnl = curValue - invested;
      return { ...stock, curValue, invested, pnl };
    });
  }, [allPositions]);

  const totals = useMemo(() => {
    const totalPnl = enriched.reduce((sum, s) => sum + s.pnl, 0);
    const totalExposure = enriched.reduce((sum, s) => sum + s.curValue, 0);
    return { totalPnl, totalExposure };
  }, [enriched]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = q
      ? enriched.filter((s) => s.name.toLowerCase().includes(q))
      : [...enriched];

    list.sort((a, b) => {
      const valA = a[sortBy];
      const valB = b[sortBy];
      if (typeof valA === "string") {
        return sortDir === "asc"
          ? valA.localeCompare(valB)
          : valB.localeCompare(valA);
      }
      return sortDir === "asc" ? valA - valB : valB - valA;
    });
    return list;
  }, [enriched, search, sortBy, sortDir]);

  const handleSort = (col) => {
    if (sortBy === col) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(col);
      setSortDir(col === "name" ? "asc" : "desc");
    }
  };

  const exportCsv = () => {
    const headers = ["Product", "Instrument", "Qty", "Avg", "LTP", "P&L", "Chg"];
    const rows = filtered.map((s) => [
      s.product,
      s.name,
      s.qty,
      s.avg.toFixed(2),
      s.price.toFixed(2),
      s.pnl.toFixed(2),
      s.day,
    ]);
    const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "positions.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const arrow = (col) => (sortBy === col ? (sortDir === "asc" ? " ↑" : " ↓") : "");

  return (
    <div className="page-section">
      <div className="page-header">
        <h2 className="page-title">Positions ({allPositions.length})</h2>
        {allPositions.length > 0 && (
          <button type="button" className="btn-outline" onClick={exportCsv}>
            Export CSV
          </button>
        )}
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Active Positions</div>
          <div className="kpi-value">{allPositions.length}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Current Exposure</div>
          <div className="kpi-value">
            ₹{totals.totalExposure.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Total Position P&amp;L</div>
          <div className={`kpi-value ${totals.totalPnl >= 0 ? "text-profit" : "text-loss"}`}>
            {totals.totalPnl >= 0 ? "+" : ""}₹
            {totals.totalPnl.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="table-toolbar">
        <input
          type="text"
          className="table-search"
          placeholder="Search positions..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Table */}
      <div className="table-wrap">
        {loading ? (
          <div className="empty-state">Loading positions...</div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">No open positions found.</div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Product</th>
                <th onClick={() => handleSort("name")}>Instrument{arrow("name")}</th>
                <th onClick={() => handleSort("qty")}>Qty.{arrow("qty")}</th>
                <th onClick={() => handleSort("avg")}>Avg.{arrow("avg")}</th>
                <th onClick={() => handleSort("price")}>LTP{arrow("price")}</th>
                <th onClick={() => handleSort("pnl")}>P&amp;L{arrow("pnl")}</th>
                <th>Chg.</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((stock) => {
                const isProfit = stock.pnl >= 0;
                return (
                  <tr key={stock._id || stock.name}>
                    <td>
                      <span className="filter-pill">{stock.product || "CNC"}</span>
                    </td>
                    <td style={{ fontWeight: 600 }}>{stock.name}</td>
                    <td>{stock.qty}</td>
                    <td>₹{stock.avg.toFixed(2)}</td>
                    <td>₹{stock.price.toFixed(2)}</td>
                    <td>
                      <span className={`pill ${isProfit ? "profit" : "loss"}`}>
                        {isProfit ? "+" : ""}
                        {stock.pnl.toFixed(2)}
                      </span>
                    </td>
                    <td className={stock.isLoss ? "text-loss" : "text-profit"}>
                      {stock.day}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Positions;
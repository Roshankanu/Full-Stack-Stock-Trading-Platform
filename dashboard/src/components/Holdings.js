import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from "recharts";
import API_URL  from "../config";

const Holdings = () => {
  const [allHoldings, setAllHoldings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [sortDir, setSortDir] = useState("asc");

  useEffect(() => {
    const fetchHoldings = async () => {
      try {
        const res = await axios.get(`${API_URL}/allHoldings`);
        setAllHoldings(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error("Failed to fetch holdings:", err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchHoldings();
  }, []);

  const enriched = useMemo(() => {
    return allHoldings.map((stock) => {
      const curValue = stock.price * stock.qty;
      const invested = stock.avg * stock.qty;
      const pnl = curValue - invested;
      return { ...stock, curValue, invested, pnl };
    });
  }, [allHoldings]);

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

  const totals = useMemo(() => {
    const invested = enriched.reduce((sum, s) => sum + s.invested, 0);
    const current = enriched.reduce((sum, s) => sum + s.curValue, 0);
    const pnl = current - invested;
    const pct = invested > 0 ? (pnl / invested) * 100 : 0;
    return { invested, current, pnl, pct };
  }, [enriched]);

  const handleSort = (col) => {
    if (sortBy === col) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(col);
      setSortDir(col === "name" ? "asc" : "desc");
    }
  };

  const exportCsv = () => {
    const headers = ["Instrument", "Qty", "Avg Cost", "LTP", "Cur Value", "P&L"];
    const rows = filtered.map((s) => [
      s.name,
      s.qty,
      s.avg.toFixed(2),
      s.price.toFixed(2),
      s.curValue.toFixed(2),
      s.pnl.toFixed(2),
    ]);
    const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "holdings.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const arrow = (col) => (sortBy === col ? (sortDir === "asc" ? " ↑" : " ↓") : "");

  return (
    <div className="page-section">
      <div className="page-header">
        <h2 className="page-title">Holdings ({allHoldings.length})</h2>
        <button type="button" className="btn-outline" onClick={exportCsv}>
          Export CSV
        </button>
      </div>

      {/* Totals KPI */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Total Investment</div>
          <div className="kpi-value">
            ₹{totals.invested.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Current Value</div>
          <div className="kpi-value">
            ₹{totals.current.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Overall P&amp;L</div>
          <div className={`kpi-value ${totals.pnl >= 0 ? "text-profit" : "text-loss"}`}>
            {totals.pnl >= 0 ? "+" : ""}₹
            {totals.pnl.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className={`kpi-sub ${totals.pnl >= 0 ? "text-profit" : "text-loss"}`}>
            {totals.pnl >= 0 ? "+" : ""}
            {totals.pct.toFixed(2)}%
          </div>
        </div>
      </div>

      {/* Table Toolbar */}
      <div className="table-toolbar">
        <input
          type="text"
          className="table-search"
          placeholder="Search holdings..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Holdings Table */}
      <div className="table-wrap" style={{ marginBottom: "20px" }}>
        {loading ? (
          <div className="empty-state">Loading holdings...</div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">No matching holdings found.</div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th onClick={() => handleSort("name")}>Instrument{arrow("name")}</th>
                <th onClick={() => handleSort("qty")}>Qty.{arrow("qty")}</th>
                <th onClick={() => handleSort("avg")}>Avg. cost{arrow("avg")}</th>
                <th onClick={() => handleSort("price")}>LTP{arrow("price")}</th>
                <th onClick={() => handleSort("curValue")}>Cur. val{arrow("curValue")}</th>
                <th onClick={() => handleSort("pnl")}>P&amp;L{arrow("pnl")}</th>
                <th>Net chg.</th>
                <th>Day chg.</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((stock) => {
                const isProfit = stock.pnl >= 0;
                return (
                  <tr key={stock._id || stock.name}>
                    <td style={{ fontWeight: 600 }}>{stock.name}</td>
                    <td>{stock.qty}</td>
                    <td>₹{stock.avg.toFixed(2)}</td>
                    <td>₹{stock.price.toFixed(2)}</td>
                    <td>₹{stock.curValue.toFixed(2)}</td>
                    <td>
                      <span className={`pill ${isProfit ? "profit" : "loss"}`}>
                        {isProfit ? "+" : ""}
                        {stock.pnl.toFixed(2)}
                      </span>
                    </td>
                    <td className={stock.isLoss ? "text-loss" : "text-profit"}>
                      {stock.net}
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

      {/* P&L Bar Chart */}
      {filtered.length > 0 && (
        <div className="chart-card">
          <h3 className="chart-title">Holdings P&amp;L Breakdown</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={filtered}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
              <XAxis dataKey="name" stroke="var(--text-secondary)" fontSize={12} />
              <YAxis stroke="var(--text-secondary)" fontSize={12} />
              <Tooltip
                formatter={(v) => `₹${Number(v).toFixed(2)}`}
                contentStyle={{
                  backgroundColor: "var(--bg-elevated)",
                  border: "1px solid var(--border-color)",
                  borderRadius: "8px",
                  color: "var(--text-primary)",
                }}
              />
              <Bar dataKey="pnl" radius={[4, 4, 0, 0]}>
                {filtered.map((entry) => (
                  <Cell
                    key={entry.name}
                    fill={entry.pnl >= 0 ? "#22c55e" : "#f87171"}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default Holdings;
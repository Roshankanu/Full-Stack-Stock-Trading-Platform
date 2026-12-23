import React, { useContext, useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import UserContext from "./UserContext";
import API_URL  from "../config";

const COLORS = ["#387ed1", "#22c55e", "#f59e0b", "#ec4899", "#8b5cf6", "#06b6d4"];

const TREND_DATA = [
  { day: "Mon", value: 29800 },
  { day: "Tue", value: 30450 },
  { day: "Wed", value: 30120 },
  { day: "Thu", value: 31180 },
  { day: "Fri", value: 31640 },
];

const Summary = () => {
  const { user } = useContext(UserContext) || {};
  const [holdings, setHoldings] = useState([]);
  const [loading, setLoading] = useState(true);

  const firstName = user?.firstName || user?.username || "Trader";

  useEffect(() => {
    const fetchHoldings = async () => {
      try {
        const res = await axios.get(`${API_URL}/allHoldings`);
        setHoldings(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error("Failed to fetch holdings for summary:", err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchHoldings();
  }, []);

  const stats = useMemo(() => {
    const invested = holdings.reduce((acc, s) => acc + s.avg * s.qty, 0);
    const current = holdings.reduce((acc, s) => acc + s.price * s.qty, 0);
    const pnl = current - invested;
    const pnlPct = invested > 0 ? (pnl / invested) * 100 : 0;
    return { invested, current, pnl, pnlPct };
  }, [holdings]);

  const allocationData = useMemo(() => {
    return holdings
      .map((s) => ({ name: s.name, value: Number((s.price * s.qty).toFixed(2)) }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
  }, [holdings]);

  const fmt = (n) =>
    n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <div className="page-section">
      <div className="page-header">
        <h2 className="page-title">Hi, {firstName} 👋</h2>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Margin Available</div>
          <div className="kpi-value">₹3,740.00</div>
          <div className="kpi-sub" style={{ color: "var(--text-secondary)" }}>
            Opening balance: ₹3,740.00
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label">Total Investment</div>
          <div className="kpi-value">₹{loading ? "—" : fmt(stats.invested)}</div>
          <div className="kpi-sub" style={{ color: "var(--text-secondary)" }}>
            Across {holdings.length} holdings
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label">Current Value</div>
          <div className="kpi-value">₹{loading ? "—" : fmt(stats.current)}</div>
          <div className="kpi-sub" style={{ color: "var(--text-secondary)" }}>
            Live portfolio estimate
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label">Total P&amp;L</div>
          <div className={`kpi-value ${stats.pnl >= 0 ? "text-profit" : "text-loss"}`}>
            {loading ? "—" : `${stats.pnl >= 0 ? "+" : ""}₹${fmt(stats.pnl)}`}
          </div>
          <div className={`kpi-sub ${stats.pnl >= 0 ? "text-profit" : "text-loss"}`}>
            {stats.pnl >= 0 ? "+" : ""}
            {stats.pnlPct.toFixed(2)}%
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="charts-grid">
        <div className="chart-card">
          <h3 className="chart-title">Portfolio Value Trend (Weekly)</h3>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={TREND_DATA}>
              <defs>
                <linearGradient id="valueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#387ed1" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#387ed1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
              <XAxis dataKey="day" stroke="var(--text-secondary)" fontSize={12} />
              <YAxis stroke="var(--text-secondary)" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--bg-elevated)",
                  border: "1px solid var(--border-color)",
                  borderRadius: "8px",
                  color: "var(--text-primary)",
                }}
              />
              <Area
                type="monotone"
                dataKey="value"
                stroke="#387ed1"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#valueGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3 className="chart-title">Top Holdings Allocation</h3>
          {allocationData.length === 0 ? (
            <div className="empty-state">
              {loading ? "Loading chart..." : "No holdings to display yet."}
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={allocationData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={90}
                  paddingAngle={3}
                >
                  {allocationData.map((entry, idx) => (
                    <Cell key={entry.name} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(v) => `₹${Number(v).toLocaleString("en-IN")}`}
                  contentStyle={{
                    backgroundColor: "var(--bg-elevated)",
                    border: "1px solid var(--border-color)",
                    borderRadius: "8px",
                    color: "var(--text-primary)",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
};

export default Summary;
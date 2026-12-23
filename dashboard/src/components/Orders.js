import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import API_URL from "../config";

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modeFilter, setModeFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [sortDir, setSortDir] = useState("asc");
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await axios.get(`${API_URL}/allOrders`);
        setOrders(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error("Failed to fetch orders:", err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2000);
  };

  const handleCancelOrder = async (orderId, name) => {
    if (!orderId) return;
    try {
      await axios.delete(`${API_URL}/orders/${orderId}`);
      setOrders((prev) => prev.filter((o) => o._id !== orderId));
      showToast(`Cancelled order for ${name}`, "success");
    } catch (err) {
      showToast(err?.response?.data?.error || "Failed to cancel order", "error");
    }
  };

  const summary = useMemo(() => {
    const buyCount = orders.filter((o) => String(o.mode).toUpperCase() === "BUY").length;
    const sellCount = orders.filter((o) => String(o.mode).toUpperCase() === "SELL").length;
    const totalValue = orders.reduce(
      (sum, o) => sum + Number(o.qty || 0) * Number(o.price || 0),
      0
    );
    return { total: orders.length, buyCount, sellCount, totalValue };
  }, [orders]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = orders
      .map((o) => ({
        ...o,
        qty: Number(o.qty || 0),
        price: Number(o.price || 0),
        mode: String(o.mode || "BUY").toUpperCase(),
        total: Number(o.qty || 0) * Number(o.price || 0),
      }))
      .filter((o) => {
        const matchesMode = modeFilter === "ALL" || o.mode === modeFilter;
        const matchesQuery = !q || String(o.name || "").toLowerCase().includes(q);
        return matchesMode && matchesQuery;
      });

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
  }, [orders, modeFilter, search, sortBy, sortDir]);

  const handleSort = (col) => {
    if (sortBy === col) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(col);
      setSortDir(col === "name" ? "asc" : "desc");
    }
  };

  const exportCsv = () => {
    const headers = ["Instrument", "Type", "Qty", "Price", "Total Value"];
    const rows = filtered.map((o) => [
      o.name,
      o.mode,
      o.qty,
      o.price.toFixed(2),
      o.total.toFixed(2),
    ]);
    const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "orders.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const arrow = (col) => (sortBy === col ? (sortDir === "asc" ? " ↑" : " ↓") : "");

  return (
    <div className="page-section">
      <div className="page-header">
        <h2 className="page-title">Orders ({orders.length})</h2>
        {orders.length > 0 && (
          <button type="button" className="btn-outline" onClick={exportCsv}>
            Export CSV
          </button>
        )}
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Total Orders</div>
          <div className="kpi-value">{summary.total}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Buy Orders</div>
          <div className="kpi-value text-profit">{summary.buyCount}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Sell Orders</div>
          <div className="kpi-value text-loss">{summary.sellCount}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Order Volume</div>
          <div className="kpi-value">
            ₹{summary.totalValue.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="table-toolbar">
        <input
          type="text"
          className="table-search"
          placeholder="Search orders..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="filter-pills">
          {["ALL", "BUY", "SELL"].map((type) => (
            <button
              key={type}
              type="button"
              className={`filter-pill ${modeFilter === type ? "active" : ""}`}
              onClick={() => setModeFilter(type)}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="table-wrap">
        {loading ? (
          <div className="empty-state">Loading orders...</div>
        ) : orders.length === 0 ? (
          <div className="empty-state">
            <p style={{ marginBottom: "12px" }}>You haven&apos;t placed any orders yet.</p>
            <Link to="/" className="btn-primary" style={{ textDecoration: "none" }}>
              Go to Dashboard
            </Link>
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">No orders match your filter.</div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th onClick={() => handleSort("name")}>Instrument{arrow("name")}</th>
                <th onClick={() => handleSort("mode")}>Type{arrow("mode")}</th>
                <th onClick={() => handleSort("qty")}>Qty.{arrow("qty")}</th>
                <th onClick={() => handleSort("price")}>Price{arrow("price")}</th>
                <th onClick={() => handleSort("total")}>Total Value{arrow("total")}</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((order, idx) => {
                const isBuy = order.mode === "BUY";
                return (
                  <tr key={order._id || `${order.name}-${idx}`}>
                    <td style={{ fontWeight: 600 }}>{order.name}</td>
                    <td>
                      <span className={`pill ${isBuy ? "profit" : "loss"}`}>
                        {order.mode}
                      </span>
                    </td>
                    <td>{order.qty}</td>
                    <td>₹{order.price.toFixed(2)}</td>
                    <td>₹{order.total.toFixed(2)}</td>
                    <td style={{ color: "var(--text-secondary)" }}>Executed</td>
                    <td>
                      <button
                        type="button"
                        className="btn-danger-outline"
                        style={{ padding: "4px 10px", fontSize: "0.75rem" }}
                        onClick={() => handleCancelOrder(order._id, order.name)}
                      >
                        Cancel
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {toast && <div className={`toast-banner ${toast.type}`}>{toast.message}</div>}
    </div>
  );
};

export default Orders;
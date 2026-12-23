import React, { useEffect, useState } from "react";

const BALANCE_KEY = "dashboard-equity-balance";
const TX_KEY = "dashboard-funds-history";
const INITIAL_BALANCE = 4043.1;

const Funds = () => {
  const [availableMargin, setAvailableMargin] = useState(() => {
    const saved = localStorage.getItem(BALANCE_KEY);
    return saved !== null ? Number(saved) : INITIAL_BALANCE;
  });
  const [history, setHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(TX_KEY)) || [];
    } catch {
      return [];
    }
  });

  const [modalMode, setModalMode] = useState(null); // "ADD" | "WITHDRAW" | null
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);

  useEffect(() => {
    localStorage.setItem(BALANCE_KEY, String(availableMargin));
  }, [availableMargin]);

  useEffect(() => {
    localStorage.setItem(TX_KEY, JSON.stringify(history));
  }, [history]);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2000);
  };

  const openModal = (mode) => {
    setModalMode(mode);
    setAmount("");
    setError("");
  };

  const handleTransaction = () => {
    const value = Number(amount);
    if (!value || value <= 0) {
      setError("Enter a valid amount greater than ₹0.");
      return;
    }
    if (modalMode === "WITHDRAW" && value > availableMargin) {
      setError("Insufficient available balance for withdrawal.");
      return;
    }

    const updated =
      modalMode === "ADD" ? availableMargin + value : availableMargin - value;

    setAvailableMargin(updated);
    setHistory((prev) => [
      {
        id: Date.now(),
        type: modalMode,
        amount: value,
        balanceAfter: updated,
        date: new Date().toLocaleString("en-IN"),
      },
      ...prev.slice(0, 19),
    ]);

    showToast(
      modalMode === "ADD"
        ? `Added ₹${value.toLocaleString("en-IN")} to funds`
        : `Withdrew ₹${value.toLocaleString("en-IN")} from funds`
    );
    setModalMode(null);
  };

  const fmt = (n) =>
    n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const usedMargin = 3757.3;

  return (
    <div className="page-section">
      <div className="page-header">
        <h2 className="page-title">Funds</h2>
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <button
            type="button"
            className="btn-success"
            onClick={() => openModal("ADD")}
          >
            + Add Funds
          </button>
          <button
            type="button"
            className="btn-danger-outline"
            onClick={() => openModal("WITHDRAW")}
          >
            Withdraw
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Available Margin</div>
          <div className="kpi-value text-profit">₹{fmt(availableMargin)}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Used Margin</div>
          <div className="kpi-value">₹{fmt(usedMargin)}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Total Equity Value</div>
          <div className="kpi-value">₹{fmt(availableMargin + usedMargin)}</div>
        </div>
      </div>

      {/* Equity & Commodity Details */}
      <div className="funds-grid">
        <div className="funds-card">
          <h3 className="funds-card-title">Equity</h3>
          <div className="funds-row">
            <span className="funds-row-label">Available margin</span>
            <span className="funds-row-value highlight">₹{fmt(availableMargin)}</span>
          </div>
          <div className="funds-row">
            <span className="funds-row-label">Used margin</span>
            <span className="funds-row-value">₹{fmt(usedMargin)}</span>
          </div>
          <div className="funds-row">
            <span className="funds-row-label">Opening balance</span>
            <span className="funds-row-value">₹{fmt(INITIAL_BALANCE)}</span>
          </div>
          <div className="funds-row">
            <span className="funds-row-label">Payin</span>
            <span className="funds-row-value">
              ₹{fmt(history.filter((t) => t.type === "ADD").reduce((s, t) => s + t.amount, 0))}
            </span>
          </div>
          <div className="funds-row">
            <span className="funds-row-label">Span / Delivery margin</span>
            <span className="funds-row-value">₹0.00</span>
          </div>
        </div>

        <div className="funds-card">
          <h3 className="funds-card-title">Commodity</h3>
          <div className="empty-state" style={{ padding: "28px 10px" }}>
            <p style={{ marginBottom: "12px" }}>
              You don&apos;t have a commodity account yet.
            </p>
            <button type="button" className="btn-outline">
              Open Account
            </button>
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="table-wrap">
        <div style={{ padding: "14px 16px", borderBottom: "1px solid var(--border-color)" }}>
          <h3 className="chart-title" style={{ margin: 0 }}>Recent Fund Transactions</h3>
        </div>
        {history.length === 0 ? (
          <div className="empty-state">No fund transactions recorded yet.</div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Amount</th>
                <th>Balance After</th>
              </tr>
            </thead>
            <tbody>
              {history.map((tx) => (
                <tr key={tx.id}>
                  <td>{tx.date}</td>
                  <td>
                    <span className={`pill ${tx.type === "ADD" ? "profit" : "loss"}`}>
                      {tx.type}
                    </span>
                  </td>
                  <td>₹{fmt(tx.amount)}</td>
                  <td>₹{fmt(tx.balanceAfter)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Add / Withdraw Modal */}
      {modalMode && (
        <div className="order-modal-backdrop" onClick={() => setModalMode(null)}>
          <div className="order-modal" onClick={(e) => e.stopPropagation()}>
            <div className={`order-modal-header ${modalMode === "ADD" ? "buy" : "sell"}`}>
              <h3 className="order-modal-title">
                {modalMode === "ADD" ? "Add Funds" : "Withdraw Funds"}
              </h3>
              <button
                type="button"
                className="order-modal-close"
                onClick={() => setModalMode(null)}
              >
                ✕
              </button>
            </div>

            <div className="order-modal-body">
              <div className="order-field">
                <label htmlFor="funds-amount">Amount (₹)</label>
                <input
                  id="funds-amount"
                  type="number"
                  min="1"
                  placeholder="Enter amount"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>

              <div className="quick-amounts">
                {[500, 1000, 2500, 5000].map((val) => (
                  <button
                    key={val}
                    type="button"
                    className="quick-amt-btn"
                    onClick={() => setAmount(String(val))}
                  >
                    +₹{val}
                  </button>
                ))}
              </div>

              {error && <div className="order-error">{error}</div>}
            </div>

            <div className="order-modal-footer">
              <div className="order-margin">
                Available
                <strong>₹{fmt(availableMargin)}</strong>
              </div>
              <div className="order-footer-btns">
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => setModalMode(null)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className={`order-submit-btn ${modalMode === "ADD" ? "buy" : "sell"}`}
                  onClick={handleTransaction}
                >
                  Confirm
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {toast && <div className={`toast-banner ${toast.type}`}>{toast.message}</div>}
    </div>
  );
};

export default Funds;
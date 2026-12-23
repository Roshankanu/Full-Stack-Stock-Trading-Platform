import React, { useContext, useMemo, useState } from "react";
import axios from "axios";
import GeneralContext from "./GeneralContext";
import API_URL from "../config";
import { watchlist } from "../data/data";

const BuyActionWindow = ({ uid }) => {
  const { closeBuyWindow } = useContext(GeneralContext);

  const ltp = useMemo(() => {
    const found = watchlist.find((s) => s.name === uid);
    return found ? Number(found.price) : 0;
  }, [uid]);

  const [mode, setMode] = useState("BUY");
  const [productType, setProductType] = useState("CNC");
  const [orderType, setOrderType] = useState("LIMIT");
  const [stockQuantity, setStockQuantity] = useState(1);
  const [stockPrice, setStockPrice] = useState(ltp || 0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);

  const effectivePrice = orderType === "MARKET" ? ltp : Number(stockPrice);
  const marginRequired = Number(stockQuantity) * effectivePrice;

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
      if (type === "success") closeBuyWindow();
    }, 900);
  };

  const handleSubmit = async () => {
    setError("");
    const qty = Number(stockQuantity);
    const price = Number(effectivePrice);

    if (!qty || qty < 1) {
      setError("Quantity must be at least 1.");
      return;
    }
    if (!price || price <= 0) {
      setError("Price must be greater than 0.");
      return;
    }

    setSubmitting(true);
    try {
      await axios.post(`${API_URL}/newOrder`, {
        name: uid,
        qty,
        price,
        mode,
      });
      showToast(`${mode} order placed for ${qty} ${uid}`, "success");
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to place order.");
      showToast("Order failed. Please try again.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const isBuy = mode === "BUY";

  return (
    <>
      <div className="order-modal-backdrop" onClick={closeBuyWindow}>
        <div className="order-modal" onClick={(e) => e.stopPropagation()}>
          <div className={`order-modal-header ${isBuy ? "buy" : "sell"}`}>
            <h3 className="order-modal-title">
              {mode} {uid} {ltp > 0 ? `• ₹${ltp.toFixed(2)}` : ""}
            </h3>
            <button
              type="button"
              className="order-modal-close"
              onClick={closeBuyWindow}
              aria-label="Close order window"
            >
              ✕
            </button>
          </div>

          <div className="order-modal-body">
            {/* BUY / SELL Switch */}
            <div className="order-segment">
              <button
                type="button"
                className={isBuy ? "active" : ""}
                onClick={() => setMode("BUY")}
              >
                BUY
              </button>
              <button
                type="button"
                className={!isBuy ? "active" : ""}
                onClick={() => setMode("SELL")}
              >
                SELL
              </button>
            </div>

            {/* Product Type */}
            <div className="order-segment">
              <button
                type="button"
                className={productType === "CNC" ? "active" : ""}
                onClick={() => setProductType("CNC")}
              >
                CNC (Longterm)
              </button>
              <button
                type="button"
                className={productType === "MIS" ? "active" : ""}
                onClick={() => setProductType("MIS")}
              >
                MIS (Intraday)
              </button>
            </div>

            {/* Order Type */}
            <div className="order-segment">
              <button
                type="button"
                className={orderType === "MARKET" ? "active" : ""}
                onClick={() => setOrderType("MARKET")}
              >
                Market
              </button>
              <button
                type="button"
                className={orderType === "LIMIT" ? "active" : ""}
                onClick={() => setOrderType("LIMIT")}
              >
                Limit
              </button>
            </div>

            {/* Qty & Price */}
            <div className="order-fields">
              <div className="order-field">
                <label htmlFor="order-qty">Qty.</label>
                <input
                  id="order-qty"
                  type="number"
                  min="1"
                  value={stockQuantity}
                  onChange={(e) => setStockQuantity(e.target.value)}
                />
              </div>

              <div className="order-field">
                <label htmlFor="order-price">
                  Price {orderType === "MARKET" ? "(LTP)" : "(₹)"}
                </label>
                <input
                  id="order-price"
                  type="number"
                  step="0.05"
                  min="0"
                  disabled={orderType === "MARKET"}
                  value={orderType === "MARKET" ? ltp : stockPrice}
                  onChange={(e) => setStockPrice(e.target.value)}
                />
              </div>
            </div>

            {error && <div className="order-error">{error}</div>}
          </div>

          <div className="order-modal-footer">
            <div className="order-margin">
              Margin required
              <strong>
                ₹
                {marginRequired.toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </strong>
            </div>

            <div className="order-footer-btns">
              <button
                type="button"
                className="btn-outline"
                onClick={closeBuyWindow}
              >
                Cancel
              </button>
              <button
                type="button"
                className={`order-submit-btn ${isBuy ? "buy" : "sell"}`}
                onClick={handleSubmit}
                disabled={submitting}
              >
                {submitting ? "Placing..." : mode}
              </button>
            </div>
          </div>
        </div>
      </div>

      {toast && (
        <div className={`toast-banner ${toast.type}`}>{toast.message}</div>
      )}
    </>
  );
};

export default BuyActionWindow;
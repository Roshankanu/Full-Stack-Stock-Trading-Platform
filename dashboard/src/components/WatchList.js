import React, { useContext, useEffect, useMemo, useState } from "react";
import GeneralContext from "./GeneralContext";
import { watchlist } from "../data/data";

const STORAGE_KEY = "watchlist-favorites";

const WatchList = () => {
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("default");
  const [showPinnedOnly, setShowPinnedOnly] = useState(false);
  const [favorites, setFavorites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
  }, [favorites]);

  const toggleFavorite = (name) => {
    setFavorites((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    );
  };

  const filteredList = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = watchlist.filter((stock) => {
      const matchesSearch = !q || stock.name.toLowerCase().includes(q);
      const matchesPin = !showPinnedOnly || favorites.includes(stock.name);
      return matchesSearch && matchesPin;
    });

    list = [...list];
    if (sortBy === "name") {
      list.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === "price-desc") {
      list.sort((a, b) => b.price - a.price);
    } else if (sortBy === "price-asc") {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === "change-desc") {
      list.sort(
        (a, b) =>
          parseFloat(String(b.percent).replace("%", "")) -
          parseFloat(String(a.percent).replace("%", ""))
      );
    }

    // Keep pinned stocks at the top
    list.sort((a, b) => {
      const aFav = favorites.includes(a.name) ? 1 : 0;
      const bFav = favorites.includes(b.name) ? 1 : 0;
      return bFav - aFav;
    });

    return list;
  }, [search, sortBy, showPinnedOnly, favorites]);

  return (
    <aside className="watchlist-container wl-panel">
      <div className="wl-header">
        <div className="wl-search-row">
          <input
            type="text"
            className="wl-search-input"
            placeholder="Search eg: INFY, TCS, WIPRO"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <span className="wl-count">
            {filteredList.length} / {watchlist.length}
          </span>
        </div>

        <div className="wl-controls">
          <select
            className="wl-sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort watchlist"
          >
            <option value="default">Sort: Default</option>
            <option value="name">Sort: A–Z</option>
            <option value="price-desc">Price: High → Low</option>
            <option value="price-asc">Price: Low → High</option>
            <option value="change-desc">% Change</option>
          </select>

          <button
            type="button"
            className={`wl-filter-btn ${showPinnedOnly ? "active" : ""}`}
            onClick={() => setShowPinnedOnly((prev) => !prev)}
          >
            ★ Pinned ({favorites.length})
          </button>
        </div>
      </div>

      <ul className="wl-list">
        {filteredList.length === 0 ? (
          <li className="empty-state">No matching stocks found.</li>
        ) : (
          filteredList.map((stock) => (
            <WatchListItem
              key={stock.name}
              stock={stock}
              isPinned={favorites.includes(stock.name)}
              onTogglePin={() => toggleFavorite(stock.name)}
            />
          ))
        )}
      </ul>
    </aside>
  );
};

const WatchListItem = ({ stock, isPinned, onTogglePin }) => {
  const [hovered, setHovered] = useState(false);
  const { openBuyWindow } = useContext(GeneralContext);

  return (
    <li
      className="wl-item"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="wl-item-left">
        <button
          type="button"
          className={`wl-star-btn ${isPinned ? "pinned" : ""}`}
          onClick={onTogglePin}
          title={isPinned ? "Unpin stock" : "Pin stock"}
        >
          {isPinned ? "★" : "☆"}
        </button>
        <span className={`wl-symbol ${stock.isDown ? "text-loss" : "text-profit"}`}>
          {stock.name}
        </span>
      </div>

      <div className="wl-item-right">
        <span className="wl-pct">{stock.percent}</span>
        <span className={stock.isDown ? "text-loss" : "text-profit"}>
          {stock.isDown ? "▾" : "▴"}
        </span>
        <span className="wl-price">{stock.price}</span>
      </div>

      {hovered && (
        <div className="wl-actions">
          <button
            type="button"
            className="wl-btn buy"
            onClick={() => openBuyWindow(stock.name)}
          >
            Buy
          </button>
          <button
            type="button"
            className="wl-btn sell"
            onClick={() => openBuyWindow(stock.name)}
          >
            Sell
          </button>
        </div>
      )}
    </li>
  );
};

export default WatchList;
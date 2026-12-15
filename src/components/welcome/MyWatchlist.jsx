/**
 * File: src/components/welcome/MyWatchlist.jsx
 * Your watchlist with prices; a row opens the stock on the Trade page.
 * Used by: pages/Welcome.jsx
 */
import { useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import useStock from "../../hooks/useStock.js";
import { money } from "../../utils/format.js";

function WatchlistRow({ symbol, onOpen }) {
  const stock = useStock(symbol);
  return (
    <li>
      <button type="button" className="wl-row is-compact" onClick={() => onOpen(symbol)}>
        <span className="wl-logo" aria-hidden="true">{stock.symbol.slice(0, 2)}</span>
        <span className="wl-row-name">
          <strong>{stock.symbol}</strong>
          <span>{stock.name}</span>
        </span>
        <span className="wl-row-price"><strong>{money(stock.price)}</strong></span>
      </button>
    </li>
  );
}

export default function MyWatchlist() {
  const symbols = useSelector((state) => state.watchlist.symbols);
  const navigate = useNavigate();

  function openStock(symbol) {
    navigate("/dashboard", { state: { symbol } });
  }

  return (
    <section className="wl-panel">
      <header className="wl-panel-head">
        <h3>Watchlist</h3>
        <Link to="/dashboard" className="wl-link">Edit</Link>
      </header>
      {symbols.length === 0 ? (
        <p className="wl-empty">No stocks yet. Add some from the Trade page.</p>
      ) : (
        <ul className="wl-rows">
          {symbols.map((sym) => (
            <WatchlistRow key={sym} symbol={sym} onOpen={openStock} />
          ))}
        </ul>
      )}
    </section>
  );
}

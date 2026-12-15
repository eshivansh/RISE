/**
 * File: src/components/welcome/MarketMovers.jsx
 * Sample stocks sorted into tabs (top gainers, top losers, all). A row opens that stock on the Trade page.
 * Used by: pages/Welcome.jsx
 */
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { stocks } from "../../data/stocks.js";
import { money, percent } from "../../utils/format.js";

const TABS = [
  { id: "gainers", label: "Top gainers" },
  { id: "losers", label: "Top losers" },
  { id: "all", label: "All" },
];

export default function MarketMovers() {
  const navigate = useNavigate();
  const [tab, setTab] = useState("gainers");

  // Sorting only when the tab changes, not on every render.
  const rows = useMemo(() => {
    if (tab === "gainers") return stocks.filter((s) => s.change >= 0).sort((a, b) => b.change - a.change).slice(0, 6);
    if (tab === "losers") return stocks.filter((s) => s.change < 0).sort((a, b) => a.change - b.change).slice(0, 6);
    return stocks;
  }, [tab]);

  return (
    <section className="wl-panel wl-movers">
      <header className="wl-panel-head">
        <h3>Market movers</h3>
        <div className="wl-tabs" role="tablist" aria-label="Market movers">
          {TABS.map((t) => (
            <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} className={tab === t.id ? "wl-tab is-active" : "wl-tab"} onClick={() => setTab(t.id)}>
              {t.label}
            </button>
          ))}
        </div>
      </header>
      <p className="wl-note">Sample prices for practice, not live quotes.</p>
      <ul className="wl-rows">
        {rows.map((s) => (
          <li key={s.symbol}>
            <button type="button" className="wl-row" onClick={() => navigate("/dashboard", { state: { symbol: s.symbol } })}>
              <span className="wl-logo" aria-hidden="true">{s.symbol.slice(0, 2)}</span>
              <span className="wl-row-name">
                <strong>{s.name}</strong>
                <span>{s.symbol} · {s.exchange}</span>
              </span>
              <span className="wl-row-price">
                <strong>{money(s.price)}</strong>
                <span className={s.change < 0 ? "wl-chip is-down" : "wl-chip is-up"}>{percent(s.change)}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

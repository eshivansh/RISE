/**
 * File: src/components/home/Ticker.jsx
 * Scrolling strip of sample NSE prices under the hero.
 * Used by: pages/Home.jsx
 */
import { tickers } from "../../data/homeContent.js";

export default function Ticker() {
  return (
    <div className="hm-ticker" aria-label="Sample stock prices">
      <div className="hm-ticker-track">
        {tickers.concat(tickers).map((t, i) => (
          <div className="hm-ticker-item" key={i} aria-hidden={i >= tickers.length}>
            <span className="hm-ticker-sym">{t.sym}</span>
            <span>₹{t.price}</span>
            <span className={t.up ? "up" : "dn"}>{t.chg}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

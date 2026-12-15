/**
 * File: src/components/home/MarketCharts.jsx
 * Live mini charts (TradingView) for six large US stocks.
 * Used by: pages/Home.jsx
 */
import TradingViewWidget from "../TradingViewWidget.jsx";
import { charts } from "../../data/homeContent.js";

export default function MarketCharts() {
  return (
    <section className="hm-section" id="graphs">
      <div className="hm-section-head reveal">
        <p className="hm-eyebrow">Live markets</p>
        <h2 className="hm-h2">Today's top movers</h2>
      </div>
      <div className="hm-charts">
        {charts.map((c) => (
          <article className="hm-chart" key={c.symbol}>
            <header>
              <h3>{c.name}</h3>
              <span>{c.label}</span>
            </header>
            <TradingViewWidget symbol={c.symbol} />
          </article>
        ))}
      </div>
    </section>
  );
}

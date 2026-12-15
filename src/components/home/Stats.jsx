/**
 * File: src/components/home/Stats.jsx
 * Home page numbers strip.
 * Used by: pages/Home.jsx
 */
export default function Stats() {
  return (
    <div className="numbers-section reveal">
      <div className="numbers-inner">
        <div className="num-box"><div className="num-val">500K+</div><div className="num-label">Active Traders</div></div>
        <div className="num-box"><div className="num-val">₹100 Cr</div><div className="num-label">Volume Traded</div></div>
        <div className="num-box"><div className="num-val">99.9%</div><div className="num-label">Uptime</div></div>
      </div>
    </div>
  );
}

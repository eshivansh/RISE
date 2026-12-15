/**
 * File: src/components/arena/ArenaPriceChart.jsx
 * SVG line of the closing prices seen so far, with your trades (blue) and Nova's (red) marked.
 * Days after today are hidden, so nobody can see the future.
 * Used by: components/arena/ArenaGame.jsx
 */
import { memo } from "react";

const W = 640;
const H = 220;
const PAD = 8;

// memo: the chart re-draws only when the game changes, not when the order form is typed in.
function ArenaPriceChart({ game }) {
  const shown = game.points.slice(0, game.day + 1);
  const closes = shown.map((p) => p.close);
  const min = Math.min(...closes);
  const max = Math.max(...closes);
  const span = max - min || 1;
  const total = game.points.length - 1;

  const x = (i) => PAD + (i / total) * (W - PAD * 2);
  const y = (v) => PAD + (1 - (v - min) / span) * (H - PAD * 2);
  const line = closes.map((c, i) => (i === 0 ? "M" : "L") + x(i).toFixed(1) + " " + y(c).toFixed(1)).join(" ");
  const indexOf = (date) => shown.findIndex((p) => p.date === date);

  const marks = [];
  for (const [who, p] of [["you", game.you], ["bot", game.bot]]) {
    for (const t of p.trades) {
      const i = indexOf(t.date);
      if (i >= 0) marks.push({ who, side: t.side, i, price: t.price, key: who + t.date + t.side });
    }
  }

  return (
    <figure className="ar-chart">
      <svg viewBox={"0 0 " + W + " " + H} preserveAspectRatio="none" role="img" aria-label={"Closing prices of " + game.symbol + " up to " + shown[shown.length - 1].date}>
        <defs>
          <linearGradient id="ar-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="var(--you)" stopOpacity="0.16" />
            <stop offset="1" stopColor="var(--you)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <line className="ar-warmup" x1={x(game.points.length > 31 ? 31 : 0)} x2={x(game.points.length > 31 ? 31 : 0)} y1="0" y2={H} />
        <path d={line + " L" + x(closes.length - 1).toFixed(1) + " " + H + " L" + x(0) + " " + H + " Z"} fill="url(#ar-fill)" />
        <path d={line} className="ar-line" vectorEffect="non-scaling-stroke" />
        {marks.map((m) => (
          <circle key={m.key} cx={x(m.i)} cy={y(m.price)} r="5" className={"ar-mark is-" + m.who + (m.side === "SELL" ? " is-sell" : "")} vectorEffect="non-scaling-stroke">
            <title>{(m.who === "you" ? "You " : "Nova ") + (m.side === "BUY" ? "bought" : "sold") + " at $" + m.price.toFixed(2)}</title>
          </circle>
        ))}
      </svg>
      <figcaption className="ar-legend">
        <span><i className="ar-dot is-you"></i>Your trades</span>
        <span><i className="ar-dot is-bot"></i>Nova's trades</span>
        <span><i className="ar-dot is-hollow"></i>Hollow = sell</span>
      </figcaption>
    </figure>
  );
}

export default memo(ArenaPriceChart);

/**
 * File: src/components/bot/EquityChart.jsx
 * Line chart drawn with plain SVG: the bot's wallet value each day against buying and holding, with buy and sell points.
 * Used by: components/bot/BacktestPanel.jsx
 */
import { money } from "../../utils/format.js";

const WIDTH = 640;
const HEIGHT = 220;
const PAD_LEFT = 12;
const PAD_RIGHT = 12;
const PAD_Y = 14;

export default function EquityChart({ equity, trades }) {
  let low = equity[0].bot;
  let high = equity[0].bot;
  for (const day of equity) {
    low = Math.min(low, day.bot, day.hold);
    high = Math.max(high, day.bot, day.hold);
  }
  if (high === low) {
    high = low + 1;
  }

  function x(i) {
    return PAD_LEFT + (i / (equity.length - 1)) * (WIDTH - PAD_LEFT - PAD_RIGHT);
  }
  function y(value) {
    return PAD_Y + ((high - value) / (high - low)) * (HEIGHT - PAD_Y * 2);
  }

  const botLine = equity.map((d, i) => x(i).toFixed(1) + "," + y(d.bot).toFixed(1)).join(" ");
  const holdLine = equity.map((d, i) => x(i).toFixed(1) + "," + y(d.hold).toFixed(1)).join(" ");

  const marks = trades.map(function (trade) {
    const i = equity.findIndex((d) => d.date === trade.date);
    return { ...trade, cx: x(i), cy: y(equity[i].bot) };
  });

  const last = equity[equity.length - 1];

  return (
    <figure className="bot-chart">
      <p className="bot-chart-range">
        <span>Top line {money(high)}</span>
        <span>Bottom line {money(low)}</span>
      </p>
      <svg
        viewBox={"0 0 " + WIDTH + " " + HEIGHT}
        role="img"
        aria-label={"Bot ends at " + money(last.bot) + ", buy and hold ends at " + money(last.hold) + "."}
      >
        <defs>
          <linearGradient id="bot-line" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={WIDTH} y2="0">
            <stop offset="0" stopColor="oklch(0.8 0.15 75)" />
            <stop offset="1" stopColor="oklch(0.6 0.22 15)" />
          </linearGradient>
        </defs>
        <line className="bot-chart-grid" x1={PAD_LEFT} x2={WIDTH - PAD_RIGHT} y1={y(high)} y2={y(high)} />
        <line className="bot-chart-grid" x1={PAD_LEFT} x2={WIDTH - PAD_RIGHT} y1={y(low)} y2={y(low)} />

        <polyline className="bot-chart-hold" points={holdLine} />
        <polyline className="bot-chart-bot" points={botLine} />

        {marks.map((m) => (
          <circle key={m.date + m.side} className={m.side === "BUY" ? "bot-chart-buy" : "bot-chart-sell"} cx={m.cx} cy={m.cy} r="4">
            <title>{m.side + " " + m.qty + " on " + m.date}</title>
          </circle>
        ))}
      </svg>
      <figcaption className="bot-chart-key">
        <span><i className="bot-key-bot" aria-hidden="true"></i>Bot</span>
        <span><i className="bot-key-hold" aria-hidden="true"></i>Buy and hold</span>
        <span><i className="bot-key-buy" aria-hidden="true"></i>Buy</span>
        <span><i className="bot-key-sell" aria-hidden="true"></i>Sell</span>
      </figcaption>
    </figure>
  );
}

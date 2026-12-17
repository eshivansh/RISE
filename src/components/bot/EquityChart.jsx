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
      <figcaption className="bot-chart-title">
        <strong>How {money(equity[0].bot)} would have changed</strong>
        <span className="muted-sm">
          The coloured line is Nova's money each day. The grey line is what you would have if you simply bought on the first day and held.
          Dots show when Nova bought or sold. Higher is better.
        </span>
      </figcaption>
      <p className="bot-chart-range">
        <span>Highest {money(high)}</span>
        <span>Lowest {money(low)}</span>
      </p>
      <svg
        viewBox={"0 0 " + WIDTH + " " + HEIGHT}
        role="img"
        aria-label={"Nova ends at " + money(last.bot) + ", buy and hold ends at " + money(last.hold) + "."}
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
      <p className="bot-chart-dates">
        <span>{equity[0].date}</span>
        <span>{last.date}</span>
      </p>
      <div className="bot-chart-key">
        <span><i className="bot-key-bot" aria-hidden="true"></i>Nova ({money(last.bot)})</span>
        <span><i className="bot-key-hold" aria-hidden="true"></i>Just buy and hold ({money(last.hold)})</span>
        <span><i className="bot-key-buy" aria-hidden="true"></i>Buy</span>
        <span><i className="bot-key-sell" aria-hidden="true"></i>Sell</span>
      </div>
    </figure>
  );
}

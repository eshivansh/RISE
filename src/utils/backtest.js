/**
 * File: src/utils/backtest.js
 * Replays a strategy day by day over past prices for one stock, as if the bot had traded then. Compares it with simply buying and holding.
 * Used by: components/bot/BacktestPanel.jsx
 */
import { decide, riskExit, sharesToBuy } from "./strategies.js";

// points: [{ date, close }] oldest first. Returns the bot's daily value, the buy-and-hold value, trades and stats.
export function runBacktest(points, settings, startCash) {
  const closes = points.map((p) => p.close);
  let cash = startCash;
  let qty = 0;
  let avg = 0;
  const trades = [];
  const equity = [];
  const holdShares = startCash / closes[0];

  for (let i = 0; i < points.length; i++) {
    const price = closes[i];
    let decision = null;
    if (qty > 0) {
      decision = riskExit(price, avg, settings);
    }
    if (!decision) {
      decision = decide(settings.strategy, closes, i);
    }

    if (decision.action === "BUY" && qty === 0) {
      const shares = sharesToBuy(cash, cash, price, settings);
      if (shares > 0) {
        qty = shares;
        avg = price;
        cash = cash - shares * price;
        trades.push({ date: points[i].date, side: "BUY", qty: shares, price: price, reason: decision.reason, profit: null });
      }
    } else if (decision.action === "SELL" && qty > 0) {
      const profit = (price - avg) * qty;
      cash = cash + qty * price;
      trades.push({ date: points[i].date, side: "SELL", qty: qty, price: price, reason: decision.reason, profit: profit });
      qty = 0;
      avg = 0;
    }

    equity.push({ date: points[i].date, bot: cash + qty * price, hold: holdShares * price });
  }

  const last = equity[equity.length - 1];
  const sells = trades.filter((t) => t.side === "SELL");
  const wins = sells.filter((t) => t.profit > 0).length;

  // Largest fall from a previous high, in percent. Shows how painful the worst stretch was.
  let peak = startCash;
  let maxDrop = 0;
  for (const day of equity) {
    if (day.bot > peak) {
      peak = day.bot;
    }
    const drop = ((peak - day.bot) / peak) * 100;
    if (drop > maxDrop) {
      maxDrop = drop;
    }
  }

  return {
    equity: equity,
    trades: trades,
    stats: {
      finalValue: last.bot,
      returnPct: ((last.bot - startCash) / startCash) * 100,
      holdReturnPct: ((last.hold - startCash) / startCash) * 100,
      tradeCount: trades.length,
      closedTrades: sells.length,
      winRate: sells.length > 0 ? (wins / sells.length) * 100 : null,
      maxDropPct: maxDrop,
      openShares: qty,
    },
  };
}

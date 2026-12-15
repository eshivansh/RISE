/**
 * File: tools/check-bot.mjs
 * Quick self-check for the bot maths: indicators, backtest bookkeeping and stop-loss. Prints FAIL and exits with 1 if anything is wrong.
 */
// Run: npm run check:bot   (plain Node, no test library needed)
const { runBacktest } = await import("../src/utils/backtest.js");
const { rsi, movingAverage } = await import("../src/utils/indicators.js");
const assert = (c, m) => { if (!c) { console.log("FAIL", m); process.exitCode = 1; } };
// indicators
assert(movingAverage([1,2,3,4], 3, 2) === 3.5, "sma");
assert(movingAverage([1,2], 0, 2) === null, "sma null");
assert(rsi([1,2,3,4,5,6,7,8,9,10,11,12,13,14,15], 14) === 100, "rsi all gains");
// wave prices
const pts = []; let p = 100;
for (let i = 0; i < 100; i++) { p = p * (1 + Math.sin(i / 6) * 0.02); pts.push({ date: "d" + i, close: +p.toFixed(2) }); }
for (const s of ["sma", "rsi", "momentum"]) {
  const r = runBacktest(pts, { strategy: s, maxPositionPct: 20, stopLossPct: 5, takeProfitPct: 10, maxPositions: 3 }, 10000);
  const sideOk = r.trades.every((t, i) => t.side === (i % 2 === 0 ? "BUY" : "SELL"));
  const cashOk = r.equity.every(d => d.bot > 0);
  assert(sideOk && cashOk && r.equity.length === 100, s);
  console.log(s, "trades", r.trades.length, "ret", r.stats.returnPct.toFixed(2), "hold", r.stats.holdReturnPct.toFixed(2), "win", r.stats.winRate, "dd", r.stats.maxDropPct.toFixed(2));
}
// stop-loss fires: steady fall after momentum buy
const fall = [];
for (let i = 0; i < 40; i++) fall.push({ date: "f" + i, close: i < 15 ? 100 + i * 2 : 128 - (i - 14) * 3 });
const r = runBacktest(fall, { strategy: "momentum", maxPositionPct: 50, stopLossPct: 5, takeProfitPct: 50, maxPositions: 3 }, 10000);
assert(r.trades.some(t => t.reason.startsWith("Stop-loss")), "stop-loss");
console.log(r.trades.map(t => t.side + " " + t.price + " " + t.reason.slice(0, 30)));

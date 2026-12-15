import { movingAverage, rsi, percentChange } from "./indicators.js";

function hold(reason) {
  return { action: "HOLD", reason: reason };
}

function smaRule(closes, i) {
  const fast = movingAverage(closes, i, 10);
  const slow = movingAverage(closes, i, 30);
  const fastBefore = movingAverage(closes, i - 1, 10);
  const slowBefore = movingAverage(closes, i - 1, 30);
  if (fast === null || slow === null || fastBefore === null || slowBefore === null) {
    return hold("Needs a month of prices before it can spot a trend.");
  }
  const text = "Last 2 weeks average $" + fast.toFixed(2) + ", last 6 weeks $" + slow.toFixed(2) + ".";
  if (fastBefore <= slowBefore && fast > slow) {
    return { action: "BUY", reason: "Prices started rising: " + text };
  }
  if (fastBefore >= slowBefore && fast < slow) {
    return { action: "SELL", reason: "Prices started falling: " + text };
  }
  return hold("No change in direction today. " + text);
}

function rsiRule(closes, i) {
  const value = rsi(closes, i, 14);
  if (value === null) {
    return hold("Needs 3 weeks of prices first.");
  }
  const text = "Speed score " + value.toFixed(0) + " of 100.";
  if (value < 30) {
    return { action: "BUY", reason: text + " The price fell fast and may bounce back." };
  }
  if (value > 70) {
    return { action: "SELL", reason: text + " The price rose fast and may drop back." };
  }
  return hold(text + " Nothing unusual, so Nova waits.");
}

function momentumRule(closes, i) {
  const move = percentChange(closes, i, 10);
  if (move === null) {
    return hold("Needs 2 weeks of prices first.");
  }
  const text = "Price moved " + move.toFixed(2) + "% in 2 weeks.";
  if (move >= 5) {
    return { action: "BUY", reason: text + " Strong rise, so Nova joins in." };
  }
  if (move <= -5) {
    return { action: "SELL", reason: text + " Strong fall, so Nova gets out." };
  }
  return hold(text + " Less than 5% either way, so Nova waits.");
}

function kronosRule(forecast) {
  if (forecast === null || forecast === undefined) {
    return hold("Kronos has no forecast for this stock today, so Nova waits.");
  }
  const text = "Kronos expects " + (forecast >= 0 ? "+" : "") + forecast.toFixed(1) + "% over the next week.";
  if (forecast >= 2) {
    return { action: "BUY", reason: text + " A clear rise, so Nova buys." };
  }
  if (forecast <= -2) {
    return { action: "SELL", reason: text + " A clear fall, so Nova sells." };
  }
  return hold(text + " Less than 2% either way, so Nova waits.");
}

export function decide(strategyId, closes, i, forecast) {
  if (strategyId === "kronos") {
    return kronosRule(forecast);
  }
  if (strategyId === "rsi") {
    return rsiRule(closes, i);
  }
  if (strategyId === "momentum") {
    return momentumRule(closes, i);
  }
  return smaRule(closes, i);
}

export function riskExit(price, avgCost, settings) {
  const move = ((price - avgCost) / avgCost) * 100;
  if (move <= -settings.stopLossPct) {
    return { action: "SELL", reason: "Safety exit: down " + Math.abs(move).toFixed(1) + "% from what Nova paid (limit " + settings.stopLossPct + "%)." };
  }
  if (move >= settings.takeProfitPct) {
    return { action: "SELL", reason: "Locked in gains: up " + move.toFixed(1) + "% from what Nova paid (target " + settings.takeProfitPct + "%)." };
  }
  return null;
}

export function sharesToBuy(cash, totalValue, price, settings) {
  const budget = Math.min(cash, (totalValue * settings.maxPositionPct) / 100);
  return Math.floor(budget / price);
}

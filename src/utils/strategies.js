/**
 * File: src/utils/strategies.js
 * The bot's trading rules. decide() looks at the prices up to one day and answers BUY, SELL or HOLD with a plain-English reason.
 * Used by: store/botSlice.js, utils/backtest.js
 */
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
    return hold("Waiting for 31 days of prices to compare the averages.");
  }
  const text = "10-day average $" + fast.toFixed(2) + ", 30-day average $" + slow.toFixed(2) + ".";
  // A "cross" is the day the fast line moves from one side of the slow line to the other.
  if (fastBefore <= slowBefore && fast > slow) {
    return { action: "BUY", reason: "Short-term trend turned up: " + text };
  }
  if (fastBefore >= slowBefore && fast < slow) {
    return { action: "SELL", reason: "Short-term trend turned down: " + text };
  }
  return hold("No cross today. " + text);
}

function rsiRule(closes, i) {
  const value = rsi(closes, i, 14);
  if (value === null) {
    return hold("Waiting for 15 days of prices to work out RSI.");
  }
  const text = "RSI is " + value.toFixed(0) + ".";
  if (value < 30) {
    return { action: "BUY", reason: text + " Under 30: the price fell fast and may bounce." };
  }
  if (value > 70) {
    return { action: "SELL", reason: text + " Over 70: the price rose fast and may pull back." };
  }
  return hold(text + " Between 30 and 70, no signal.");
}

function momentumRule(closes, i) {
  const move = percentChange(closes, i, 10);
  if (move === null) {
    return hold("Waiting for 11 days of prices to measure momentum.");
  }
  const text = "Price moved " + move.toFixed(2) + "% in 10 days.";
  if (move >= 5) {
    return { action: "BUY", reason: text + " Strong rise, riding the move." };
  }
  if (move <= -5) {
    return { action: "SELL", reason: text + " Strong fall, getting out." };
  }
  return hold(text + " Less than 5% either way, no signal.");
}

// strategyId: "sma" | "rsi" | "momentum". closes: list of prices, oldest first. i: the day to decide on.
export function decide(strategyId, closes, i) {
  if (strategyId === "rsi") {
    return rsiRule(closes, i);
  }
  if (strategyId === "momentum") {
    return momentumRule(closes, i);
  }
  return smaRule(closes, i);
}

// Stop-loss and take-profit are checked before the strategy: protecting money comes first.
// Returns a SELL decision, or null when neither limit is hit.
export function riskExit(price, avgCost, settings) {
  const move = ((price - avgCost) / avgCost) * 100;
  if (move <= -settings.stopLossPct) {
    return { action: "SELL", reason: "Stop-loss: down " + Math.abs(move).toFixed(1) + "% from the buy price (limit " + settings.stopLossPct + "%)." };
  }
  if (move >= settings.takeProfitPct) {
    return { action: "SELL", reason: "Take-profit: up " + move.toFixed(1) + "% from the buy price (target " + settings.takeProfitPct + "%)." };
  }
  return null;
}

// How many shares one buy may use: at most maxPositionPct of the money the bot has.
export function sharesToBuy(cash, totalValue, price, settings) {
  const budget = Math.min(cash, (totalValue * settings.maxPositionPct) / 100);
  return Math.floor(budget / price);
}

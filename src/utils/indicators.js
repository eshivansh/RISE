/**
 * File: src/utils/indicators.js
 * Price maths the bot strategies use: moving average, RSI and percent change. Each one reads a list of closing prices up to day `i`.
 * Used by: utils/strategies.js
 */

// Average of the last `days` closes ending at day i. Null when there is not enough history yet.
export function movingAverage(closes, i, days) {
  if (i + 1 < days) {
    return null;
  }
  let sum = 0;
  for (let k = i - days + 1; k <= i; k++) {
    sum = sum + closes[k];
  }
  return sum / days;
}

// Relative Strength Index over `days` days (0 to 100).
// Under 30 usually means the price fell fast (oversold), over 70 that it rose fast (overbought).
export function rsi(closes, i, days = 14) {
  if (i < days) {
    return null;
  }
  let gains = 0;
  let losses = 0;
  for (let k = i - days + 1; k <= i; k++) {
    const move = closes[k] - closes[k - 1];
    if (move > 0) {
      gains = gains + move;
    } else {
      losses = losses - move;
    }
  }
  if (losses === 0) {
    return 100;
  }
  const strength = gains / losses;
  return 100 - 100 / (1 + strength);
}

// Percent move from `days` days ago to day i.
export function percentChange(closes, i, days) {
  if (i < days) {
    return null;
  }
  const before = closes[i - days];
  return ((closes[i] - before) / before) * 100;
}

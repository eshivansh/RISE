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

export function percentChange(closes, i, days) {
  if (i < days) {
    return null;
  }
  const before = closes[i - days];
  return ((closes[i] - before) / before) * 100;
}

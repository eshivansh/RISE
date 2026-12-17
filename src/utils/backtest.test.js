import { describe, expect, it } from "vitest";
import { runBacktest } from "./backtest.js";
import { movingAverage, rsi } from "./indicators.js";
import { decide } from "./strategies.js";

const settings = { strategy: "sma", maxPositionPct: 20, stopLossPct: 5, takeProfitPct: 10, maxPositions: 3 };

function wave(days) {
  const points = [];
  let price = 100;
  for (let i = 0; i < days; i++) {
    price = price * (1 + Math.sin(i / 6) * 0.02);
    points.push({ date: "d" + i, close: Number(price.toFixed(2)) });
  }
  return points;
}

describe("indicators", () => {
  it("averages the last n prices", () => {
    expect(movingAverage([1, 2, 3, 4], 3, 2)).toBe(3.5);
    expect(movingAverage([1, 2], 0, 2)).toBeNull();
  });

  it("gives RSI 100 when every day is a gain", () => {
    expect(rsi([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], 14)).toBe(100);
  });
});

describe("runBacktest", () => {
  it.each(["sma", "rsi", "momentum"])("%s alternates buys and sells and never goes below zero", (strategy) => {
    const result = runBacktest(wave(100), { ...settings, strategy }, 10000);
    expect(result.equity).toHaveLength(100);
    result.trades.forEach((t, i) => expect(t.side).toBe(i % 2 === 0 ? "BUY" : "SELL"));
    result.equity.forEach((day) => expect(day.bot).toBeGreaterThan(0));
  });

  it("sells with the safety exit when the price drops", () => {
    const fall = [];
    for (let i = 0; i < 40; i++) fall.push({ date: "f" + i, close: i < 15 ? 100 + i * 2 : 128 - (i - 14) * 3 });
    const result = runBacktest(fall, { ...settings, strategy: "momentum", maxPositionPct: 50, takeProfitPct: 50 }, 10000);
    expect(result.trades.some((t) => t.reason.startsWith("Safety exit"))).toBe(true);
  });
});

describe("Kronos style", () => {
  const kronos = { ...settings, strategy: "kronos", stopLossPct: 50, takeProfitPct: 50 };

  it("buys on a forecast rise and sells on a forecast fall", () => {
    const points = [
      { date: "d0", close: 100, forecast: 0.5 },
      { date: "d1", close: 101, forecast: 3 },
      { date: "d2", close: 104, forecast: 1 },
      { date: "d3", close: 106, forecast: -2.5 },
    ];
    const sides = runBacktest(points, kronos, 10000).trades.map((t) => t.side + "@" + t.date);
    expect(sides).toEqual(["BUY@d1", "SELL@d3"]);
  });

  it("compares the forecast with the stock's usual forecast", () => {
    expect(decide("kronos", [], 0, -4, -6.5).action).toBe("BUY");
    expect(decide("kronos", [], 0, -5, -4).action).toBe("HOLD");
    expect(decide("kronos", [], 0, 0, 3).action).toBe("SELL");
  });

  it("waits when a day has no forecast", () => {
    expect(runBacktest(wave(40), kronos, 10000).trades).toHaveLength(0);
  });
});

describe("backtest period", () => {
  it("starts trading at startAt and measures buy and hold from there", () => {
    const points = wave(100);
    const result = runBacktest(points, settings, 10000, 60);
    expect(result.equity).toHaveLength(40);
    expect(result.equity[0].date).toBe("d60");
    expect(result.equity[0].hold).toBeCloseTo(10000);
  });
});

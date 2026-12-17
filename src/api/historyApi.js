import { findStock } from "../data/stocks.js";
import { MARKET_URL } from "./marketApi.js";

function cacheKey(symbol) {
  return "rise_history_" + symbol;
}

function todayText() {
  return new Date().toDateString();
}

function readCache(symbol) {
  const saved = localStorage.getItem(cacheKey(symbol));
  if (saved === null) {
    return null;
  }
  const cache = JSON.parse(saved);
  if (cache.savedOn !== todayText()) {
    return null;
  }
  return cache.points;
}

export function sampleHistory(symbol, days = 100) {
  const stock = findStock(symbol);
  let price = stock ? stock.price : 100;
  const points = [];
  const day = new Date();
  day.setDate(day.getDate() - days);

  for (let i = 0; i < days; i++) {
    day.setDate(day.getDate() + 1);
    const move = Math.sin(i / 6 + symbol.length) * 0.012 + Math.sin(i / 17) * 0.008;
    price = price * (1 + move);
    points.push({ date: day.toISOString().slice(0, 10), close: Number(price.toFixed(2)) });
  }
  return points;
}

const USUAL_DAYS = 20;

// Average of the previous 20 forecasts: what Kronos "usually" says about this stock.
function withUsualForecast(points) {
  return points.map((p, i) => {
    const past = points.slice(Math.max(0, i - USUAL_DAYS), i).map((q) => q.forecast).filter((f) => typeof f === "number");
    if (past.length < 5) return p;
    return { ...p, usual: past.reduce((a, b) => a + b, 0) / past.length };
  });
}

let kronos = null;

export async function fetchKronos() {
  if (!kronos) {
    kronos = fetch("/kronos.json")
      .then((res) => (res.ok ? res.json() : null))
      .catch(() => null);
  }
  return kronos;
}

export async function fetchDailyHistory(symbol) {
  const snapshot = await fetchKronos();
  const entry = snapshot && snapshot.symbols[symbol];
  if (entry && entry.points.length >= 60) {
    return { points: withUsualForecast(entry.points), isSample: false, error: "", kronosOn: snapshot.madeOn };
  }

  const cached = readCache(symbol);
  if (cached) {
    return { points: cached, isSample: false, error: "" };
  }

  try {
    const res = await fetch(MARKET_URL + "?function=TIME_SERIES_DAILY&symbol=" + encodeURIComponent(symbol));
    if (!res.ok) {
      return { points: sampleHistory(symbol), isSample: true, error: "Live prices are off, showing sample prices." };
    }
    const data = await res.json();
    const series = data["Time Series (Daily)"];
    if (!series) {
      return { points: sampleHistory(symbol), isSample: true, error: "Daily price limit reached, showing sample prices." };
    }

    const dates = Object.keys(series).reverse();
    const points = dates.map((date) => ({ date: date, close: parseFloat(series[date]["4. close"]) }));
    localStorage.setItem(cacheKey(symbol), JSON.stringify({ savedOn: todayText(), points: points }));
    return { points: points, isSample: false, error: "" };
  } catch {
    return { points: sampleHistory(symbol), isSample: true, error: "Network problem, showing sample prices." };
  }
}

import { CONFIG } from "../config.js";
import { findStock } from "../data/stocks.js";

const BASE_URL = "https://www.alphavantage.co/query";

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

export async function fetchDailyHistory(symbol) {
  const cached = readCache(symbol);
  if (cached) {
    return { points: cached, isSample: false, error: "" };
  }

  if (!CONFIG.marketApiKey) {
    return { points: sampleHistory(symbol), isSample: true, error: "No market key, showing sample prices." };
  }

  try {
    const url = BASE_URL + "?function=TIME_SERIES_DAILY&symbol=" + encodeURIComponent(symbol) + "&apikey=" + CONFIG.marketApiKey;
    const res = await fetch(url);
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

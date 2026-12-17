import { send } from "./_send.js";

const ALLOWED = ["GLOBAL_QUOTE", "SYMBOL_SEARCH", "TIME_SERIES_DAILY"];

// Finnhub's free plan allows 60 calls a minute, so it answers quotes and search first.
// Its daily candles are paid, so history always comes from Alpha Vantage.
async function fromFinnhub(fn, symbol, keywords) {
  const key = process.env.FINNHUB_API_KEY;
  if (!key || fn === "TIME_SERIES_DAILY") return null;

  const path = fn === "GLOBAL_QUOTE" ? "quote?symbol=" + encodeURIComponent(symbol) : "search?q=" + encodeURIComponent(keywords);
  const res = await fetch("https://finnhub.io/api/v1/" + path, { headers: { "X-Finnhub-Token": key } });
  if (!res.ok) return null;
  const data = await res.json();

  if (fn === "GLOBAL_QUOTE") {
    if (!data.c) return null;
    return { "Global Quote": { "05. price": String(data.c), "10. change percent": (data.dp || 0) + "%" } };
  }
  const matches = (data.result || [])
    .filter((m) => m.type === "Common Stock" && !m.symbol.includes("."))
    .map((m) => ({ "1. symbol": m.symbol, "2. name": m.description, "4. region": "United States" }));
  return { bestMatches: matches };
}

async function fromAlphaVantage(fn, symbol, keywords) {
  const key = process.env.MARKET_API_KEY;
  if (!key) return null;

  const url = new URL("https://www.alphavantage.co/query");
  url.searchParams.set("function", fn);
  url.searchParams.set("apikey", key);
  if (symbol) url.searchParams.set("symbol", symbol);
  if (keywords) url.searchParams.set("keywords", keywords);

  const res = await fetch(url);
  const data = await res.json();
  // Alpha Vantage repeats the key inside its rate-limit message.
  if (data.Note || data.Information) return { Information: "rate_limited" };
  return data;
}

// Marketstack's free plan is 100 calls a month of end-of-day prices, so it is the last resort.
async function fromMarketstack(fn, symbol, keywords) {
  const key = process.env.MARKETSTACK_API_KEY;
  if (!key) return null;

  const base = "https://api.marketstack.com/v2/";
  const path =
    fn === "SYMBOL_SEARCH"
      ? "tickerslist?limit=10&search=" + encodeURIComponent(keywords)
      : "eod?symbols=" + encodeURIComponent(symbol) + "&limit=" + (fn === "GLOBAL_QUOTE" ? 2 : 100);
  const res = await fetch(base + path + "&access_key=" + key);
  if (!res.ok) return null;
  const rows = (await res.json()).data || [];

  if (fn === "SYMBOL_SEARCH") {
    const us = rows.filter((t) => t.has_eod && ["XNYS", "XNAS"].includes(t.stock_exchange && t.stock_exchange.mic));
    return { bestMatches: us.map((t) => ({ "1. symbol": t.ticker, "2. name": t.name, "4. region": "United States" })) };
  }
  if (rows.length === 0) return null;
  if (fn === "GLOBAL_QUOTE") {
    const change = rows[1] ? ((rows[0].close - rows[1].close) / rows[1].close) * 100 : 0;
    return { "Global Quote": { "05. price": String(rows[0].close), "10. change percent": change.toFixed(2) + "%" } };
  }
  const series = {};
  for (const row of rows) series[row.date.slice(0, 10)] = { "4. close": String(row.close) };
  return { "Time Series (Daily)": series };
}

const CACHE = { GLOBAL_QUOTE: 300, SYMBOL_SEARCH: 86400, TIME_SERIES_DAILY: 21600 };

export default async function handler(req, res) {
  const query = new URL(req.url, "http://local").searchParams;
  const fn = query.get("function");
  if (!ALLOWED.includes(fn)) return send(res, 400, { error: "bad_function" });
  const symbol = (query.get("symbol") || "").slice(0, 12);
  const keywords = (query.get("keywords") || "").slice(0, 40);

  try {
    let data = await fromFinnhub(fn, symbol, keywords).catch(() => null);
    if (!data) data = await fromAlphaVantage(fn, symbol, keywords).catch(() => null);
    if (!data || data.Information) data = (await fromMarketstack(fn, symbol, keywords).catch(() => null)) || data;
    if (!data) return send(res, 503, { error: "missing_key" });
    send(res, data.Information ? 429 : 200, data, CACHE[fn]);
  } catch {
    send(res, 502, { error: "upstream_failed" });
  }
}

import { send } from "./_send.js";

const ALLOWED = ["GLOBAL_QUOTE", "SYMBOL_SEARCH", "TIME_SERIES_DAILY"];

export default async function handler(req, res) {
  const key = process.env.MARKET_API_KEY;
  if (!key) return send(res, 503, { error: "missing_key" });

  const query = new URL(req.url, "http://local").searchParams;
  const fn = query.get("function");
  if (!ALLOWED.includes(fn)) return send(res, 400, { error: "bad_function" });

  const url = new URL("https://www.alphavantage.co/query");
  url.searchParams.set("function", fn);
  url.searchParams.set("apikey", key);
  if (query.get("symbol")) url.searchParams.set("symbol", query.get("symbol").slice(0, 12));
  if (query.get("keywords")) url.searchParams.set("keywords", query.get("keywords").slice(0, 40));

  try {
    const upstream = await fetch(url);
    const data = await upstream.json();
    // Alpha Vantage repeats the key inside its rate-limit message.
    if (data.Note || data.Information) return send(res, 429, { Information: "rate_limited" });
    send(res, upstream.ok ? 200 : 502, data);
  } catch {
    send(res, 502, { error: "upstream_failed" });
  }
}

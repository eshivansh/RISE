export const MARKET_URL = "/api/market";

async function getJson(url) {
  try {
    const res = await fetch(url);
    if (!res.ok) {
      return null;
    }
    return await res.json();
  } catch {
    return null;
  }
}

function limitMessage(data) {
  return data.Note || data.Information || "";
}

export async function fetchQuote(symbol) {
  const url = MARKET_URL + "?function=GLOBAL_QUOTE&symbol=" + encodeURIComponent(symbol);
  const data = await getJson(url);
  if (!data) {
    return null;
  }
  const quote = data["Global Quote"];
  if (!quote || !quote["05. price"]) {
    return null;
  }
  return {
    price: parseFloat(quote["05. price"]),
    change: parseFloat(quote["10. change percent"].replace("%", "")),
  };
}

export async function searchSymbols(query) {
  const url = MARKET_URL + "?function=SYMBOL_SEARCH&keywords=" + encodeURIComponent(query);
  const data = await getJson(url);
  if (!data) {
    return { results: [], error: "Search is offline right now. Pick a stock from the list instead." };
  }
  if (limitMessage(data)) {
    return { results: [], error: "Search limit reached for today. Try again later." };
  }
  const matches = data.bestMatches || [];
  const usMatches = matches.filter((m) => m["4. region"] === "United States");
  const results = usMatches.map((m) => ({ symbol: m["1. symbol"], name: m["2. name"] }));
  return { results: results, error: "" };
}

/**
 * File: src/api/marketApi.js
 * Live quote and symbol search from Alpha Vantage (REST, GET). Never throws: returns null or an error message instead.
 * Used by: components/dashboard/SymbolSearch.jsx, store/marketSlice.js
 */
import { CONFIG } from "../config.js";

const BASE_URL = "https://www.alphavantage.co/query";

// One GET request. Returns the JSON body, or null if the network or the server failed.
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

// Alpha Vantage answers with a "Note" or "Information" message when the
// free daily limit is used up, instead of an error status.
function limitMessage(data) {
  return data.Note || data.Information || "";
}

export async function fetchQuote(symbol) {
  if (!CONFIG.marketApiKey) {
    return null;
  }
  const url = BASE_URL + "?function=GLOBAL_QUOTE&symbol=" + encodeURIComponent(symbol) + "&apikey=" + CONFIG.marketApiKey;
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
  if (!CONFIG.marketApiKey) {
    return { results: [], error: "Add VITE_MARKET_API_KEY to .env to search stocks." };
  }
  const url = BASE_URL + "?function=SYMBOL_SEARCH&keywords=" + encodeURIComponent(query) + "&apikey=" + CONFIG.marketApiKey;
  const data = await getJson(url);
  if (!data) {
    return { results: [], error: "Search failed. Check your internet connection." };
  }
  if (limitMessage(data)) {
    return { results: [], error: "Search limit reached for today. Try again later." };
  }
  const matches = data.bestMatches || [];
  // Keep US listings only: the chart and prices work for those symbols.
  const usMatches = matches.filter((m) => m["4. region"] === "United States");
  const results = usMatches.map((m) => ({ symbol: m["1. symbol"], name: m["2. name"] }));
  return { results: results, error: "" };
}

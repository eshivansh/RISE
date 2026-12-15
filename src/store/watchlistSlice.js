/**
 * File: src/store/watchlistSlice.js
 * Redux state for watched stock symbols.
 * Used by: components/auth/SignupForm.jsx, components/dashboard/StockTable.jsx, components/dashboard/SymbolSearch.jsx, components/dashboard/Watchlist.jsx, store/store.js
 */
import { createSlice } from "@reduxjs/toolkit";

const startSymbols = ["AAPL", "GOOGL", "NVDA", "TSLA", "MSFT", "BA"];

const watchlistSlice = createSlice({
  name: "watchlist",
  initialState: { symbols: startSymbols },
  reducers: {
    addToWatchlist(state, action) {
      if (!state.symbols.includes(action.payload)) {
        state.symbols.push(action.payload);
      }
    },

    removeFromWatchlist(state, action) {
      state.symbols = state.symbols.filter((s) => s !== action.payload);
    },

    resetWatchlist() {
      return { symbols: startSymbols };
    },
  },
});

export const { addToWatchlist, removeFromWatchlist, resetWatchlist } = watchlistSlice.actions;
export default watchlistSlice.reducer;

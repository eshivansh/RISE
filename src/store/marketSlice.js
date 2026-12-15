import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { fetchQuote } from "../api/marketApi.js";

export const loadQuote = createAsyncThunk("market/loadQuote", async function (symbol) {
  return fetchQuote(symbol);
});

const marketSlice = createSlice({
  name: "market",
  initialState: { quotes: {}, names: {} },
  reducers: {
    setQuote(state, action) {
      const { symbol, price, change } = action.payload;
      state.quotes[symbol] = { price: price, change: change };
    },

    addStockName(state, action) {
      const { symbol, name } = action.payload;
      state.names[symbol] = name;
    },
  },
  extraReducers(builder) {
    builder.addCase(loadQuote.fulfilled, function (state, action) {
      if (action.payload) {
        state.quotes[action.meta.arg] = action.payload;
      }
    });
  },
});

export const { setQuote, addStockName } = marketSlice.actions;
export default marketSlice.reducer;

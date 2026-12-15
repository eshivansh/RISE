/**
 * File: src/store/ordersSlice.js
 * Redux state for the user's trade history.
 * Used by: components/auth/SignupForm.jsx, store/store.js
 */
import { createSlice } from "@reduxjs/toolkit";

// Every trade the user makes, newest first, for the trade history.
const ordersSlice = createSlice({
  name: "orders",
  initialState: { list: [] },
  reducers: {
    // payload: { symbol, side: "BUY" | "SELL", qty, price }
    addOrder(state, action) {
      state.list.unshift({ ...action.payload, time: new Date().toISOString() });
    },

    clearOrders() {
      return { list: [] };
    },
  },
});

export const { addOrder, clearOrders } = ordersSlice.actions;
export default ordersSlice.reducer;

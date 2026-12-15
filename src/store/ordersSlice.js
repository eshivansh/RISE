import { createSlice } from "@reduxjs/toolkit";

const ordersSlice = createSlice({
  name: "orders",
  initialState: { list: [] },
  reducers: {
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

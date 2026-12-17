import { createSlice } from "@reduxjs/toolkit";

const alertsSlice = createSlice({
  name: "alerts",
  initialState: { list: [] },
  reducers: {
    addAlert(state, action) {
      const { symbol, direction, price } = action.payload;
      state.list.unshift({
        id: Date.now().toString(),
        symbol: symbol.trim().toUpperCase(),
        direction,
        price: Number(price),
        active: true,
        triggeredAt: "",
      });
    },

    updateAlert(state, action) {
      const { id, direction, price } = action.payload;
      const alert = state.list.find((a) => a.id === id);
      if (alert) {
        alert.direction = direction;
        alert.price = Number(price);
        alert.active = true;
        alert.triggeredAt = "";
      }
    },

    removeAlert(state, action) {
      state.list = state.list.filter((a) => a.id !== action.payload);
    },

    triggerAlert(state, action) {
      const alert = state.list.find((a) => a.id === action.payload);
      if (alert) {
        alert.active = false;
        alert.triggeredAt = new Date().toISOString();
      }
    },

    resetAlerts() {
      return { list: [] };
    },
  },
});

export const { addAlert, updateAlert, removeAlert, triggerAlert, resetAlerts } = alertsSlice.actions;
export default alertsSlice.reducer;

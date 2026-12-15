/**
 * File: src/store/settingsSlice.js
 * Redux state for one-time choices the user makes, like accepting the risk notice.
 * Used by: components/auth/SignupForm.jsx, components/dashboard/RiskModal.jsx, store/store.js
 */
import { createSlice } from "@reduxjs/toolkit";

const settingsSlice = createSlice({
  name: "settings",
  initialState: { riskAcceptedOn: "" },
  reducers: {
    // Saves the date, so the notice can say when it was accepted.
    acceptRisk(state) {
      state.riskAcceptedOn = new Date().toISOString();
    },

    resetSettings() {
      return { riskAcceptedOn: "" };
    },
  },
});

export const { acceptRisk, resetSettings } = settingsSlice.actions;
export default settingsSlice.reducer;

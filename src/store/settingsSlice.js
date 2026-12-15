import { createSlice } from "@reduxjs/toolkit";

const settingsSlice = createSlice({
  name: "settings",
  initialState: { riskAcceptedOn: "" },
  reducers: {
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

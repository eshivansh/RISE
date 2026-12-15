/**
 * File: src/store/progressSlice.js
 * Redux state for missions: XP, day streak and today's completed missions. Trade and coach missions tick themselves.
 * Used by: components/auth/SignupForm.jsx, components/bot/BacktestPanel.jsx, components/layout/ProtectedRoutes.jsx, store/store.js
 */
import { createSlice } from "@reduxjs/toolkit";
import { buy, sell } from "./portfolioSlice.js";
import { askCoachAbout } from "./coachSlice.js";

// Daily missions. Each one is ticked by a real action somewhere in the app.
export const missions = [
  { id: "visit", title: "Check in today", xp: 10 },
  { id: "trade", title: "Make one practice trade", xp: 30 },
  { id: "coach", title: "Ask the coach a question", xp: 20 },
  { id: "backtest", title: "Run a bot backtest", xp: 30 },
  { id: "arena", title: "Finish a round in the Arena", xp: 40 },
];

export const XP_PER_LEVEL = 100;

function dayText(date) {
  return date.toDateString();
}

function markDone(state, id) {
  const mission = missions.find((m) => m.id === id);
  if (!mission || state.today.done.includes(id)) {
    return;
  }
  state.today.done.push(id);
  state.xp = state.xp + mission.xp;
}

function startState() {
  return {
    xp: 0,
    streak: 0,
    lastDay: "",
    today: { day: "", done: [] },
  };
}

const progressSlice = createSlice({
  name: "progress",
  initialState: startState(),
  reducers: {
    // Call once when the app opens: keeps the streak and starts a fresh mission list each day.
    checkIn(state) {
      const today = dayText(new Date());
      if (state.lastDay === today) {
        return;
      }
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);

      if (state.lastDay === dayText(yesterday)) {
        state.streak = state.streak + 1;
      } else {
        state.streak = 1;
      }
      state.lastDay = today;
      state.today = { day: today, done: ["visit"] };
      state.xp = state.xp + missions[0].xp;
    },

    // payload: a mission id. XP is given only the first time each day.
    completeMission(state, action) {
      markDone(state, action.payload);
    },

    resetProgress() {
      return startState();
    },
  },
  // Missions tick themselves when the matching action happens anywhere in the app.
  extraReducers(builder) {
    builder
      .addCase(buy, (state) => markDone(state, "trade"))
      .addCase(sell, (state) => markDone(state, "trade"))
      .addCase(askCoachAbout.fulfilled, (state) => markDone(state, "coach"));
  },
});

export const { checkIn, completeMission, resetProgress } = progressSlice.actions;
export default progressSlice.reducer;

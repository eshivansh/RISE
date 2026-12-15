/**
 * File: src/store/lessonSlice.js
 * Redux state for today's lesson steps.
 * Used by: components/auth/SignupForm.jsx, components/dashboard/CoachPanel.jsx, components/dashboard/LessonBar.jsx, components/dashboard/TermHelp.jsx, components/dashboard/TradeCard.jsx, pages/Dashboard.jsx, store/store.js
 */
import { createSlice } from "@reduxjs/toolkit";

export const lessonSteps = [
  { id: "pick", label: "Pick a stock" },
  { id: "term", label: "Learn a term" },
  { id: "trade", label: "Place a trade" },
  { id: "ask", label: "Ask the coach why" },
];

const lessonSlice = createSlice({
  name: "lesson",
  initialState: { done: {} },
  reducers: {
    completeStep(state, action) {
      state.done[action.payload] = true;
    },

    resetLesson() {
      return { done: {} };
    },
  },
});

export const { completeStep, resetLesson } = lessonSlice.actions;
export default lessonSlice.reducer;

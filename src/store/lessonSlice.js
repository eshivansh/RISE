import { createSlice } from "@reduxjs/toolkit";

export const lessonSteps = [
  { id: "term", label: "Read the 5 basic words", to: "/learn" },
  { id: "pick", label: "Pick a stock from your list" },
  { id: "trade", label: "Choose shares and press Buy" },
  { id: "ask", label: "Ask the coach what happened" },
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

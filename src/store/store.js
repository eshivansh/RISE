/**
 * File: src/store/store.js
 * Creates the Redux store, loads saved state from localStorage and saves every change.
 * Used by: main.jsx
 */
import { configureStore } from "@reduxjs/toolkit";
import portfolioReducer from "./portfolioSlice.js";
import watchlistReducer from "./watchlistSlice.js";
import marketReducer from "./marketSlice.js";
import lessonReducer from "./lessonSlice.js";
import coachReducer from "./coachSlice.js";
import botReducer from "./botSlice.js";
import ordersReducer from "./ordersSlice.js";
import progressReducer from "./progressSlice.js";
import settingsReducer from "./settingsSlice.js";
import arenaReducer from "./arenaSlice.js";

function loadSavedState() {
  const saved = localStorage.getItem("rise_store");
  if (saved === null) {
    return undefined;
  }
  const state = JSON.parse(saved);
  // A refresh in the middle of a coach answer must not leave it "thinking" forever.
  if (state.coach) {
    state.coach.loading = false;
  }
  // The bot only runs while someone has the app open and presses Start.
  if (state.bot) {
    state.bot.running = false;
    state.bot.checking = false;
    if (state.arena) state.arena.loading = false;
  }
  return state;
}

export const store = configureStore({
  reducer: {
    portfolio: portfolioReducer,
    watchlist: watchlistReducer,
    market: marketReducer,
    lesson: lessonReducer,
    coach: coachReducer,
    bot: botReducer,
    orders: ordersReducer,
    progress: progressReducer,
    settings: settingsReducer,
    arena: arenaReducer,
  },
  preloadedState: loadSavedState(),
});

// Save after every change so a page refresh keeps the demo account.
store.subscribe(function () {
  localStorage.setItem("rise_store", JSON.stringify(store.getState()));
});

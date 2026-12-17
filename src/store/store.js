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
import journalReducer from "./journalSlice.js";
import alertsReducer from "./alertsSlice.js";

function loadSavedState() {
  const saved = localStorage.getItem("rise_store");
  if (saved === null) {
    return undefined;
  }
  const state = JSON.parse(saved);
  if (state.coach) {
    state.coach.loading = false;
  }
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
    journal: journalReducer,
    alerts: alertsReducer,
  },
  preloadedState: loadSavedState(),
});

store.subscribe(function () {
  localStorage.setItem("rise_store", JSON.stringify(store.getState()));
});

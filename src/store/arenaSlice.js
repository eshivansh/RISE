/**
 * File: src/store/arenaSlice.js
 * Redux state for the Arena game (utils/arena.js does the rules). The game is saved with the rest
 * of the store, so a round survives a page reload. startArena loads 100 days of prices first.
 * Used by: store/store.js, pages/Arena.jsx, components/arena/*
 */
import { createAsyncThunk, createSlice, current } from "@reduxjs/toolkit";
import { fetchDailyHistory } from "../api/historyApi.js";
import { newArena, playTurn, skipDays, WARMUP_DAYS } from "../utils/arena.js";

export const startArena = createAsyncThunk("arena/start", async function (symbol, { getState }) {
  const history = await fetchDailyHistory(symbol);
  if (history.points.length < WARMUP_DAYS + 10) {
    throw new Error("Not enough price history for " + symbol + ".");
  }
  return newArena(symbol, history.points, getState().bot.settings, history.isSample);
});

const arenaSlice = createSlice({
  name: "arena",
  initialState: { game: null, loading: false, error: "", rounds: 0 },
  reducers: {
    // payload: { side, qty }
    turn(state, action) {
      if (!state.game) return;
      // current(): playTurn copies the game with structuredClone, which needs a plain object, not Immer's draft
      state.game = playTurn(current(state.game), action.payload);
      if (state.game.finished) state.rounds = state.rounds + 1;
    },
    // payload: number of days to hold
    skip(state, action) {
      if (!state.game) return;
      state.game = skipDays(current(state.game), action.payload);
      if (state.game.finished) state.rounds = state.rounds + 1;
    },
    quitArena(state) {
      state.game = null;
      state.error = "";
    },
    resetArena() {
      return { game: null, loading: false, error: "", rounds: 0 };
    },
  },
  extraReducers(builder) {
    builder
      .addCase(startArena.pending, (state) => {
        state.loading = true;
        state.error = "";
      })
      .addCase(startArena.fulfilled, (state, action) => {
        state.loading = false;
        state.game = action.payload;
      })
      .addCase(startArena.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || "Could not start the Arena.";
      });
  },
});

export const { turn, skip, quitArena, resetArena } = arenaSlice.actions;
export default arenaSlice.reducer;

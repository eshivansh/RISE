import { createSlice } from "@reduxjs/toolkit";

const journalSlice = createSlice({
  name: "journal",
  initialState: { entries: [] },
  reducers: {
    addEntry(state, action) {
      const now = new Date().toISOString();
      const fields = action.payload;
      state.entries.unshift({
        id: Date.now().toString(),
        orderTime: fields.orderTime || "",
        symbol: (fields.symbol || "").trim().toUpperCase(),
        side: fields.side || "",
        feeling: fields.feeling,
        reason: fields.reason,
        lesson: fields.lesson || "",
        createdAt: now,
        updatedAt: now,
      });
    },

    updateEntry(state, action) {
      const { id, ...fields } = action.payload;
      const entry = state.entries.find((e) => e.id === id);
      if (entry) {
        if (fields.symbol !== undefined) {
          entry.symbol = fields.symbol.trim().toUpperCase();
        }
        if (fields.side !== undefined) {
          entry.side = fields.side;
        }
        if (fields.feeling !== undefined) {
          entry.feeling = fields.feeling;
        }
        if (fields.reason !== undefined) {
          entry.reason = fields.reason;
        }
        if (fields.lesson !== undefined) {
          entry.lesson = fields.lesson;
        }
        entry.updatedAt = new Date().toISOString();
      }
    },

    deleteEntry(state, action) {
      state.entries = state.entries.filter((e) => e.id !== action.payload);
    },

    resetJournal() {
      return { entries: [] };
    },
  },
});

export const { addEntry, updateEntry, deleteEntry, resetJournal } = journalSlice.actions;
export default journalSlice.reducer;

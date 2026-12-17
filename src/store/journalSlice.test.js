import { describe, expect, it, vi } from "vitest";
import journalReducer, { addEntry, deleteEntry, updateEntry } from "./journalSlice.js";

describe("journalSlice", () => {
  it("adds a new journal entry", () => {
    const state = journalReducer(undefined, addEntry({
      symbol: "aapl",
      side: "BUY",
      orderTime: "2026-01-01T10:00:00.000Z",
      feeling: "calm",
      reason: "Strong earnings momentum and clear support.",
      lesson: "Wait for confirmation.",
    }));

    expect(state.entries).toHaveLength(1);
    expect(state.entries[0].symbol).toBe("AAPL");
    expect(state.entries[0].feeling).toBe("calm");
    expect(state.entries[0].id).toBeTruthy();
    expect(state.entries[0].createdAt).toBe(state.entries[0].updatedAt);
  });

  it("updates an existing entry and refreshes updatedAt", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T10:00:00.000Z"));
    let state = journalReducer(undefined, addEntry({
      symbol: "MSFT",
      feeling: "unsure",
      reason: "Testing breakout level on daily chart.",
      lesson: "",
    }));
    const id = state.entries[0].id;
    const firstUpdatedAt = state.entries[0].updatedAt;

    vi.advanceTimersByTime(5000);
    state = journalReducer(state, updateEntry({
      id,
      feeling: "calm",
      reason: "Breakout held above resistance with volume.",
    }));

    expect(state.entries[0].feeling).toBe("calm");
    expect(state.entries[0].reason).toBe("Breakout held above resistance with volume.");
    expect(state.entries[0].updatedAt).not.toBe(firstUpdatedAt);
    vi.useRealTimers();
  });

  it("deletes an entry by id", () => {
    let state = journalReducer(undefined, addEntry({
      symbol: "TSLA",
      feeling: "excited",
      reason: "Bought after pullback to moving average.",
    }));
    const id = state.entries[0].id;

    state = journalReducer(state, deleteEntry(id));
    expect(state.entries).toHaveLength(0);
  });
});

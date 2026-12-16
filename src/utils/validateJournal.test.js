import { describe, expect, it } from "vitest";
import { validateJournal } from "./validateJournal.js";

describe("validateJournal", () => {
  it("returns errors for an empty form", () => {
    const errors = validateJournal({ symbol: "", feeling: "", reason: "" });
    expect(errors.symbol).toBeTruthy();
    expect(errors.feeling).toBeTruthy();
    expect(errors.reason).toBeTruthy();
  });

  it("requires at least 10 characters for reason", () => {
    const errors = validateJournal({ symbol: "AAPL", feeling: "calm", reason: "Too short" });
    expect(errors.symbol).toBeUndefined();
    expect(errors.feeling).toBeUndefined();
    expect(errors.reason).toBe("Write at least one full sentence");
  });

  it("returns no errors for a valid form", () => {
    const errors = validateJournal({
      symbol: "AAPL",
      feeling: "calm",
      reason: "Entered on pullback to support with clear stop.",
    });
    expect(errors).toEqual({});
  });
});

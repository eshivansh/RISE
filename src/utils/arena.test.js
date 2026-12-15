import { describe, expect, it } from "vitest";
import { ARENA_CASH, newArena, playTurn, reviewArena, skipDays, WARMUP_DAYS } from "./arena.js";

const settings = { strategy: "sma", maxPositionPct: 20, stopLossPct: 5, takeProfitPct: 10, maxPositions: 3 };
const points = Array.from({ length: 60 }, (_, i) => ({ date: "d" + i, close: 100 + i }));

describe("arena", () => {
  it("starts both players with the same cash on the first playable day", () => {
    const game = newArena("TEST", points, settings, true);
    expect(game.day).toBe(WARMUP_DAYS);
    expect(game.you.cash).toBe(ARENA_CASH);
    expect(game.bot.cash).toBe(ARENA_CASH);
  });

  it("buys at today's price and moves to the next day", () => {
    const game = playTurn(newArena("TEST", points, settings, true), { side: "BUY", qty: 10 });
    expect(game.you.qty).toBe(10);
    expect(game.you.cash).toBe(ARENA_CASH - 10 * points[WARMUP_DAYS].close);
    expect(game.day).toBe(WARMUP_DAYS + 1);
  });

  it("turns an order you cannot afford into a hold", () => {
    const game = playTurn(newArena("TEST", points, settings, true), { side: "BUY", qty: 1000 });
    expect(game.you.qty).toBe(0);
    expect(game.turns[0].you.note).toMatch(/Not enough cash/);
  });

  it("finishes the round and names a winner", () => {
    let game = playTurn(newArena("TEST", points, settings, true), { side: "BUY", qty: 20 });
    game = skipDays(game, 100);
    expect(game.finished).toBe(true);
    const review = reviewArena(game);
    expect(["you", "bot", "tie"]).toContain(review.winner);
    expect(review.lessons.length).toBeGreaterThan(0);
  });
});

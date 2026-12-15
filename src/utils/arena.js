/**
 * File: src/utils/arena.js
 * The Arena game, as plain functions with no React or Redux, so they are easy to test.
 * You and the bot each start with the same cash and replay the same past prices one day at a time.
 * Every turn you choose buy, sell or hold; the bot follows its strategy and risk limits; then the next day is shown.
 * reviewArena() compares the two players and turns the differences into lessons.
 * Used by: store/arenaSlice.js, components/arena/*
 */
import { decide, riskExit, sharesToBuy } from "./strategies.js";

export const ARENA_CASH = 10000;
// Days of history shown before the first turn, so indicators (30-day average) have data.
export const WARMUP_DAYS = 31;

function player() {
  return { cash: ARENA_CASH, qty: 0, avg: 0, trades: [] };
}

export function playerValue(p, price) {
  return p.cash + p.qty * price;
}

// Returns the first game state. points: [{ date, close }] oldest first.
export function newArena(symbol, points, settings, isSample) {
  return {
    symbol,
    points,
    isSample,
    settings,
    day: WARMUP_DAYS,
    you: player(),
    bot: player(),
    turns: [],
    finished: false,
  };
}

function buyShares(p, qty, price, date, reason) {
  const cost = qty * price;
  p.avg = (p.avg * p.qty + cost) / (p.qty + qty);
  p.qty = p.qty + qty;
  p.cash = p.cash - cost;
  p.trades.push({ date, side: "BUY", qty, price, reason, profit: null });
}

function sellShares(p, qty, price, date, reason) {
  const profit = (price - p.avg) * qty;
  p.qty = p.qty - qty;
  p.cash = p.cash + qty * price;
  p.trades.push({ date, side: "SELL", qty, price, reason, profit });
  if (p.qty === 0) p.avg = 0;
}

// What the bot does today: risk limits first, then the strategy; buys use the position-size limit.
export function botMove(game) {
  const closes = game.points.map((pt) => pt.close);
  const price = closes[game.day];
  const bot = game.bot;
  let decision = bot.qty > 0 ? riskExit(price, bot.avg, game.settings) : null;
  if (!decision) decision = decide(game.settings.strategy, closes, game.day);

  if (decision.action === "BUY") {
    if (bot.qty > 0) return { side: "HOLD", qty: 0, reason: "Already holding. " + decision.reason };
    const qty = sharesToBuy(bot.cash, playerValue(bot, price), price, game.settings);
    if (qty < 1) return { side: "HOLD", qty: 0, reason: "Buy signal, but not enough cash for one share." };
    return { side: "BUY", qty, reason: decision.reason };
  }
  if (decision.action === "SELL") {
    if (bot.qty === 0) return { side: "HOLD", qty: 0, reason: "Nothing to sell. " + decision.reason };
    return { side: "SELL", qty: bot.qty, reason: decision.reason };
  }
  return { side: "HOLD", qty: 0, reason: decision.reason };
}

// Plays one day. yours: { side: "BUY" | "SELL" | "HOLD", qty }. Returns a new game; the old one is not changed.
// Invalid orders (not enough cash or shares) become a hold with a note, so the game never breaks.
export function playTurn(game, yours) {
  if (game.finished) return game;
  const next = structuredClone(game);
  const point = next.points[next.day];
  const price = point.close;

  let you = { side: "HOLD", qty: 0, note: "" };
  const qty = Math.max(0, Math.floor(yours.qty || 0));
  if (yours.side === "BUY" && qty > 0) {
    if (qty * price <= next.you.cash) {
      buyShares(next.you, qty, price, point.date, "");
      you = { side: "BUY", qty, note: "" };
    } else {
      you.note = "Not enough cash for " + qty + " shares, so you held.";
    }
  } else if (yours.side === "SELL" && qty > 0) {
    if (qty <= next.you.qty) {
      sellShares(next.you, qty, price, point.date, "");
      you = { side: "SELL", qty, note: "" };
    } else {
      you.note = "You only had " + next.you.qty + " shares, so you held.";
    }
  }

  const bot = botMove(next);
  if (bot.side === "BUY") buyShares(next.bot, bot.qty, price, point.date, bot.reason);
  if (bot.side === "SELL") sellShares(next.bot, bot.qty, price, point.date, bot.reason);

  next.turns.push({
    day: next.day,
    date: point.date,
    price,
    you,
    bot,
    youValue: playerValue(next.you, price),
    botValue: playerValue(next.bot, price),
  });

  if (next.day >= next.points.length - 1) {
    next.finished = true;
  } else {
    next.day = next.day + 1;
  }
  return next;
}

// Hold for n days in a row (or until the end).
export function skipDays(game, n) {
  let g = game;
  for (let i = 0; i < n && !g.finished; i++) g = playTurn(g, { side: "HOLD", qty: 0 });
  return g;
}

function pct(value) {
  return ((value - ARENA_CASH) / ARENA_CASH) * 100;
}

// Compares you and the bot and writes lessons from what actually happened in this game.
export function reviewArena(game) {
  const last = game.turns[game.turns.length - 1];
  const price = last ? last.price : game.points[game.day].close;
  const first = game.points[WARMUP_DAYS].close;
  const youPct = pct(playerValue(game.you, price));
  const botPct = pct(playerValue(game.bot, price));
  const holdPct = ((price - first) / first) * 100;
  const lessons = [];

  const yourSells = game.you.trades.filter((t) => t.side === "SELL");
  const yourBuys = game.you.trades.filter((t) => t.side === "BUY");
  const botStops = game.bot.trades.filter((t) => t.side === "SELL" && t.reason.startsWith("Stop-loss"));

  if (yourBuys.length === 0) {
    lessons.push("You never bought. Sitting in cash is safe, but you can not learn how trades feel without taking a small one.");
  }
  if (game.you.trades.length > game.bot.trades.length * 2 + 4) {
    lessons.push("You made " + game.you.trades.length + " trades and the bot made " + game.bot.trades.length + ". Trading often usually means reacting to noise; the bot waits for a clear signal.");
  }

  // Held through a fall bigger than the bot's stop-loss.
  let worstDrop = 0;
  let worstDate = "";
  let held = 0;
  let avg = 0;
  for (const t of game.turns) {
    if (t.you.side === "BUY") { avg = (avg * held + t.you.qty * t.price) / (held + t.you.qty); held += t.you.qty; }
    if (t.you.side === "SELL") { held -= t.you.qty; if (held === 0) avg = 0; }
    if (held > 0) {
      const drop = ((t.price - avg) / avg) * 100;
      if (drop < worstDrop) { worstDrop = drop; worstDate = t.date; }
    }
  }
  if (worstDrop <= -game.settings.stopLossPct) {
    lessons.push("On " + worstDate + " your shares were " + Math.abs(worstDrop).toFixed(1) + "% below what you paid. The bot sells at a " + game.settings.stopLossPct + "% loss (its stop-loss) to keep small losses small.");
  }
  if (botStops.length > 0) {
    lessons.push("The bot's stop-loss fired " + botStops.length + " time" + (botStops.length > 1 ? "s" : "") + ". A stop-loss feels bad when it happens, but it stops one bad trade from wiping out many good ones.");
  }

  // Bought right after a big rise (chasing).
  for (const b of yourBuys) {
    const i = game.points.findIndex((p) => p.date === b.date);
    if (i >= 10) {
      const rise = ((b.price - game.points[i - 10].close) / game.points[i - 10].close) * 100;
      if (rise >= 8) {
        lessons.push("On " + b.date + " you bought after the price had already risen " + rise.toFixed(1) + "% in 10 days. Buying after a big jump means you pay more and have more room to fall.");
        break;
      }
    }
  }

  const losingSells = yourSells.filter((t) => t.profit < 0);
  const winningSells = yourSells.filter((t) => t.profit > 0);
  if (losingSells.length > 0 && winningSells.length > 0) {
    const avgLoss = losingSells.reduce((s, t) => s + t.profit, 0) / losingSells.length;
    const avgWin = winningSells.reduce((s, t) => s + t.profit, 0) / winningSells.length;
    if (Math.abs(avgLoss) > avgWin) {
      lessons.push("Your average losing sale ($" + Math.abs(avgLoss).toFixed(2) + ") was bigger than your average winning sale ($" + avgWin.toFixed(2) + "). Good traders cut losses early and let winners run.");
    }
  }

  if (youPct > botPct) {
    lessons.push("You beat the bot this round. Check whether that came from a plan you can repeat, or from luck on one trade.");
  } else if (botPct > youPct) {
    lessons.push("The bot finished ahead. Read its reasons in the turn log: it only acts on a signal and always applies its risk limits.");
  }
  if (holdPct > Math.max(youPct, botPct)) {
    lessons.push("Simply buying on day one and holding would have returned " + holdPct.toFixed(2) + "%, more than both of you. In a steady rise, fewer trades often win.");
  }

  return {
    youPct,
    botPct,
    holdPct,
    winner: Math.abs(youPct - botPct) < 0.005 ? "tie" : youPct > botPct ? "you" : "bot",
    yourTrades: game.you.trades.length,
    botTrades: game.bot.trades.length,
    lessons,
  };
}

// A short note from the coach after each turn, when you and the bot did different things.
export function turnNote(turn) {
  if (!turn) return "";
  if (turn.you.note) return turn.you.note;
  if (turn.you.side === turn.bot.side) {
    return turn.you.side === "HOLD" ? "You both held." : "You and the bot both chose to " + turn.you.side.toLowerCase() + ".";
  }
  const yours = turn.you.side === "HOLD" ? "held" : turn.you.side === "BUY" ? "bought" : "sold";
  const bots = turn.bot.side === "HOLD" ? "held" : turn.bot.side === "BUY" ? "bought" : "sold";
  return "You " + yours + ", the bot " + bots + ". Bot's reason: " + turn.bot.reason;
}

/**
 * File: src/store/botSlice.js
 * Redux state for the trading bot: its own $10,000 wallet, holdings, settings, strategy list and decision log. botTick checks one watchlist stock and trades if the rules say so.
 * Used by: components/auth/SignupForm.jsx, components/bot/BacktestPanel.jsx, components/bot/BotRunner.jsx, components/bot/BotSummary.jsx, components/bot/StrategySettings.jsx, hooks/useBotWallet.js, store/store.js
 */
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { fetchDailyHistory } from "../api/historyApi.js";
import { decide, riskExit, sharesToBuy } from "../utils/strategies.js";

// The bot trades its own practice wallet, never the user's portfolio.
export const BOT_START_CASH = 10000;

// Seconds between two checks while the bot is running. Each check looks at one stock.
export const BOT_CHECK_SECONDS = 20;

export const strategies = [
  { id: "sma", name: "Moving average cross", short: "Buys when the 10-day average climbs above the 30-day average, sells when it drops below." },
  { id: "rsi", name: "RSI bounce", short: "Buys when RSI is under 30 (oversold), sells when it is over 70 (overbought)." },
  { id: "momentum", name: "Momentum", short: "Buys after the price rises 5% in 10 days, sells after it falls 5%." },
];

const startSettings = {
  strategy: "sma",
  maxPositionPct: 20,
  stopLossPct: 5,
  takeProfitPct: 10,
  maxPositions: 3,
};

function startState() {
  return {
    cash: BOT_START_CASH,
    holdings: {},
    running: false,
    checking: false,
    nextIndex: 0,
    settings: startSettings,
    log: [],
  };
}

// Best known price for a stock the bot holds: live quote, else the last price the bot saw.
export function botPrice(holding, quote) {
  if (quote) {
    return quote.price;
  }
  return holding.last || holding.avg;
}

// One check: the next stock on the watchlist, decided with the chosen strategy and the risk limits.
export const botTick = createAsyncThunk("bot/tick", async function (arg, { getState, dispatch }) {
  const state = getState();
  const symbols = state.watchlist.symbols;
  if (symbols.length === 0) {
    return { symbol: "", action: "HOLD", reason: "Your watchlist is empty. Add stocks for the bot to check." };
  }
  const bot = state.bot;
  const symbol = symbols[(bot.nextIndex || 0) % symbols.length];
  const settings = bot.settings;

  const history = await fetchDailyHistory(symbol);
  const closes = history.points.map((p) => p.close);
  const last = closes.length - 1;
  const day = history.points[last].date;
  const quote = getState().market.quotes[symbol];
  const price = quote ? quote.price : closes[last];
  const holding = bot.holdings[symbol];

  let decision = null;
  if (holding) {
    decision = riskExit(price, holding.avg, settings);
  }
  if (!decision) {
    decision = decide(settings.strategy, closes, last);
  }

  let action = decision.action;
  let reason = decision.reason;
  let qty = 0;

  if (action === "BUY") {
    let totalValue = bot.cash;
    for (const s of Object.keys(bot.holdings)) {
      totalValue = totalValue + bot.holdings[s].qty * botPrice(bot.holdings[s], state.market.quotes[s]);
    }
    qty = sharesToBuy(bot.cash, totalValue, price, settings);
    if (holding) {
      action = "HOLD";
      reason = "Buy signal, but the bot already owns " + holding.qty + " " + symbol + ". " + reason;
    } else if (Object.keys(bot.holdings).length >= settings.maxPositions) {
      action = "HOLD";
      reason = "Buy signal, but the bot already holds " + settings.maxPositions + " stocks (your limit). " + reason;
    } else if (qty === 0) {
      action = "HOLD";
      reason = "Buy signal, but " + settings.maxPositionPct + "% of the wallet is not enough for one share. " + reason;
    } else {
      dispatch(botBuy({ symbol: symbol, qty: qty, price: price }));
    }
  } else if (action === "SELL") {
    if (holding) {
      qty = holding.qty;
      dispatch(botSell({ symbol: symbol, qty: qty, price: price }));
    } else {
      action = "HOLD";
      reason = "Sell signal, but the bot owns no " + symbol + ". " + reason;
    }
  } else if (holding) {
    dispatch(seeBotPrice({ symbol: symbol, price: price }));
  }

  return { symbol: symbol, action: action, reason: reason, qty: qty, price: price, day: day, isSample: history.isSample };
});

const botSlice = createSlice({
  name: "bot",
  initialState: startState(),
  reducers: {
    botBuy(state, action) {
      const { symbol, qty, price } = action.payload;
      const cost = qty * price;
      if (qty <= 0 || cost > state.cash) {
        return;
      }
      const old = state.holdings[symbol];
      if (old) {
        const totalQty = old.qty + qty;
        old.avg = (old.avg * old.qty + cost) / totalQty;
        old.qty = totalQty;
        old.last = price;
      } else {
        state.holdings[symbol] = { qty: qty, avg: price, last: price };
      }
      state.cash = state.cash - cost;
    },

    botSell(state, action) {
      const { symbol, qty, price } = action.payload;
      const old = state.holdings[symbol];
      if (!old || old.qty < qty) {
        return;
      }
      old.qty = old.qty - qty;
      if (old.qty === 0) {
        delete state.holdings[symbol];
      }
      state.cash = state.cash + qty * price;
    },

    // Remembers the latest price of a held stock, so its value is up to date.
    seeBotPrice(state, action) {
      const holding = state.holdings[action.payload.symbol];
      if (holding) {
        holding.last = action.payload.price;
      }
    },

    setRunning(state, action) {
      state.running = action.payload;
    },

    // payload: any part of settings, e.g. { stopLossPct: 4 }
    updateSettings(state, action) {
      state.settings = { ...state.settings, ...action.payload };
    },

    resetBot() {
      return startState();
    },
  },
  extraReducers(builder) {
    builder
      .addCase(botTick.pending, function (state) {
        state.checking = true;
      })
      .addCase(botTick.fulfilled, function (state, action) {
        state.checking = false;
        state.nextIndex = (state.nextIndex || 0) + 1;
        const entry = action.payload;
        // Daily prices change once a day, so the same "hold" would repeat every check. Log it once.
        const repeat = state.log.find(
          (old) => old.symbol === entry.symbol && old.day === entry.day && old.reason === entry.reason
        );
        if (entry.action === "HOLD" && repeat) {
          return;
        }
        state.log.unshift({ ...entry, time: new Date().toISOString() });
        if (state.log.length > 100) {
          state.log.pop();
        }
      })
      .addCase(botTick.rejected, function (state) {
        state.checking = false;
        state.nextIndex = (state.nextIndex || 0) + 1;
      });
  },
});

export const { botBuy, botSell, seeBotPrice, setRunning, updateSettings, resetBot } = botSlice.actions;
export default botSlice.reducer;

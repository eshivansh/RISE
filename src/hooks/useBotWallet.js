/**
 * File: src/hooks/useBotWallet.js
 * Hook that returns the bot's cash, holdings, total value and profit, valued at the best price known.
 * Used by: components/bot/BotHoldings.jsx, components/bot/BotSummary.jsx
 */
import { useSelector } from "react-redux";
import { BOT_START_CASH, botPrice } from "../store/botSlice.js";

export default function useBotWallet() {
  const { cash, holdings } = useSelector((state) => state.bot);
  const quotes = useSelector((state) => state.market.quotes);

  const rows = Object.keys(holdings).map(function (symbol) {
    const holding = holdings[symbol];
    const price = botPrice(holding, quotes[symbol]);
    return {
      symbol: symbol,
      qty: holding.qty,
      avg: holding.avg,
      price: price,
      value: holding.qty * price,
      profit: (price - holding.avg) * holding.qty,
    };
  });

  let invested = 0;
  for (const row of rows) {
    invested = invested + row.value;
  }
  const total = cash + invested;
  const profit = total - BOT_START_CASH;

  return { cash, rows, total, profit, returnPct: (profit / BOT_START_CASH) * 100 };
}

/**
 * File: src/utils/format.js
 * Money and percent formatting.
 * Used by: components/bot/BacktestPanel.jsx, components/bot/BotHoldings.jsx, components/bot/BotLog.jsx, components/bot/BotSummary.jsx, components/bot/EquityChart.jsx, components/dashboard/Portfolio.jsx, components/dashboard/StockTable.jsx, components/dashboard/TradeCard.jsx, components/dashboard/Watchlist.jsx, components/ui/PriceChange.jsx, components/welcome/MarketMovers.jsx, components/welcome/MyWatchlist.jsx, components/welcome/WelcomeStats.jsx, data/coachTips.js
 */
export function money(amount) {
  const text = Math.abs(amount).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  if (amount < 0) {
    return "-$" + text;
  }
  return "$" + text;
}

export function percent(value) {
  if (value >= 0) {
    return "+" + value.toFixed(2) + "%";
  }
  return value.toFixed(2) + "%";
}

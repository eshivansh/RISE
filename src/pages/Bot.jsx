/**
 * File: src/pages/Bot.jsx
 * Trading bot page: pick a strategy, backtest it on real daily prices, and let it trade its own $10,000 practice wallet.
 * Used by: App.jsx
 */
import AppHeader from "../components/layout/AppHeader.jsx";
import BotSummary from "../components/bot/BotSummary.jsx";
import StrategySettings from "../components/bot/StrategySettings.jsx";
import BacktestPanel from "../components/bot/BacktestPanel.jsx";
import BotHoldings from "../components/bot/BotHoldings.jsx";
import BotLog from "../components/bot/BotLog.jsx";
import "../styles/bot.css";

export default function Bot() {
  return (
    <div className="appshell-page dash-page bot-page">
      <AppHeader title="Trading bot" />
      <main className="appshell-main bot-main">
        <BotSummary />
        <div className="bot-grid">
          <StrategySettings />
          <BacktestPanel />
        </div>
        <div className="bot-grid is-even">
          <BotHoldings />
          <BotLog />
        </div>
      </main>
    </div>
  );
}

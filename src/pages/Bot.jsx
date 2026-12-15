/**
 * File: src/pages/Bot.jsx
 * Trading bot page: pick a strategy, backtest it on real daily prices, and let it trade its own $10,000 practice wallet.
 * Used by: App.jsx
 */
import Orb from "../components/ui/Orb.jsx";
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
        <header className="bot-hero">
          <Orb kind="bot" size="64px" live />
          <div>
            <h2>Your trading bot</h2>
            <p>It trades its own $10,000 of practice money with simple rules you choose.</p>
          </div>
        </header>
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

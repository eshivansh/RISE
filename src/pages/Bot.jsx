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
      <AppHeader title="Nova" />
      <main className="appshell-main bot-main">
        <header className="bot-hero">
          <Orb kind="bot" size="64px" />
          <div>
            <h2>Nova, your AI companion</h2>
            <p>Nova practises with its own $10,000 and tells you why it buys or sells, so you can learn from it.</p>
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

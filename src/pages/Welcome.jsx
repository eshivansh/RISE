/**
 * File: src/pages/Welcome.jsx
 * Home screen after login: greeting, a scoreboard of you vs the bot vs your learning progress,
 * today's missions, market movers and your watchlist.
 * Used by: App.jsx
 */
import "../styles/welcomepage.css";
import AppHeader from "../components/layout/AppHeader.jsx";
import WelcomeHero from "../components/welcome/WelcomeHero.jsx";
import Scoreboard from "../components/welcome/Scoreboard.jsx";
import TodayMissions from "../components/welcome/TodayMissions.jsx";
import MarketMovers from "../components/welcome/MarketMovers.jsx";
import MyWatchlist from "../components/welcome/MyWatchlist.jsx";
import TradingTips from "../components/welcome/TradingTips.jsx";

export default function Welcome() {
  return (
    <div className="appshell-page wl-page">
      <AppHeader title="Home" />
      <main className="appshell-main wl-main">
        <WelcomeHero />
        <Scoreboard />
        <div className="wl-grid">
          <MarketMovers />
          <div className="wl-side">
            <TodayMissions />
            <MyWatchlist />
          </div>
        </div>
        <TradingTips />
      </main>
    </div>
  );
}

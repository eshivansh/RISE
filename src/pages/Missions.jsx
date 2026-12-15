import AppHeader from "../components/layout/AppHeader.jsx";

export default function Missions() {
  return (
    <div className="appshell-page">
      <AppHeader title="Missions" />
      <main className="appshell-main">
        <section className="appshell-todo">
          <h2>Missions are being built</h2>
          <p>
            Soon this page shows your day streak, your XP level, and today's missions: trade once, ask
            the coach, and run a bot backtest.
          </p>
        </section>
      </main>
    </div>
  );
}

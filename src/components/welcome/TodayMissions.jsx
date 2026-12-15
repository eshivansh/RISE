/**
 * File: src/components/welcome/TodayMissions.jsx
 * Today's missions as a short checklist, each linking to the page where it is done.
 * Used by: pages/Welcome.jsx
 */
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { missions } from "../../store/progressSlice.js";

const where = { visit: "/welcome", trade: "/dashboard", coach: "/dashboard", backtest: "/bot", arena: "/arena" };

export default function TodayMissions() {
  const done = useSelector((state) => state.progress.today.done);
  const count = missions.filter((m) => done.includes(m.id)).length;

  return (
    <section className="wl-panel">
      <header className="wl-panel-head">
        <h3>Today's missions</h3>
        <span className="wl-count">{count} of {missions.length}</span>
      </header>
      <ul className="wl-missions">
        {missions.map((m) => {
          const isDone = done.includes(m.id);
          return (
            <li key={m.id}>
              <Link to={where[m.id]} className={isDone ? "wl-mission is-done" : "wl-mission"}>
                <i className={isDone ? "bi bi-check-circle-fill" : "bi bi-circle"} aria-hidden="true"></i>
                <span>{m.title}</span>
                <span className="wl-xp">+{m.xp} XP</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { startArena } from "../../store/arenaSlice.js";
import { strategies } from "../../store/botSlice.js";
import { ARENA_CASH } from "../../utils/arena.js";
import { money } from "../../utils/format.js";
import Orb from "../ui/Orb.jsx";

const STEPS = [
  { title: "Same start", text: "You and Nova each get " + money(ARENA_CASH) + " and the same stock." },
  { title: "One day at a time", text: "Each turn shows one past trading day. Buy, sell or hold, then Nova moves." },
  { title: "Coach review", text: "At the end the coach compares both of you and shows what to copy from Nova." },
];

export default function ArenaStart() {
  const dispatch = useDispatch();
  const watchlist = useSelector((state) => state.watchlist.symbols);
  const { loading, error, rounds } = useSelector((state) => state.arena);
  const choices = watchlist.length > 0 ? watchlist : ["AAPL"];
  const [symbol, setSymbol] = useState(choices[0]);
  const [days, setDays] = useState(20);
  const [strategy, setStrategy] = useState("kronos");

  function start(e) {
    e.preventDefault();
    dispatch(startArena({ symbol, days, strategy }));
  }

  return (
    <section className="ar-start">
      <div className="ar-versus" aria-hidden="true">
        <Orb kind="you" size="120px" />
        <span className="ar-vs">vs</span>
        <Orb kind="bot" size="120px" />
      </div>

      <h1>Beat Nova</h1>
      <p className="ar-lead">Trade the same past prices as your bot, day by day. Then see where your choices and its rules differed.</p>

      <ol className="ar-steps">
        {STEPS.map((s, i) => (
          <li key={s.title} className="card">
            <span className="ar-step-num">{i + 1}</span>
            <strong>{s.title}</strong>
            <span>{s.text}</span>
          </li>
        ))}
      </ol>

      <form className="ar-form" onSubmit={start}>
        <label className="ar-field">
          <span>Stock</span>
          <select value={symbol} onChange={(e) => setSymbol(e.target.value)}>
            {choices.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
        <label className="ar-field">
          <span>Days</span>
          <select value={days} onChange={(e) => setDays(Number(e.target.value))}>
            <option value={10}>10 days (quick)</option>
            <option value={20}>20 days</option>
            <option value={40}>40 days</option>
            <option value={0}>All available</option>
          </select>
        </label>
        <label className="ar-field">
          <span>Nova's style</span>
          <select value={strategy} onChange={(e) => setStrategy(e.target.value)}>
            {strategies.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </label>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? "Loading prices…" : "Start round"}
        </button>
      </form>
      <p className="ar-strategy">
        You replay the most recent real trading days, one day at a time. Nova only trades when its style gives a signal, so
        slow rules like "Follow the trend" often hold. Kronos, Nova's AI, trades more often.
      </p>
      {error && <p className="ar-error" role="alert">{error}</p>}
      {rounds > 0 && <p className="ar-rounds">Rounds played: {rounds}</p>}
    </section>
  );
}

/**
 * File: src/components/arena/ArenaStart.jsx
 * The Arena's first screen: rules in three steps, a stock to play on, and the bot's strategy for this round.
 * Used by: pages/Arena.jsx
 */
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { startArena } from "../../store/arenaSlice.js";
import { strategies } from "../../store/botSlice.js";
import { ARENA_CASH } from "../../utils/arena.js";
import { money } from "../../utils/format.js";
import Orb from "../ui/Orb.jsx";

const STEPS = [
  { title: "Same start", text: "You and the bot each get " + money(ARENA_CASH) + " and the same stock." },
  { title: "One day at a time", text: "Each turn shows one past trading day. Buy, sell or hold, then the bot moves." },
  { title: "Coach review", text: "At the end the coach compares both of you and shows what to copy from the bot." },
];

export default function ArenaStart() {
  const dispatch = useDispatch();
  const watchlist = useSelector((state) => state.watchlist.symbols);
  const { loading, error, rounds } = useSelector((state) => state.arena);
  const strategy = useSelector((state) => state.bot.settings.strategy);
  const choices = watchlist.length > 0 ? watchlist : ["AAPL"];
  const [symbol, setSymbol] = useState(choices[0]);
  const botStrategy = strategies.find((s) => s.id === strategy);

  function start(e) {
    e.preventDefault();
    dispatch(startArena(symbol));
  }

  return (
    <section className="ar-start">
      <div className="ar-versus" aria-hidden="true">
        <Orb kind="you" size="120px" live />
        <span className="ar-vs">vs</span>
        <Orb kind="bot" size="120px" live />
      </div>

      <h1>Beat the bot</h1>
      <p className="ar-lead">Trade the same past prices as your bot, day by day. Then see where your choices and its rules differed.</p>

      <ol className="ar-steps">
        {STEPS.map((s, i) => (
          <li key={s.title}>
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
        <p className="ar-strategy">
          The bot plays its <strong>{botStrategy ? botStrategy.name : strategy}</strong> strategy. Change it on the Bot page.
        </p>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? "Loading prices…" : "Start round"}
        </button>
      </form>
      {error && <p className="ar-error" role="alert">{error}</p>}
      {rounds > 0 && <p className="ar-rounds">Rounds played: {rounds}</p>}
    </section>
  );
}

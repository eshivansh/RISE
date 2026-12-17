import { useState } from "react";
import { useDispatch } from "react-redux";
import { turn, skip, quitArena } from "../../store/arenaSlice.js";
import { playerValue, turnNote, WARMUP_DAYS, ARENA_CASH } from "../../utils/arena.js";
import { money } from "../../utils/format.js";
import PlayerCard from "../ui/PlayerCard.jsx";
import ProgressBar from "../ui/ProgressBar.jsx";
import ArenaPriceChart from "./ArenaPriceChart.jsx";

function Player({ kind, name, p, price }) {
  const value = playerValue(p, price);
  return (
    <PlayerCard kind={kind} name={name} value={value} change={((value - ARENA_CASH) / ARENA_CASH) * 100} meta={p.qty + " shares · " + money(p.cash) + " cash"} />
  );
}

export default function ArenaGame({ game }) {
  const dispatch = useDispatch();
  const [qty, setQty] = useState(1);
  const point = game.points[game.day];
  const price = point.close;
  const last = game.turns[game.turns.length - 1];
  const played = game.day - WARMUP_DAYS;
  const totalTurns = game.points.length - WARMUP_DAYS;
  const maxBuy = Math.floor(game.you.cash / price);

  function play(side) {
    dispatch(turn({ side, qty }));
  }

  return (
    <div className="ar-game">
      <div className="ar-top">
        <div>
          <span className="ar-eyebrow">
            {game.symbol} · Day {played + 1} of {totalTurns} · {game.isSample ? "sample prices" : "real prices"} from{" "}
            {game.points[WARMUP_DAYS].date} to {game.points[game.points.length - 1].date}
          </span>
          <h1 className="ar-price">{money(price)}</h1>
          <span className="ar-date">{point.date}</span>
        </div>
        <ProgressBar value={played} max={totalTurns} label="Round progress" />
      </div>

      <div className="ar-players">
        <Player kind="you" name="You" p={game.you} price={price} />
        <Player kind="bot" name="Nova" p={game.bot} price={price} />
      </div>

      <ArenaPriceChart game={game} />

      <div className="ar-order">
        <label className="ar-field">
          <span>Shares</span>
          <input type="number" min="1" inputMode="numeric" value={qty} onChange={(e) => setQty(Math.max(1, Math.floor(Number(e.target.value)) || 1))} />
        </label>
        <span className="ar-order-hint">Up to {maxBuy} to buy · {game.you.qty} to sell</span>
        <div className="ar-actions">
          <button type="button" className="btn ar-buy" onClick={() => play("BUY")}>Buy</button>
          <button type="button" className="btn ar-sell" onClick={() => play("SELL")}>Sell</button>
          <button type="button" className="btn btn-secondary" onClick={() => play("HOLD")}>Hold</button>
          <button type="button" className="btn btn-secondary" onClick={() => dispatch(skip(5))}>Hold 5 days</button>
        </div>
      </div>

      {last && (
        <p className="card ar-note" role="status">
          <strong>{last.date}:</strong> {turnNote(last)}
        </p>
      )}

      <details className="card ar-log">
        <summary>Turn log ({game.turns.length})</summary>
        <ol>
          {[...game.turns].reverse().map((t) => (
            <li key={t.day}>
              <span className="ar-log-date">{t.date}</span>
              <span>You: {t.you.side === "HOLD" ? "hold" : t.you.side.toLowerCase() + " " + t.you.qty}</span>
              <span>Bot: {t.bot.side === "HOLD" ? "hold" : t.bot.side.toLowerCase() + " " + t.bot.qty}</span>
              <span className="ar-log-reason">{t.bot.reason}</span>
            </li>
          ))}
        </ol>
      </details>

      <button type="button" className="btn-link ar-quit" onClick={() => dispatch(quitArena())}>Quit this round</button>
    </div>
  );
}

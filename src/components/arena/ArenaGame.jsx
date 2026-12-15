/**
 * File: src/components/arena/ArenaGame.jsx
 * One round in progress: today's price and chart, both players' money, your order for today,
 * what happened last turn, and the turn log.
 * Used by: pages/Arena.jsx
 */
import { useState } from "react";
import { useDispatch } from "react-redux";
import { turn, skip, quitArena } from "../../store/arenaSlice.js";
import { playerValue, turnNote, WARMUP_DAYS, ARENA_CASH } from "../../utils/arena.js";
import { money } from "../../utils/format.js";
import Orb from "../ui/Orb.jsx";
import ArenaPriceChart from "./ArenaPriceChart.jsx";

function PlayerCard({ kind, name, p, price }) {
  const value = playerValue(p, price);
  const pct = ((value - ARENA_CASH) / ARENA_CASH) * 100;
  return (
    <div className={"ar-player is-" + kind}>
      <Orb kind={kind} size="36px" />
      <div>
        <span className="ar-player-name">{name}</span>
        <strong>{money(value)}</strong>
        <span className={pct < 0 ? "pl-down" : "pl-up"}>{(pct >= 0 ? "+" : "") + pct.toFixed(2)}%</span>
      </div>
      <span className="ar-player-hold">{p.qty} shares · {money(p.cash)} cash</span>
    </div>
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
          <span className="ar-eyebrow">{game.symbol} · Day {played + 1} of {totalTurns}{game.isSample ? " · sample prices" : ""}</span>
          <h1 className="ar-price">{money(price)}</h1>
          <span className="ar-date">{point.date}</span>
        </div>
        <div className="ar-progress" role="progressbar" aria-label="Round progress" aria-valuemin={0} aria-valuemax={totalTurns} aria-valuenow={played}>
          <span style={{ width: (played / totalTurns) * 100 + "%" }}></span>
        </div>
      </div>

      <div className="ar-players">
        <PlayerCard kind="you" name="You" p={game.you} price={price} />
        <PlayerCard kind="bot" name="Nova" p={game.bot} price={price} />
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
        <p className="ar-note" role="status">
          <strong>{last.date}:</strong> {turnNote(last)}
        </p>
      )}

      <details className="ar-log">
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

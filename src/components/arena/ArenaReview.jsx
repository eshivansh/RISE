/**
 * File: src/components/arena/ArenaReview.jsx
 * End of a round: who won, both returns next to buy-and-hold, and the coach's lessons from this round.
 * "Ask the coach" sends the round summary to the AI coach for a longer review.
 * Used by: pages/Arena.jsx
 */
import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { quitArena, startArena } from "../../store/arenaSlice.js";
import { completeMission } from "../../store/progressSlice.js";
import { askCoachAbout } from "../../store/coachSlice.js";
import { reviewArena } from "../../utils/arena.js";
import Orb from "../ui/Orb.jsx";

function pctText(v) {
  return (v >= 0 ? "+" : "") + v.toFixed(2) + "%";
}

export default function ArenaReview({ game }) {
  const dispatch = useDispatch();
  const loading = useSelector((state) => state.arena.loading);
  const review = useMemo(() => reviewArena(game), [game]);
  const coach = useSelector((state) => state.coach);
  const [askedAt, setAskedAt] = useState(-1);
  // The coach's reply is the first assistant message after the question was sent.
  const reply = askedAt >= 0 ? coach.messages.slice(askedAt).find((m) => m.role === "assistant") : null;

  useEffect(() => {
    dispatch(completeMission("arena"));
  }, [dispatch]);

  function askCoach() {
    const question =
      "I just played a practice round against a trading bot on " + game.symbol + ". " +
      "My return was " + pctText(review.youPct) + " with " + review.yourTrades + " trades. " +
      "The bot returned " + pctText(review.botPct) + " with " + review.botTrades + " trades. " +
      "Buy and hold returned " + pctText(review.holdPct) + ". What is the one habit I should copy from the bot?";
    setAskedAt(coach.messages.length);
    dispatch(askCoachAbout({ question, symbol: game.symbol }));
  }

  const headline = review.winner === "you" ? "You beat the bot" : review.winner === "bot" ? "The bot won this round" : "It's a tie";

  return (
    <section className="ar-review">
      <div className="ar-review-head">
        <Orb kind={review.winner === "bot" ? "bot" : review.winner === "you" ? "you" : "coach"} size="88px" live />
        <div>
          <span className="ar-eyebrow">{game.symbol} · round over</span>
          <h1>{headline}</h1>
        </div>
      </div>

      <div className="ar-score">
        <div className="ar-score-cell is-you"><span>You</span><strong>{pctText(review.youPct)}</strong><small>{review.yourTrades} trades</small></div>
        <div className="ar-score-cell is-bot"><span>Bot</span><strong>{pctText(review.botPct)}</strong><small>{review.botTrades} trades</small></div>
        <div className="ar-score-cell"><span>Buy and hold</span><strong>{pctText(review.holdPct)}</strong><small>1 trade</small></div>
      </div>

      <div className="ar-lessons">
        <div className="ar-lessons-head">
          <Orb kind="coach" size="32px" />
          <h2>What the coach saw</h2>
        </div>
        <ul>
          {review.lessons.map((l) => <li key={l}>{l}</li>)}
        </ul>
        {reply && <p className="ar-coach-reply">{reply.text}</p>}
        {askedAt >= 0 && !reply && <p className="ar-coach-reply is-waiting" role="status">The coach is thinking…</p>}
        {askedAt < 0 && (
          <button type="button" className="btn btn-secondary" disabled={coach.loading} onClick={askCoach}>Ask the AI coach for more</button>
        )}
      </div>

      <div className="ar-actions">
        <button type="button" className="btn btn-primary" disabled={loading} onClick={() => dispatch(startArena(game.symbol))}>Play again</button>
        <button type="button" className="btn btn-secondary" onClick={() => dispatch(quitArena())}>Pick another stock</button>
      </div>
    </section>
  );
}

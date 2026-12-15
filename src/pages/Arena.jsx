/**
 * File: src/pages/Arena.jsx
 * Route /arena. You against the bot on the same past prices: start screen, round in progress, then the coach's review.
 * Used by: App.jsx
 */
import { useSelector } from "react-redux";
import AppHeader from "../components/layout/AppHeader.jsx";
import ArenaStart from "../components/arena/ArenaStart.jsx";
import ArenaGame from "../components/arena/ArenaGame.jsx";
import ArenaReview from "../components/arena/ArenaReview.jsx";
import "../styles/arena.css";

export default function Arena() {
  const game = useSelector((state) => state.arena.game);

  let body = <ArenaStart />;
  if (game && game.finished) body = <ArenaReview game={game} />;
  else if (game) body = <ArenaGame game={game} />;

  return (
    <div className="app-shell">
      <AppHeader title="Arena" />
      <main className="ar-page">{body}</main>
    </div>
  );
}

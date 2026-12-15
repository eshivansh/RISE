import { useSelector } from "react-redux";
import usePortfolio from "../../hooks/usePortfolio.js";
import useBotWallet from "../../hooks/useBotWallet.js";
import { START_CASH } from "../../store/portfolioSlice.js";
import { XP_PER_LEVEL } from "../../store/progressSlice.js";
import { money } from "../../utils/format.js";
import PlayerCard from "../ui/PlayerCard.jsx";
import ProgressBar from "../ui/ProgressBar.jsx";

function verdict(gap) {
  if (Math.abs(gap) < 0.01) return "You and Nova are level.";
  return gap > 0 ? "You are ahead of Nova by " + gap.toFixed(2) + " points." : "Nova is ahead of you by " + (-gap).toFixed(2) + " points.";
}

export default function Scoreboard() {
  const you = usePortfolio();
  const bot = useBotWallet();
  const running = useSelector((state) => state.bot.running);
  const { xp, streak } = useSelector((state) => state.progress);

  const youPct = (you.profit / START_CASH) * 100;
  const levelXp = xp % XP_PER_LEVEL;

  return (
    <section className="wl-score" aria-label="Scoreboard">
      <p className="wl-verdict">{verdict(youPct - bot.returnPct)}</p>
      <div className="wl-score-grid">
        <PlayerCard kind="you" name="You" to="/dashboard" value={you.equity} change={youPct} meta={you.positions + " open positions · " + money(you.cash) + " cash"} />
        <PlayerCard kind="bot" name="Nova" to="/bot" badge={running ? "Running" : "Stopped"} value={bot.total} change={bot.returnPct} meta={bot.rows.length + " holdings · " + money(bot.cash) + " cash"} />
        <PlayerCard kind="coach" name="Learning" to="/missions" value={"Level " + (Math.floor(xp / XP_PER_LEVEL) + 1)} meta={levelXp + " / " + XP_PER_LEVEL + " XP · " + streak + " day streak"}>
          <ProgressBar value={levelXp} max={XP_PER_LEVEL} label="XP to next level" tone="coach" />
        </PlayerCard>
      </div>
    </section>
  );
}

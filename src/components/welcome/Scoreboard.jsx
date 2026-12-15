/**
 * File: src/components/welcome/Scoreboard.jsx
 * Three cards side by side: your account, the bot's wallet, and your learning level,
 * with a line saying who is ahead (you or the bot) by return since the start.
 * Used by: pages/Welcome.jsx
 */
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import usePortfolio from "../../hooks/usePortfolio.js";
import useBotWallet from "../../hooks/useBotWallet.js";
import { START_CASH } from "../../store/portfolioSlice.js";
import { XP_PER_LEVEL } from "../../store/progressSlice.js";
import { money, percent } from "../../utils/format.js";
import Orb from "../ui/Orb.jsx";

export default function Scoreboard() {
  const you = usePortfolio();
  const bot = useBotWallet();
  const running = useSelector((state) => state.bot.running);
  const { xp, streak } = useSelector((state) => state.progress);

  const youPct = (you.profit / START_CASH) * 100;
  const gap = youPct - bot.returnPct;
  let verdict = "You and the bot are level.";
  if (Math.abs(gap) >= 0.01) {
    verdict = gap > 0 ? "You are ahead of the bot by " + gap.toFixed(2) + " points." : "The bot is ahead of you by " + (-gap).toFixed(2) + " points.";
  }

  const level = Math.floor(xp / XP_PER_LEVEL) + 1;
  const levelXp = xp % XP_PER_LEVEL;

  return (
    <section className="wl-score" aria-label="Scoreboard">
      <p className="wl-verdict">{verdict}</p>
      <div className="wl-score-grid">
        <Link to="/dashboard" className="wl-card">
          <div className="wl-card-head"><Orb kind="you" size="36px" /><span>You</span></div>
          <p className="wl-big">{money(you.equity)}</p>
          <p className={youPct < 0 ? "dn" : "up"}>{percent(youPct)} since start</p>
          <p className="wl-meta">{you.positions} open positions · {money(you.cash)} cash</p>
        </Link>
        <Link to="/bot" className="wl-card">
          <div className="wl-card-head">
            <Orb kind="bot" size="36px" />
            <span>Bot</span>
            <span className={running ? "wl-pill is-on" : "wl-pill"}>{running ? "Running" : "Stopped"}</span>
          </div>
          <p className="wl-big">{money(bot.total)}</p>
          <p className={bot.returnPct < 0 ? "dn" : "up"}>{percent(bot.returnPct)} since start</p>
          <p className="wl-meta">{bot.rows.length} holdings · {money(bot.cash)} cash</p>
        </Link>
        <Link to="/missions" className="wl-card">
          <div className="wl-card-head"><Orb kind="coach" size="36px" /><span>Learning</span></div>
          <p className="wl-big">Level {level}</p>
          <div className="wl-bar" role="progressbar" aria-valuemin={0} aria-valuemax={XP_PER_LEVEL} aria-valuenow={levelXp} aria-label="XP to next level">
            <span style={{ width: (levelXp / XP_PER_LEVEL) * 100 + "%" }}></span>
          </div>
          <p className="wl-meta">{levelXp} / {XP_PER_LEVEL} XP · {streak} day streak</p>
        </Link>
      </div>
    </section>
  );
}

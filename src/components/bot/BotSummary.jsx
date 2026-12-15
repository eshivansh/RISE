/**
 * File: src/components/bot/BotSummary.jsx
 * Top of Nova page: start or stop Nova, and Nova wallet next to the user's own account.
 * Used by: pages/Bot.jsx
 */
import { useDispatch, useSelector } from "react-redux";
import { setRunning, resetBot, BOT_CHECK_SECONDS, strategies } from "../../store/botSlice.js";
import { START_CASH } from "../../store/portfolioSlice.js";
import useBotWallet from "../../hooks/useBotWallet.js";
import usePortfolio from "../../hooks/usePortfolio.js";
import { money, percent } from "../../utils/format.js";

export default function BotSummary() {
  const dispatch = useDispatch();
  const running = useSelector((state) => state.bot.running);
  const checking = useSelector((state) => state.bot.checking);
  const strategyId = useSelector((state) => state.bot.settings.strategy);
  const watchCount = useSelector((state) => state.watchlist.symbols.length);
  const wallet = useBotWallet();
  const you = usePortfolio();
  const yourReturn = (you.profit / START_CASH) * 100;
  const strategy = strategies.find((s) => s.id === strategyId);

  function handleReset() {
    if (window.confirm("Reset Nova? Its wallet goes back to $10,000 and the log is cleared.")) {
      dispatch(resetBot());
    }
  }

  let status = "Stopped. Test a strategy below, then start Nova.";
  if (running) {
    status = "Running " + strategy.name + ". Checks one of your " + watchCount + " watchlist stocks every " + BOT_CHECK_SECONDS + " seconds.";
  }

  return (
    <section className="bot-panel bot-summary" aria-label="Nova status">
      <div className="bot-status">
        <span className={running ? "bot-light is-on" : "bot-light"} aria-hidden="true"></span>
        <p>
          <strong>{running ? "Nova on" : "Nova off"}</strong> {status}
          {checking && <span className="bot-checking"> Checking now…</span>}
        </p>
        <div className="bot-controls">
          <button
            type="button"
            className={running ? "bot-btn is-stop" : "bot-btn"}
            onClick={() => dispatch(setRunning(!running))}
          >
            <i className={running ? "bi bi-pause-fill" : "bi bi-play-fill"} aria-hidden="true"></i>
            {running ? "Stop bot" : "Start bot"}
          </button>
          <button type="button" className="btn-quiet" onClick={handleReset}>Reset</button>
        </div>
      </div>

      <dl className="bot-figures">
        <div>
          <dt>Nova's wallet</dt>
          <dd>{money(wallet.total)}</dd>
        </div>
        <div>
          <dt>Nova's profit</dt>
          <dd className={wallet.profit < 0 ? "pl-down" : "pl-up"}>
            {money(wallet.profit)} <small>{percent(wallet.returnPct)}</small>
          </dd>
        </div>
        <div>
          <dt>Nova's cash</dt>
          <dd>{money(wallet.cash)}</dd>
        </div>
        <div>
          <dt>Your account</dt>
          <dd className={yourReturn < 0 ? "pl-down" : "pl-up"}>{percent(yourReturn)}</dd>
        </div>
      </dl>
      <p className="bot-note">Practice money only. Nova has its own {money(10000)} and never trades your portfolio.</p>
    </section>
  );
}

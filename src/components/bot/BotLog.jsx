/**
 * File: src/components/bot/BotLog.jsx
 * Every decision the bot made, newest first, with the reason in plain English.
 * Used by: pages/Bot.jsx
 */
import { useSelector } from "react-redux";
import { money } from "../../utils/format.js";

function timeText(iso) {
  return new Date(iso).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
}

export default function BotLog() {
  const log = useSelector((state) => state.bot.log);

  return (
    <section className="bot-panel" aria-labelledby="bot-log-title">
      <h2 id="bot-log-title">Decision log</h2>
      {log.length === 0 && <p className="bot-empty">Start the bot and its decisions appear here, each with the reason.</p>}
      <ol className="bot-log" aria-live="polite">
        {log.map((entry) => (
          <li key={entry.time + entry.symbol}>
            <time dateTime={entry.time}>{timeText(entry.time)}</time>
            <span className={"bot-action is-" + entry.action.toLowerCase()}>{entry.action}</span>
            <span className="bot-log-text">
              {entry.symbol && <strong>{entry.symbol} </strong>}
              {entry.qty > 0 && <span>{entry.qty} at {money(entry.price)}. </span>}
              {entry.reason}
              {entry.isSample && <em> (sample prices)</em>}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

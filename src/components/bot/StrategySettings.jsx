import { useDispatch, useSelector } from "react-redux";
import { strategies, updateSettings } from "../../store/botSlice.js";

const limits = [
  { key: "maxPositionPct", label: "Money per trade", min: 5, max: 50, step: 5, unit: "%", help: "The most Nova spends on one stock." },
  { key: "stopLossPct", label: "Safety exit", min: 1, max: 20, step: 1, unit: "%", help: "Sell if a stock drops this much below what Nova paid." },
  { key: "takeProfitPct", label: "Lock in gains", min: 2, max: 40, step: 1, unit: "%", help: "Sell once a stock is up this much." },
  { key: "maxPositions", label: "Stocks held at once", min: 1, max: 6, step: 1, unit: "", help: "Spreading money over a few stocks lowers the risk of one bad pick." },
];

export default function StrategySettings() {
  const dispatch = useDispatch();
  const settings = useSelector((state) => state.bot.settings);

  return (
    <section className="bot-panel" aria-labelledby="bot-strategy-title">
      <h2 id="bot-strategy-title">1. Pick Nova's style</h2>
      <p className="bot-limit-help">Kronos is Nova's AI and the default. The other three are simple rules you can switch to and compare.</p>

      <fieldset className="bot-strategies">
        <legend className="visually-hidden">How Nova picks trades</legend>
        {strategies.map((s) => (
          <label key={s.id} className={settings.strategy === s.id ? "bot-strategy is-picked" : "bot-strategy"}>
            <input
              type="radio"
              name="strategy"
              value={s.id}
              checked={settings.strategy === s.id}
              onChange={() => dispatch(updateSettings({ strategy: s.id }))}
            />
            <span>
              <strong>{s.name}</strong>
              <span>{s.short}</span>
            </span>
          </label>
        ))}
      </fieldset>

      <details className="bot-more">
        <summary className="bot-subtitle">Safety limits (optional)</summary>
        <div className="bot-limits">
          {limits.map((limit) => (
            <label key={limit.key} className="bot-limit">
              <span className="bot-limit-head">
                <span>{limit.label}</span>
                <output>{settings[limit.key]}{limit.unit}</output>
              </span>
              <input
                type="range"
                min={limit.min}
                max={limit.max}
                step={limit.step}
                value={settings[limit.key]}
                onChange={(e) => dispatch(updateSettings({ [limit.key]: Number(e.target.value) }))}
              />
              <span className="bot-limit-help">{limit.help}</span>
            </label>
          ))}
        </div>
      </details>
    </section>
  );
}

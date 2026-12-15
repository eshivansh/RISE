/**
 * File: src/components/bot/StrategySettings.jsx
 * Choose the bot's strategy and its risk limits. Sliders keep every value inside a safe range.
 * Used by: pages/Bot.jsx
 */
import { useDispatch, useSelector } from "react-redux";
import { strategies, updateSettings } from "../../store/botSlice.js";

const limits = [
  { key: "maxPositionPct", label: "Money per trade", min: 5, max: 50, step: 5, unit: "%", help: "Most of the wallet one buy may use." },
  { key: "stopLossPct", label: "Stop-loss", min: 1, max: 20, step: 1, unit: "%", help: "Sell when a stock falls this much below the buy price." },
  { key: "takeProfitPct", label: "Take-profit", min: 2, max: 40, step: 1, unit: "%", help: "Sell when a stock rises this much above the buy price." },
  { key: "maxPositions", label: "Stocks held at once", min: 1, max: 6, step: 1, unit: "", help: "Spreading money over a few stocks lowers the risk of one bad pick." },
];

export default function StrategySettings() {
  const dispatch = useDispatch();
  const settings = useSelector((state) => state.bot.settings);

  return (
    <section className="bot-panel" aria-labelledby="bot-strategy-title">
      <h2 id="bot-strategy-title">Strategy</h2>

      <fieldset className="bot-strategies">
        <legend className="visually-hidden">Trading rule</legend>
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

      <h3 className="bot-subtitle">Risk limits</h3>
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
    </section>
  );
}

import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchDailyHistory } from "../../api/historyApi.js";
import { runBacktest } from "../../utils/backtest.js";
import { BOT_START_CASH } from "../../store/botSlice.js";
import { completeMission } from "../../store/progressSlice.js";
import { money, percent } from "../../utils/format.js";
import EquityChart from "./EquityChart.jsx";

export default function BacktestPanel() {
  const dispatch = useDispatch();
  const symbols = useSelector((state) => state.watchlist.symbols);
  const settings = useSelector((state) => state.bot.settings);
  const [symbol, setSymbol] = useState(symbols[0] || "AAPL");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  async function handleRun() {
    setLoading(true);
    const history = await fetchDailyHistory(symbol);
    const test = runBacktest(history.points, settings, BOT_START_CASH);
    setResult({
      ...test,
      symbol: symbol,
      settings: settings,
      isSample: history.isSample,
      note: history.error,
      from: history.points[0].date,
      to: history.points[history.points.length - 1].date,
    });
    setLoading(false);
    dispatch(completeMission("backtest"));
  }

  const outdated = result && (result.settings !== settings || result.symbol !== symbol);

  return (
    <section className="bot-panel" aria-labelledby="bot-test-title">
      <div className="bot-panel-head">
        <h2 id="bot-test-title">2. Test it on past prices</h2>
        <div className="bot-test-form">
          <label className="field">
            <span>Stock</span>
            <select value={symbol} onChange={(e) => setSymbol(e.target.value)}>
              {symbols.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </label>
          <button type="button" className="bot-btn" onClick={handleRun} disabled={loading}>
            {loading ? "Testing…" : "Run test"}
          </button>
        </div>
      </div>

      {!result && (
        <p className="bot-empty">
          This test replays the last 100 trading days as if Nova had been trading then, starting with{" "}
          {money(BOT_START_CASH)}. It shows what the strategy would have done, not what it will do next.
        </p>
      )}

      {result && (
        <div className={outdated ? "bot-result is-outdated" : "bot-result"}>
          {outdated && <p className="bot-warning">You changed the settings or stock. Run the test again to see the new result.</p>}

          <p className="bot-verdict">
            From {result.from} to {result.to}, Nova turned {money(BOT_START_CASH)} into{" "}
            <strong>{money(result.stats.finalValue)}</strong> ({percent(result.stats.returnPct)}). Buying {result.symbol} on day one
            and holding it gave {percent(result.stats.holdReturnPct)}.
          </p>
          {result.isSample && <p className="bot-warning">{result.note} These are not real {result.symbol} prices.</p>}

          <dl className="bot-figures is-small">
            <div><dt>Trades</dt><dd>{result.stats.tradeCount}</dd></div>
            <div>
              <dt>Trades that made money</dt>
              <dd>{result.stats.winRate === null ? "none yet" : result.stats.winRate.toFixed(0) + "%"}</dd>
            </div>
            <div><dt>Biggest dip</dt><dd>{result.stats.maxDropPct.toFixed(1)}%</dd></div>
            <div><dt>Still holding</dt><dd>{result.stats.openShares} shares</dd></div>
          </dl>

          <EquityChart equity={result.equity} trades={result.trades} />

          <div className="table-wrap">
            <table className="bot-table">
              <caption className="visually-hidden">Trades in the test</caption>
              <thead>
                <tr><th>Date</th><th>Buy or sell</th><th>Shares</th><th>Price</th><th>Profit</th></tr>
              </thead>
              {result.trades.map((t) => (
                <tbody key={t.date + t.side} className="bot-trade">
                  <tr>
                    <td>{t.date}</td>
                    <td className={t.side === "BUY" ? "pl-up" : "pl-down"}>{t.side}</td>
                    <td>{t.qty}</td>
                    <td>{money(t.price)}</td>
                    <td className={t.profit === null ? "" : t.profit < 0 ? "pl-down" : "pl-up"}>
                      {t.profit === null ? "" : money(t.profit)}
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={5} className="bot-why">
                      <div className="bot-why-text">{t.reason}</div>
                    </td>
                  </tr>
                </tbody>
              ))}
              <tbody>
                {result.trades.length === 0 && (
                  <tr className="empty-row">
                    <td colSpan={5}>Nova found no good moment to trade in these 100 days. Try another style or stock.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}

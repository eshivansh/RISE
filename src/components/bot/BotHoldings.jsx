/**
 * File: src/components/bot/BotHoldings.jsx
 * Stocks the bot owns right now, with profit or loss on each.
 * Used by: pages/Bot.jsx
 */
import useBotWallet from "../../hooks/useBotWallet.js";
import { money } from "../../utils/format.js";

export default function BotHoldings() {
  const { rows } = useBotWallet();

  return (
    <section className="bot-panel" aria-labelledby="bot-holdings-title">
      <h2 id="bot-holdings-title">Bot holdings</h2>
      <div className="table-wrap">
        <table className="bot-table">
          <thead>
            <tr><th>Stock</th><th>Qty</th><th>Bought at</th><th>Now</th><th>P/L</th></tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.symbol}>
                <td><strong>{row.symbol}</strong></td>
                <td>{row.qty}</td>
                <td>{money(row.avg)}</td>
                <td>{money(row.price)}</td>
                <td className={row.profit < 0 ? "pl-down" : "pl-up"}>{money(row.profit)}</td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr className="empty-row">
                <td colSpan={5}>The bot owns nothing yet. It buys when its strategy gives a signal.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/**
 * File: src/components/ui/PriceChange.jsx
 * Percent change in green (up) or red (down).
 * Used by: components/dashboard/StockTable.jsx, components/dashboard/TradeCard.jsx, components/dashboard/Watchlist.jsx, components/welcome/MarketMovers.jsx
 */
import { percent } from "../../utils/format.js";

export default function PriceChange({ value }) {
  return <span className={value < 0 ? "dn" : "up"}>{percent(value)}</span>;
}

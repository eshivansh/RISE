import { money } from "../../utils/format.js";
import PriceChange from "./PriceChange.jsx";

export function StockLogo({ symbol, size }) {
  return <span className={"stock-logo" + (size ? " is-" + size : "")} aria-hidden="true">{symbol.slice(0, 2)}</span>;
}

export default function StockRow({ symbol, title, subtitle, price, change, onOpen }) {
  return (
    <li>
      <button type="button" className="stock-row" onClick={() => onOpen(symbol)}>
        <StockLogo symbol={symbol} />
        <span className="stock-row-name">
          <strong>{title}</strong>
          <span>{subtitle}</span>
        </span>
        <span className="stock-row-price">
          <strong>{money(price)}</strong>
          {change !== undefined && <PriceChange value={change} chip />}
        </span>
      </button>
    </li>
  );
}

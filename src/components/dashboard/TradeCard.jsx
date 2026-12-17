import { useState } from "react";
import { useDispatch } from "react-redux";
import useStock from "../../hooks/useStock.js";
import usePortfolio from "../../hooks/usePortfolio.js";
import { money } from "../../utils/format.js";
import { buy, sell } from "../../store/portfolioSlice.js";
import { addOrder } from "../../store/ordersSlice.js";
import { addTip } from "../../store/coachSlice.js";
import { completeStep } from "../../store/lessonSlice.js";
import { tipAfterBuy, tipAfterSell } from "../../data/coachTips.js";
import { useToast } from "../../context/useToast.js";
import PriceChange from "../ui/PriceChange.jsx";
import StockChart from "../StockChart.jsx";
import TermHelp from "./TermHelp.jsx";
import { StockLogo } from "../ui/StockRow.jsx";

export default function TradeCard({ symbol }) {
  const dispatch = useDispatch();
  const showToast = useToast();
  const stock = useStock(symbol);
  const { cash, holdings } = usePortfolio();
  const [side, setSide] = useState("BUY");
  const [qty, setQty] = useState(1);
  const [note, setNote] = useState("");
  const [showChart, setShowChart] = useState(false);

  const owned = holdings[symbol] ? holdings[symbol].qty : 0;
  const total = stock.price * qty;
  const maxBuy = Math.floor(cash / stock.price);

  function handleQty(e) {
    const value = Math.floor(Number(e.target.value));
    if (value >= 1) setQty(value);
  }

  function placeOrder() {
    if (side === "BUY") {
      if (total > cash) {
        setNote("Not enough cash. You can buy up to " + maxBuy + " shares.");
        return;
      }
      dispatch(buy({ symbol, qty, price: stock.price }));
      dispatch(addOrder({ symbol, side: "BUY", qty, price: stock.price }));
      dispatch(addTip(tipAfterBuy(symbol, qty, stock.price, cash)));
      showToast("Bought " + qty + " " + symbol + " at " + money(stock.price), "gain");
    } else {
      if (qty > owned) {
        setNote(owned === 0 ? "You do not own any " + symbol + " yet." : "You only own " + owned + " " + symbol + ".");
        return;
      }
      const avg = holdings[symbol].avg;
      const profit = (stock.price - avg) * qty;
      dispatch(sell({ symbol, qty, price: stock.price }));
      dispatch(addOrder({ symbol, side: "SELL", qty, price: stock.price, profit }));
      dispatch(addTip(tipAfterSell(symbol, qty, stock.price, avg)));
      showToast("Sold " + qty + " " + symbol + " · " + (profit >= 0 ? "profit " : "loss ") + money(Math.abs(profit)), profit >= 0 ? "gain" : "loss");
    }
    dispatch(completeStep("trade"));
    setNote("");
  }

  return (
    <section className="trade-card">
      <div className="trade-head">
        <div className="trade-id">
          <StockLogo symbol={symbol} size="lg" />
          <div>
            <h2>{stock.name}</h2>
            <span className="trade-name">{symbol}{stock.exchange ? " · " + stock.exchange : ""}</span>
          </div>
        </div>
        <div className="trade-quote">
          <span className="trade-price">{money(stock.price)}</span>
          <span className="trade-change">
            <PriceChange value={stock.change} />
            <span className="price-source">{stock.isLive ? "Market price" : "Sample price"}</span>
          </span>
        </div>
      </div>

      <div className="order-panel">
        <div className="side-switch" role="radiogroup" aria-label="Order side">
          <button type="button" role="radio" aria-checked={side === "BUY"} className={side === "BUY" ? "is-buy is-active" : "is-buy"} onClick={() => setSide("BUY")}>Buy</button>
          <button type="button" role="radio" aria-checked={side === "SELL"} className={side === "SELL" ? "is-sell is-active" : "is-sell"} onClick={() => setSide("SELL")}>Sell</button>
        </div>

        <div className="qty-stepper">
          <span className="order-label" id="qty-label">Shares</span>
          <div className="qty-box">
            <button type="button" aria-label="One less" onClick={() => qty > 1 && setQty(qty - 1)}>−</button>
            <input type="number" min="1" inputMode="numeric" aria-labelledby="qty-label" value={qty} onChange={handleQty} />
            <button type="button" aria-label="One more" onClick={() => setQty(qty + 1)}>+</button>
          </div>
        </div>

        <div className="order-cost">
          <span className="order-label">{side === "BUY" ? "You pay" : "You get"}</span>
          <strong>{money(total)}</strong>
        </div>

        <button type="button" className={side === "BUY" ? "btn-order is-buy" : "btn-order is-sell"} onClick={placeOrder}>
          {side === "BUY" ? "Buy" : "Sell"} {qty} {symbol}
        </button>
      </div>

      <p className="order-meta">
        You own <strong>{owned}</strong> {symbol} · Cash <strong>{money(cash)}</strong>
        <TermHelp term="buying power" />
        {note && <span className="order-note" role="alert">{note}</span>}
      </p>

      <button type="button" className="btn-quiet chart-toggle" aria-expanded={showChart} onClick={() => setShowChart(!showChart)}>
        <i className={showChart ? "bi bi-chevron-up" : "bi bi-graph-up"} aria-hidden="true"></i>
        {showChart ? "Hide price chart" : "Show price chart"}
      </button>
      {showChart && <StockChart symbol={symbol} />}
    </section>
  );
}

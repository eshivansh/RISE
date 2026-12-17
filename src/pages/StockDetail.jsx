import { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useParams } from "react-router-dom";
import AppHeader from "../components/layout/AppHeader.jsx";
import StockChart from "../components/StockChart.jsx";
import KronosForecast from "../components/stock/KronosForecast.jsx";
import Panel from "../components/ui/Panel.jsx";
import PriceChange from "../components/ui/PriceChange.jsx";
import PriceAlerts from "../components/alerts/PriceAlerts.jsx";
import { StockLogo } from "../components/ui/StockRow.jsx";
import useStock from "../hooks/useStock.js";
import { loadQuote } from "../store/marketSlice.js";
import { addToWatchlist, removeFromWatchlist } from "../store/watchlistSlice.js";
import { money } from "../utils/format.js";

function Position({ holding, price, empty }) {
  if (!holding) return <p className="muted-sm">{empty}</p>;
  const profit = (price - holding.avg) * holding.qty;
  return (
    <dl className="stat-list">
      <div><dt>Shares</dt><dd>{holding.qty}</dd></div>
      <div><dt>Paid per share</dt><dd>{money(holding.avg)}</dd></div>
      <div><dt>Worth now</dt><dd>{money(holding.qty * price)}</dd></div>
      <div><dt>Profit</dt><dd className={profit < 0 ? "dn" : "up"}>{money(profit)}</dd></div>
    </dl>
  );
}

export default function StockDetail() {
  const symbol = useParams().symbol.toUpperCase();
  const dispatch = useDispatch();
  const stock = useStock(symbol);
  const mine = useSelector((state) => state.portfolio.holdings[symbol]);
  const nova = useSelector((state) => state.bot.holdings[symbol]);
  const watching = useSelector((state) => state.watchlist.symbols.includes(symbol));
  const allOrders = useSelector((state) => state.orders.list);
  const orders = useMemo(() => allOrders.filter((o) => o.symbol === symbol), [allOrders, symbol]);

  useEffect(() => {
    dispatch(loadQuote(symbol));
  }, [symbol, dispatch]);

  return (
    <div className="appshell-page">
      <AppHeader title={symbol} />
      <main className="appshell-main page-stack">
        <header className="stock-head">
          <StockLogo symbol={symbol} size="lg" />
          <div>
            <h1 className="page-title">{stock.name}</h1>
            <p className="muted-sm">{symbol}{stock.exchange ? " · " + stock.exchange : ""} · {stock.isLive ? "Market price" : "Sample price"}</p>
          </div>
          <div className="stock-price">
            <strong>{money(stock.price)}</strong>
            <PriceChange value={stock.change} chip />
          </div>
          <div className="stock-actions">
            <button type="button" className="btn btn-secondary" onClick={() => dispatch(watching ? removeFromWatchlist(symbol) : addToWatchlist(symbol))}>
              <i className={watching ? "bi bi-star-fill" : "bi bi-star"} aria-hidden="true"></i> {watching ? "Watching" : "Watch"}
            </button>
            <Link to="/dashboard" state={{ symbol }} className="btn btn-primary">Trade {symbol}</Link>
          </div>
        </header>

        <div className="card stock-chart-card">
          <StockChart symbol={symbol} />
        </div>

        <KronosForecast symbol={symbol} />

        <div className="grid-2">
          <Panel title="Your position">
            <Position holding={mine} price={stock.price} empty={"You don't own any " + symbol + " yet."} />
          </Panel>
          <Panel title="Nova's position">
            <Position holding={nova} price={stock.price} empty={"Nova doesn't own " + symbol + " right now."} />
          </Panel>
        </div>

        <PriceAlerts symbol={symbol} />

        <Panel title={"Your " + symbol + " trades"}>
          {orders.length === 0 ? (
            <p className="muted-sm">No trades in {symbol} yet.</p>
          ) : (
            <ul className="rows">
              {orders.map((o) => (
                <li key={o.time + o.side} className="trade-line">
                  <span className={o.side === "BUY" ? "chip is-up" : "chip is-dn"}>{o.side === "BUY" ? "Buy" : "Sell"}</span>
                  <span>{o.qty} at {money(o.price)}</span>
                  <span className="muted-sm">{new Date(o.time).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</span>
                  {o.profit != null && <span className={o.profit < 0 ? "dn" : "up"}>{money(o.profit)}</span>}
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </main>
    </div>
  );
}

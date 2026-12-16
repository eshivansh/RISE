import { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { clearOrders } from "../../store/ordersSlice.js";
import { money } from "../../utils/format.js";
import Tabs from "../ui/Tabs.jsx";

const FILTERS = [
  { id: "ALL", label: "All" },
  { id: "BUY", label: "Buys" },
  { id: "SELL", label: "Sells" },
];

export default function OrderHistory({ onPick }) {
  const dispatch = useDispatch();
  const orders = useSelector((state) => state.orders.list);
  const entries = useSelector((state) => state.journal.entries);
  const [filter, setFilter] = useState("ALL");
  const [visibleCount, setVisibleCount] = useState(20);
  const sentinelRef = useRef(null);

  const notedTimes = useMemo(() => new Set(entries.map((e) => e.orderTime)), [entries]);

  const shown = useMemo(() => (filter === "ALL" ? orders : orders.filter((o) => o.side === filter)), [orders, filter]);
  const visible = useMemo(() => shown.slice(0, visibleCount), [shown, visibleCount]);
  const realised = useMemo(() => orders.reduce((sum, o) => sum + (o.profit || 0), 0), [orders]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || visibleCount >= shown.length) {
      return;
    }

    const observer = new IntersectionObserver((entriesList) => {
      if (entriesList[0] && entriesList[0].isIntersecting) {
        setVisibleCount((prev) => prev + 20);
      }
    });

    observer.observe(el);
    return () => {
      observer.disconnect();
    };
  }, [visibleCount, shown.length]);

  function handleFilterChange(next) {
    setFilter(next);
    setVisibleCount(20);
  }

  function clearAll() {
    if (window.confirm("Clear your whole trade history? Your holdings and cash stay as they are.")) {
      dispatch(clearOrders());
    }
  }

  return (
    <div className="orders">
      <div className="orders-bar">
        <Tabs tabs={FILTERS} value={filter} onChange={handleFilterChange} label="Filter orders" />
        <span className="orders-realised">
          Realised profit <strong className={realised < 0 ? "pl-down" : "pl-up"}>{money(realised)}</strong>
        </span>
        {orders.length > 0 && <button type="button" className="btn-quiet" onClick={clearAll}>Clear history</button>}
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Time</th>
              <th>Stock</th>
              <th>Buy or sell</th>
              <th>Shares</th>
              <th>Price</th>
              <th>Total</th>
              <th>Profit</th>
              <th>Note</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((o) => (
              <tr key={o.time + o.symbol + o.side}>
                <td>{new Date(o.time).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</td>
                <td><button type="button" className="symbol-link" onClick={() => onPick(o.symbol)}>{o.symbol}</button></td>
                <td><span className={o.side === "BUY" ? "chip is-up" : "chip is-dn"}>{o.side === "BUY" ? "Buy" : "Sell"}</span></td>
                <td>{o.qty}</td>
                <td>{money(o.price)}</td>
                <td>{money(o.price * o.qty)}</td>
                <td className={o.profit == null ? "" : o.profit < 0 ? "pl-down" : "pl-up"}>{o.profit == null ? "—" : money(o.profit)}</td>
                <td>
                  <Link className="text-link" to={"/journal?order=" + encodeURIComponent(o.time)}>
                    {notedTimes.has(o.time) ? "View note" : "Write note"}
                  </Link>
                </td>
              </tr>
            ))}
            {visible.length < shown.length && <tr ref={sentinelRef}></tr>}
            {shown.length === 0 && (
              <tr className="empty-row">
                <td colSpan={8}>{orders.length === 0 ? "No trades yet. Your buys and sells will be listed here." : "No orders of this kind yet."}</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {visible.length < shown.length && (
        <p className="muted-sm orders-count">
          Showing {visible.length} of {shown.length} orders
        </p>
      )}
    </div>
  );
}

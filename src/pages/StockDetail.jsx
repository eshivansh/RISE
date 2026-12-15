/**
 * File: src/pages/StockDetail.jsx
 * One stock in depth: price, chart, your position and a link to trade it. The symbol comes from the URL, e.g. /stock/AAPL.
 * Used by: App.jsx
 */
import { Link, useParams } from "react-router-dom";
import AppHeader from "../components/layout/AppHeader.jsx";

export default function StockDetail() {
  const { symbol } = useParams();
  const upper = symbol.toUpperCase();

  return (
    <div className="appshell-page">
      <AppHeader title={upper} />
      <main className="appshell-main">
        <section className="appshell-todo">
          <h2>The {upper} page is being built</h2>
          <p>
            Soon this page shows the price, chart, your position and recent trades for {upper}.{" "}
            <Link to="/dashboard" state={{ symbol: upper }}>Trade {upper} on the dashboard</Link>.
          </p>
        </section>
      </main>
    </div>
  );
}

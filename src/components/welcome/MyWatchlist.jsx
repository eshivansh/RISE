import { useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import useStock from "../../hooks/useStock.js";
import Panel from "../ui/Panel.jsx";
import StockRow from "../ui/StockRow.jsx";

function WatchlistRow({ symbol, onOpen }) {
  const stock = useStock(symbol);
  return <StockRow symbol={symbol} title={symbol} subtitle={stock.name} price={stock.price} onOpen={onOpen} />;
}

export default function MyWatchlist() {
  const symbols = useSelector((state) => state.watchlist.symbols);
  const navigate = useNavigate();
  const open = (symbol) => navigate("/dashboard", { state: { symbol } });

  return (
    <Panel title="Watchlist" action={<Link to="/dashboard" className="text-link">Edit</Link>}>
      {symbols.length === 0 ? (
        <p className="muted-sm">No stocks yet. Add some from the Trade page.</p>
      ) : (
        <ul className="rows">
          {symbols.map((s) => <WatchlistRow key={s} symbol={s} onOpen={open} />)}
        </ul>
      )}
    </Panel>
  );
}

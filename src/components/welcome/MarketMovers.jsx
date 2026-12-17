import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { pricesAsOf, stocks } from "../../data/stocks.js";
import Panel from "../ui/Panel.jsx";
import Tabs from "../ui/Tabs.jsx";
import StockRow from "../ui/StockRow.jsx";

const TABS = [
  { id: "gainers", label: "Going up" },
  { id: "losers", label: "Going down" },
  { id: "all", label: "All" },
];

export default function MarketMovers() {
  const navigate = useNavigate();
  const [tab, setTab] = useState("gainers");

  const rows = useMemo(() => {
    if (tab === "gainers") return stocks.filter((s) => s.change >= 0).sort((a, b) => b.change - a.change).slice(0, 6);
    if (tab === "losers") return stocks.filter((s) => s.change < 0).sort((a, b) => a.change - b.change).slice(0, 6);
    return stocks;
  }, [tab]);

  return (
    <Panel title="Today's moves" action={<Tabs tabs={TABS} value={tab} onChange={setTab} label="Today's moves" />}>
      <p className="muted-sm">{pricesAsOf ? "Closing prices from " + pricesAsOf + "." : "Sample prices for practice."}</p>
      <ul className="rows">
        {rows.map((s) => (
          <StockRow
            key={s.symbol}
            symbol={s.symbol}
            title={s.name}
            subtitle={s.symbol + " · " + s.exchange}
            price={s.price}
            change={s.change}
            onOpen={(symbol) => navigate("/stock/" + symbol)}
          />
        ))}
      </ul>
    </Panel>
  );
}

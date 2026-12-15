import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { stocks } from "../../data/stocks.js";
import Panel from "../ui/Panel.jsx";
import Tabs from "../ui/Tabs.jsx";
import StockRow from "../ui/StockRow.jsx";

const TABS = [
  { id: "gainers", label: "Top gainers" },
  { id: "losers", label: "Top losers" },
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
    <Panel title="Market movers" action={<Tabs tabs={TABS} value={tab} onChange={setTab} label="Market movers" />}>
      <p className="muted-sm">Sample prices for practice, not live quotes.</p>
      <ul className="rows">
        {rows.map((s) => (
          <StockRow
            key={s.symbol}
            symbol={s.symbol}
            title={s.name}
            subtitle={s.symbol + " · " + s.exchange}
            price={s.price}
            change={s.change}
            onOpen={(symbol) => navigate("/dashboard", { state: { symbol } })}
          />
        ))}
      </ul>
    </Panel>
  );
}

import { useEffect, useState } from "react";
import { fetchKronos } from "../../api/historyApi.js";
import Panel from "../ui/Panel.jsx";
import PriceChange from "../ui/PriceChange.jsx";
import { money } from "../../utils/format.js";

export default function KronosForecast({ symbol }) {
  const [snapshot, setSnapshot] = useState(null);

  useEffect(() => {
    fetchKronos().then(setSnapshot);
  }, []);

  const entry = snapshot && snapshot.symbols[symbol];
  if (!entry) {
    return null;
  }

  const last = entry.points[entry.points.length - 1];
  const change = ((entry.next[entry.next.length - 1] - last.close) / last.close) * 100;

  return (
    <Panel title="Kronos forecast" action={<PriceChange value={change} chip />}>
      <p className="muted-sm">
        Kronos is an AI model trained on years of stock prices. From the close on {last.date} ({money(last.close)}), it
        expects {symbol} near {money(entry.next[entry.next.length - 1])} in {snapshot.horizonDays} trading days. Nova trades on
        this forecast unless you switch it to a simple rule. It is a guess, not a promise.
      </p>
      <ol className="kronos-days">
        {entry.next.map((price, i) => (
          <li key={i}>
            <span className="muted-sm">Day {i + 1}</span>
            <strong>{money(price)}</strong>
          </li>
        ))}
      </ol>
      <p className="muted-sm">{snapshot.model}, forecast made on {snapshot.madeOn}.</p>
    </Panel>
  );
}

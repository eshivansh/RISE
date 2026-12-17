import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useToast } from "../../context/useToast.js";
import { findStock } from "../../data/stocks.js";
import { triggerAlert } from "../../store/alertsSlice.js";
import { money } from "../../utils/format.js";

export default function AlertWatcher() {
  const dispatch = useDispatch();
  const showToast = useToast();
  const alerts = useSelector((state) => state.alerts.list);
  const quotes = useSelector((state) => state.market.quotes);

  useEffect(
    function () {
      alerts.forEach(function (alert) {
        if (!alert.active) return;

        const quote = quotes[alert.symbol];
        const sample = findStock(alert.symbol);
        const currentPrice = quote ? quote.price : sample ? sample.price : null;
        if (currentPrice === null) return;

        const hitAbove = alert.direction === "above" && currentPrice >= alert.price;
        const hitBelow = alert.direction === "below" && currentPrice <= alert.price;

        if (hitAbove || hitBelow) {
          dispatch(triggerAlert(alert.id));
          const verb = alert.direction === "above" ? "above" : "below";
          const kind = alert.direction === "above" ? "gain" : "loss";
          showToast(
            alert.symbol +
              " went " +
              verb +
              " " +
              money(alert.price) +
              " (now " +
              money(currentPrice) +
              ")",
            kind
          );
        }
      });
    },
    [alerts, quotes, dispatch, showToast]
  );

  return null;
}

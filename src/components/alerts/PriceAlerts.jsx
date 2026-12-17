import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import useStock from "../../hooks/useStock.js";
import { addAlert, removeAlert, updateAlert } from "../../store/alertsSlice.js";
import { money } from "../../utils/format.js";
import Panel from "../ui/Panel.jsx";
import AlertForm from "./AlertForm.jsx";
import "../../styles/alerts.css";

function formatHitDate(iso) {
  if (!iso) return "Hit";
  const date = new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
  return "Hit on " + date;
}

export default function PriceAlerts({ symbol }) {
  const dispatch = useDispatch();
  const stock = useStock(symbol);
  const allAlerts = useSelector((state) => state.alerts.list);
  const alerts = allAlerts.filter((a) => a.symbol === symbol);
  const [editingId, setEditingId] = useState(null);

  function handleDelete(id) {
    if (window.confirm("Delete this alert?")) {
      dispatch(removeAlert(id));
      if (editingId === id) {
        setEditingId(null);
      }
    }
  }

  return (
    <Panel title="Price alerts">
      {alerts.length === 0 ? (
        <p className="muted-sm alert-empty">
          No alerts yet. Add one to get a message when the price moves.
        </p>
      ) : (
        <ul className="rows alert-list">
          {alerts.map((alert) => {
            if (editingId === alert.id) {
              return (
                <li key={alert.id} className="alert-edit-item">
                  <AlertForm
                    initial={alert}
                    currentPrice={stock.price}
                    onSave={(data) => {
                      dispatch(updateAlert({ id: alert.id, ...data }));
                      setEditingId(null);
                    }}
                    onCancel={() => setEditingId(null)}
                  />
                </li>
              );
            }

            const label =
              (alert.direction === "above" ? "Above " : "Below ") + money(alert.price);

            return (
              <li key={alert.id} className="alert-row">
                <div className="alert-info">
                  <strong>{label}</strong>
                  <span className={alert.active ? "chip alert-waiting" : "chip is-up"}>
                    {alert.active ? "Waiting" : formatHitDate(alert.triggeredAt)}
                  </span>
                </div>
                <div className="alert-actions">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setEditingId(alert.id)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => handleDelete(alert.id)}
                  >
                    Delete
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <div className="alert-add">
        <AlertForm
          currentPrice={stock.price}
          onSave={(data) => dispatch(addAlert({ symbol, ...data }))}
        />
      </div>
    </Panel>
  );
}

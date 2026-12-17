import { describe, expect, it } from "vitest";
import alertsReducer, {
  addAlert,
  removeAlert,
  triggerAlert,
  updateAlert,
} from "./alertsSlice.js";

describe("alertsSlice", () => {
  it("adds, triggers, updates and removes an alert", () => {
    let state = alertsReducer(
      undefined,
      addAlert({ symbol: "aapl", direction: "above", price: 200 })
    );

    expect(state.list).toHaveLength(1);
    const alert = state.list[0];
    expect(alert.symbol).toBe("AAPL");
    expect(alert.direction).toBe("above");
    expect(alert.price).toBe(200);
    expect(alert.active).toBe(true);
    expect(alert.triggeredAt).toBe("");

    state = alertsReducer(state, triggerAlert(alert.id));
    expect(state.list[0].active).toBe(false);
    expect(state.list[0].triggeredAt).toBeTruthy();

    state = alertsReducer(
      state,
      updateAlert({ id: alert.id, direction: "below", price: 150 })
    );
    expect(state.list[0].direction).toBe("below");
    expect(state.list[0].price).toBe(150);
    expect(state.list[0].active).toBe(true);
    expect(state.list[0].triggeredAt).toBe("");

    state = alertsReducer(state, removeAlert(alert.id));
    expect(state.list).toHaveLength(0);
  });
});

import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { configureStore } from "@reduxjs/toolkit";
import ordersReducer from "../../store/ordersSlice.js";
import journalReducer from "../../store/journalSlice.js";
import OrderHistory from "./OrderHistory.jsx";

globalThis.IntersectionObserver = class {
  observe() {}
  disconnect() {}
};

function makeOrders(count) {
  return Array.from({ length: count }, (_, i) => ({
    symbol: "AAPL",
    side: "BUY",
    qty: 2,
    price: 180 + i,
    time: new Date(Date.UTC(2026, 0, 1, 10, i)).toISOString(),
  }));
}

describe("OrderHistory", () => {
  it("shows 20 rows first and displays the remaining count", () => {
    const store = configureStore({
      reducer: {
        orders: ordersReducer,
        journal: journalReducer,
      },
      preloadedState: {
        orders: { list: makeOrders(25) },
        journal: { entries: [] },
      },
    });

    render(
      <Provider store={store}>
        <MemoryRouter>
          <OrderHistory onPick={vi.fn()} />
        </MemoryRouter>
      </Provider>
    );

    expect(screen.getAllByRole("link", { name: /note/i })).toHaveLength(20);
    expect(screen.getByText(/Showing 20 of 25 orders/)).toBeInTheDocument();
  });
});

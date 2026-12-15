import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Tabs from "./Tabs.jsx";
import PriceChange from "./PriceChange.jsx";

const tabs = [
  { id: "a", label: "First" },
  { id: "b", label: "Second" },
];

describe("Tabs", () => {
  it("marks the chosen tab and reports clicks", async () => {
    const onChange = vi.fn();
    render(<Tabs tabs={tabs} value="a" onChange={onChange} label="Demo" />);
    expect(screen.getByRole("tab", { name: "First" })).toHaveAttribute("aria-selected", "true");
    await userEvent.click(screen.getByRole("tab", { name: "Second" }));
    expect(onChange).toHaveBeenCalledWith("b");
  });
});

describe("PriceChange", () => {
  it("shows a red chip for a fall", () => {
    render(<PriceChange value={-1.5} chip />);
    expect(screen.getByText(/1\.5/)).toHaveClass("chip", "is-dn");
  });
});

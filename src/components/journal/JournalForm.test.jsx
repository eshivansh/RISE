import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import JournalForm from "./JournalForm.jsx";

describe("JournalForm", () => {
  it("shows validation errors when submitted empty and does not call onSave", async () => {
    const onSave = vi.fn();
    render(
      <JournalForm
        initial={{ symbol: "", feeling: "", reason: "", lesson: "" }}
        onSave={onSave}
        onCancel={vi.fn()}
      />
    );

    await userEvent.click(screen.getByRole("button", { name: "Save note" }));

    expect(screen.getByText("Symbol is required")).toBeInTheDocument();
    expect(screen.getByText("Choose how you felt")).toBeInTheDocument();
    expect(screen.getByText("Write at least one full sentence")).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });

  it("calls onSave with the entered values when valid", async () => {
    const onSave = vi.fn();
    render(
      <JournalForm
        initial={{ symbol: "", feeling: "", reason: "", lesson: "" }}
        onSave={onSave}
        onCancel={vi.fn()}
      />
    );

    await userEvent.type(screen.getByLabelText("Symbol"), "nvda");
    await userEvent.click(screen.getByLabelText("Calm"));
    await userEvent.type(
      screen.getByLabelText("Why did you make this trade?"),
      "Bought on strong breakout with volume."
    );
    await userEvent.type(
      screen.getByLabelText("What would you do differently?"),
      "Scale in slower next time."
    );
    await userEvent.click(screen.getByRole("button", { name: "Save note" }));

    expect(onSave).toHaveBeenCalledWith({
      symbol: "NVDA",
      side: "",
      orderTime: "",
      feeling: "calm",
      reason: "Bought on strong breakout with volume.",
      lesson: "Scale in slower next time.",
    });
  });
});

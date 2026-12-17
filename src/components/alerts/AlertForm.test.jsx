import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AlertForm from "./AlertForm.jsx";

describe("AlertForm", () => {
  it("shows an error and does not call onSave when an above price is below currentPrice", async () => {
    const onSave = vi.fn();
    render(<AlertForm currentPrice={100} onSave={onSave} />);

    await userEvent.selectOptions(screen.getByLabelText("Condition"), "above");
    await userEvent.type(screen.getByLabelText("Target price"), "90");
    await userEvent.click(screen.getByRole("button", { name: "Add alert" }));

    expect(screen.getByText("This alert would fire straight away")).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });
});

import { describe, it, expect, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithProviders } from "../test/test-utils";
import { StarRating } from "./StarRating";

describe("StarRating", () => {
  it("renders 5 stars regardless of the value", () => {
    renderWithProviders(<StarRating value={3} />);
    expect(screen.getAllByRole("button")).toHaveLength(5);
  });

  it("disables the buttons when no onChange is provided (read-only display mode)", () => {
    renderWithProviders(<StarRating value={4} />);
    screen.getAllByRole("button").forEach((btn) => expect(btn).toBeDisabled());
  });

  it("calls onChange with the clicked star's value in interactive mode", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    renderWithProviders(<StarRating value={0} onChange={onChange} />);

    await user.click(screen.getByLabelText("4 stars"));

    expect(onChange).toHaveBeenCalledWith(4);
  });

  it("enables the buttons when onChange is provided", () => {
    renderWithProviders(<StarRating value={0} onChange={() => {}} />);
    screen.getAllByRole("button").forEach((btn) => expect(btn).not.toBeDisabled());
  });
});

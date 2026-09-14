import { describe, it, expect, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ToastProvider, useToast } from "./ToastContext";

function TriggerButton({ message, type }: { message: string; type?: "success" | "error" | "info" }) {
  const { showToast } = useToast();
  return <button onClick={() => showToast(message, type)}>Trigger</button>;
}

describe("ToastContext", () => {
  it("shows a toast with the given message after showToast is called", async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider>
        <TriggerButton message="Saved to wishlist" type="success" />
      </ToastProvider>
    );

    await user.click(screen.getByRole("button", { name: "Trigger" }));

    expect(await screen.findByText("Saved to wishlist")).toBeInTheDocument();
  });

  it("can show multiple toasts stacked at once", async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider>
        <TriggerButton message="First message" />
        <TriggerButton message="Second message" />
      </ToastProvider>
    );

    const buttons = screen.getAllByRole("button", { name: "Trigger" });
    await user.click(buttons[0]);
    await user.click(buttons[1]);

    await waitFor(() => {
      expect(screen.getByText("First message")).toBeInTheDocument();
      expect(screen.getByText("Second message")).toBeInTheDocument();
    });
  });

  it("throws a clear error if useToast is called outside a ToastProvider", () => {
    // Suppress the expected console.error React logs for this negative-path test.
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    function Broken() {
      useToast();
      return null;
    }
    expect(() => render(<Broken />)).toThrow("useToast must be used within ToastProvider");
    spy.mockRestore();
  });
});

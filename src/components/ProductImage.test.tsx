import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ProductImage } from "./ProductImage";

describe("ProductImage", () => {
  it("renders the placeholder glyph when there is no imageUrl", () => {
    render(<ProductImage src={null} alt="Niacinamide Lotion" />);
    expect(screen.queryByRole("img")).toBeNull();
    expect(screen.getByLabelText("Niacinamide Lotion")).toBeInTheDocument();
  });

  it("renders the real <img> when a src is given", () => {
    render(<ProductImage src="https://cdn.example.com/a.png" alt="Zinc Sunscreen" />);
    const img = screen.getByRole("img", { name: "Zinc Sunscreen" });
    expect(img).toHaveAttribute("src", "https://cdn.example.com/a.png");
  });

  it("falls back to the placeholder glyph if the image fails to load", () => {
    // Regression test: a broken/expired URL previously rendered the browser's native
    // broken-image icon with no fallback — this simulates the <img> firing onError.
    render(<ProductImage src="https://cdn.example.com/deleted.png" alt="Ceramide Moisturizer" />);
    const img = screen.getByRole("img", { name: "Ceramide Moisturizer" });

    fireEvent.error(img);

    expect(screen.queryByRole("img")).toBeNull();
    expect(screen.getByLabelText("Ceramide Moisturizer")).toBeInTheDocument();
  });
});

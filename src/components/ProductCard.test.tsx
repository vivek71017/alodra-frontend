import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithProviders } from "../test/test-utils";
import { ProductCard } from "./ProductCard";
import type { Product } from "../types";

const mockAddToCartMutate = vi.fn();
const mockAddToWishlistMutate = vi.fn();
const mockRemoveFromWishlistMutate = vi.fn();

vi.mock("../hooks/useCart", () => ({
  useAddToCart: () => ({ mutate: mockAddToCartMutate, isPending: false }),
}));

vi.mock("../hooks/useWishlist", () => ({
  useIsWishlisted: () => false,
  useAddToWishlist: () => ({ mutate: mockAddToWishlistMutate, isPending: false }),
  useRemoveFromWishlist: () => ({ mutate: mockRemoveFromWishlistMutate, isPending: false }),
}));

vi.mock("../hooks/useAuth", () => ({
  useAuth: () => ({ isAuthenticated: true }),
}));

const product: Product = {
  id: "p1",
  slug: "niacinamide-lotion",
  name: "Niacinamide Lotion",
  category: { id: "c1", slug: "lotion", name: "Lotion" },
  activeIngredient: "Niacinamide",
  activePercentage: "10%",
  description: "Evens tone and refines texture.",
  price: 549,
  stockQuantity: 10,
  imageUrl: null,
  active: true,
  averageRating: null,
  reviewCount: 0,
  badges: [],
};

describe("ProductCard", () => {
  beforeEach(() => {
    mockAddToCartMutate.mockClear();
    mockAddToWishlistMutate.mockClear();
    mockRemoveFromWishlistMutate.mockClear();
  });

  it("renders the product's name, price, category, and active ingredient", () => {
    renderWithProviders(<ProductCard product={product} />);

    expect(screen.getByText("Niacinamide Lotion")).toBeInTheDocument();
    expect(screen.getByText("₹549")).toBeInTheDocument();
    expect(screen.getByText("Lotion")).toBeInTheDocument();
    expect(screen.getByText("Niacinamide 10%")).toBeInTheDocument();
  });

  it("calls addToCart with the product id and quantity 1 when 'Add to bag' is clicked", async () => {
    const user = userEvent.setup();
    renderWithProviders(<ProductCard product={product} />);

    await user.click(screen.getByRole("button", { name: /add to bag/i }));

    expect(mockAddToCartMutate).toHaveBeenCalledWith(
      { productId: "p1", quantity: 1 },
      expect.objectContaining({ onSuccess: expect.any(Function), onError: expect.any(Function) })
    );
  });

  it("shows 'Out of stock' and disables the add button when stockQuantity is 0", () => {
    renderWithProviders(<ProductCard product={{ ...product, stockQuantity: 0 }} />);

    const button = screen.getByRole("button", { name: /out of stock/i });
    expect(button).toBeDisabled();
  });

  it("calls addToWishlist when the heart icon is clicked while not wishlisted", async () => {
    const user = userEvent.setup();
    renderWithProviders(<ProductCard product={product} />);

    await user.click(screen.getByLabelText("Save to wishlist"));

    expect(mockAddToWishlistMutate).toHaveBeenCalledWith("p1", expect.objectContaining({ onSuccess: expect.any(Function) }));
  });

  // --- Phase 12: badges and rating ---

  it("renders no badges when the product has none", () => {
    renderWithProviders(<ProductCard product={product} />);

    expect(screen.queryByText("New")).not.toBeInTheDocument();
    expect(screen.queryByText("Bestseller")).not.toBeInTheDocument();
  });

  it("renders every badge the backend returned", () => {
    renderWithProviders(<ProductCard product={{ ...product, badges: ["New", "Bestseller"] }} />);

    expect(screen.getByText("New")).toBeInTheDocument();
    expect(screen.getByText("Bestseller")).toBeInTheDocument();
  });

  it("shows no star rating or review count when the product has no reviews yet", () => {
    renderWithProviders(<ProductCard product={product} />);

    // averageRating null / reviewCount 0 — nothing rating-shaped should render at all,
    // not a "0 stars" row, which would misleadingly read as a bad rating.
    expect(screen.queryByText("(0)")).not.toBeInTheDocument();
  });

  it("shows the average rating and review count when the product has reviews", () => {
    renderWithProviders(<ProductCard product={{ ...product, averageRating: 4.5, reviewCount: 12 }} />);

    expect(screen.getByText("(12)")).toBeInTheDocument();
  });
});

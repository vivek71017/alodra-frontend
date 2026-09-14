import { describe, it, expect } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { CategoryNav } from "./CategoryNav";
import type { Category } from "../types";

function makeCategories(count: number): Category[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `id-${i}`,
    slug: `category-${i}`,
    name: `Category ${i}`,
    description: null,
    imageUrl: null,
    displayOrder: i,
    active: true,
  }));
}

describe("CategoryNav", () => {
  it("renders nothing when there are no categories", () => {
    const { container } = render(
      <MemoryRouter>
        <CategoryNav categories={[]} />
      </MemoryRouter>
    );
    expect(container.querySelector("nav")).toBeNull();
  });

  it("renders every category inline, with no More dropdown, when 5 or fewer exist", () => {
    render(
      <MemoryRouter>
        <CategoryNav categories={makeCategories(5)} />
      </MemoryRouter>
    );
    for (let i = 0; i < 5; i++) {
      expect(screen.getByRole("link", { name: `Category ${i}` })).toBeVisible();
    }
    expect(screen.queryByRole("button", { name: /more/i })).toBeNull();
  });

  it("caps the navbar width at 5 categories and moves the rest into a More dropdown", () => {
    // Regression test for the "navbar with dozens of categories" bug — the visible link
    // count must never grow past the cap, however many categories the catalog has.
    render(
      <MemoryRouter>
        <CategoryNav categories={makeCategories(23)} />
      </MemoryRouter>
    );

    const nav = screen.getByRole("navigation");
    const inlineLinks = within(nav).getAllByRole("link");
    expect(inlineLinks).toHaveLength(5);

    const moreButton = screen.getByRole("button", { name: /more/i });
    expect(moreButton).toBeVisible();

    fireEvent.click(moreButton);
    // All 18 overflow categories (23 - 5) are reachable from the dropdown.
    expect(screen.getByRole("link", { name: "Category 5" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Category 22" })).toBeVisible();
  });
});

import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { CategoryNav } from "./CategoryNav";
import type { Category } from "../types";
import { useCategories } from "../hooks/useCategories";

vi.mock("../hooks/useCategories", () => ({
  useCategories: vi.fn(),
}));

const mockedUseCategories = vi.mocked(useCategories);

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
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders nothing when there are no categories", () => {
    mockedUseCategories.mockReturnValue({
  data: [],
  isLoading: false,
} as any);

    const { container } = render(
      <MemoryRouter>
        <CategoryNav />
      </MemoryRouter>
    );

    expect(container.querySelector("nav")).toBeNull();
  });

  it("renders every category inline, with no More dropdown, when 5 or fewer exist", () => {
    mockedUseCategories.mockReturnValue({
  data: makeCategories(23),
  isLoading: false,
} as any);

    render(
      <MemoryRouter>
        <CategoryNav />
      </MemoryRouter>
    );

    for (let i = 0; i < 5; i++) {
      expect(
        screen.getByRole("link", { name: `Category ${i}` })
      ).toBeVisible();
    }

    expect(
      screen.queryByRole("button", { name: /more/i })
    ).toBeNull();
  });

  it("caps the navbar width at 5 categories and moves the rest into a More dropdown", () => {
    const categories = makeCategories(23);

    mockedUseCategories.mockReturnValue({
      data: categories,
      isLoading: false,
    } as any);

    render(
      <MemoryRouter>
        <CategoryNav />
      </MemoryRouter>
    );

    const nav = screen.getByRole("navigation");
    const inlineLinks = within(nav).getAllByRole("link");

    expect(inlineLinks).toHaveLength(5);

    const moreButton = screen.getByRole("button", { name: /more/i });
    expect(moreButton).toBeVisible();

    fireEvent.click(moreButton);

    expect(
      screen.getByRole("link", { name: "Category 5" })
    ).toBeVisible();

    expect(
      screen.getByRole("link", { name: "Category 22" })
    ).toBeVisible();
  });
});
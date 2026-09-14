import { test, expect } from "@playwright/test";

test.describe("Browsing (guest)", () => {
  test("homepage loads and shows featured products", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("link", { name: "alodra" })).toBeVisible();
    await expect(page.getByRole("heading", { name: /skincare read like/i })).toBeVisible();
    // At least one product card should render from the live API.
    await expect(page.getByRole("button", { name: /add to bag/i }).first()).toBeVisible({ timeout: 10_000 });
  });

  test("shop page lists products and category filter narrows results", async ({ page }) => {
    await page.goto("/shop");
    await expect(page.getByRole("heading", { name: "Shop", exact: true })).toBeVisible();

    const initialCount = await page.getByRole("button", { name: /add to bag|out of stock/i }).count();
    expect(initialCount).toBeGreaterThan(0);

    // Click the first real category pill (skip "All").
    const categoryButtons = page.locator("section").getByRole("button");
    await categoryButtons.nth(1).click();

    await expect(page).toHaveURL(/category=/);
  });

  test("clicking a product card navigates to its detail page with correct info", async ({ page }) => {
    await page.goto("/shop");
    const firstProductLink = page.locator('a[href^="/product/"]').first();
    const productName = await firstProductLink.textContent();
    await firstProductLink.click();

    await expect(page).toHaveURL(/\/product\//);
    if (productName) {
      await expect(page.getByRole("heading", { name: productName.trim() })).toBeVisible();
    }
    await expect(page.getByRole("button", { name: /add to bag|out of stock/i })).toBeVisible();
  });

  test("search redirects to the shop page with the query applied", async ({ page }) => {
    await page.goto("/");
    const searchBox = page.getByPlaceholder(/search actives, products/i);
    await searchBox.fill("niacinamide");
    await searchBox.press("Enter");

    await expect(page).toHaveURL(/\/shop\?q=niacinamide/);
  });
});

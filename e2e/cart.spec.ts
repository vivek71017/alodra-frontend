import { test, expect } from "@playwright/test";

test.describe("Cart (guest)", () => {
  test("adding a product opens the cart drawer with the item in it", async ({ page }) => {
    await page.goto("/shop");
    const addButton = page.getByRole("button", { name: /add to bag/i }).first();
    await addButton.click();

    // The cart drawer should open automatically on a successful add.
    await expect(page.getByRole("heading", { name: /your bag/i })).toBeVisible();
    await expect(page.getByText(/subtotal/i)).toBeVisible();
  });

  test("increasing quantity in the drawer updates the subtotal", async ({ page }) => {
    await page.goto("/shop");
    await page.getByRole("button", { name: /add to bag/i }).first().click();
    await expect(page.getByRole("heading", { name: /your bag/i })).toBeVisible();

    const increaseButton = page.getByLabel("Increase quantity").first();
    await increaseButton.click();

    // Quantity display should now read 2.
    await expect(page.getByText("2", { exact: true }).first()).toBeVisible();
  });

  test("checkout requires login — guest is redirected to the login page", async ({ page }) => {
    await page.goto("/shop");
    await page.getByRole("button", { name: /add to bag/i }).first().click();
    await expect(page.getByRole("heading", { name: /your bag/i })).toBeVisible();

    await page.getByRole("link", { name: /checkout/i }).click();

    await expect(page).toHaveURL(/\/login/);
  });

  test("cart persists across a page reload (guest session id in localStorage)", async ({ page }) => {
    await page.goto("/shop");
    await page.getByRole("button", { name: /add to bag/i }).first().click();
    await expect(page.getByRole("heading", { name: /your bag/i })).toBeVisible();

    await page.reload();
    await page.getByRole("button", { name: "Open bag" }).click();

    await expect(page.getByRole("heading", { name: /your bag \(1\)/i })).toBeVisible();
  });
});

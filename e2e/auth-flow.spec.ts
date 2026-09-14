import { test, expect } from "@playwright/test";

/**
 * A real OTP is emailed by the backend (or logged, if SMTP isn't configured) — a browser
 * automation test has no way to read that inbox or those logs. Rather than skip this
 * flow entirely, we mock the two auth endpoints involved so this test verifies what it
 * actually can: the frontend's own behavior (form validation, redirects, error display).
 * The *real* register→OTP→login path against a live backend is covered instead by
 * FullUserJourneyIntegrationTest.java on the backend, which captures the real OTP.
 */
test.describe("Registration flow (mocked API)", () => {
  test("registering redirects to the verify-email page", async ({ page }) => {
    await page.route("**/api/v1/auth/register", async (route) => {
      await route.fulfill({
        status: 201,
        contentType: "application/json",
        body: JSON.stringify({ message: "Account created. Check your email for a 6-digit verification code." }),
      });
    });

    await page.goto("/register");
    await page.getByPlaceholder("Email").fill("e2e-test@alodra.test");
    await page.getByPlaceholder(/password/i).fill("correct-horse-battery");
    await page.getByRole("button", { name: /create account/i }).click();

    await expect(page).toHaveURL(/\/verify-email/);
    await expect(page.getByRole("heading", { name: /verify your email/i })).toBeVisible();
  });

  test("submitting the wrong OTP shows an error without navigating away", async ({ page }) => {
    await page.route("**/api/v1/auth/verify-email", async (route) => {
      await route.fulfill({
        status: 400,
        contentType: "application/json",
        body: JSON.stringify({ error: "Invalid or expired code" }),
      });
    });

    await page.goto("/verify-email");
    await page.getByPlaceholder("Email").fill("e2e-test@alodra.test");
    await page.getByPlaceholder(/6-digit code/i).fill("000000");
    await page.getByRole("button", { name: /verify & continue/i }).click();

    await expect(page.getByText("Invalid or expired code")).toBeVisible();
    await expect(page).toHaveURL(/\/verify-email/);
  });

  test("a correct OTP logs the user in and redirects home", async ({ page }) => {
    await page.route("**/api/v1/auth/verify-email", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ accessToken: "fake-e2e-token", expiresInSeconds: 900, role: "CUSTOMER", userId: "fake-id" }),
      });
    });
    // Cart fetch fires right after login (guest-cart merge invalidation) — stub it too.
    await page.route("**/api/v1/cart", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ cartId: "fake-cart", items: [], totalItems: 0, subtotal: 0 }),
      });
    });

    await page.goto("/verify-email");
    await page.getByPlaceholder("Email").fill("e2e-test@alodra.test");
    await page.getByPlaceholder(/6-digit code/i).fill("123456");
    await page.getByRole("button", { name: /verify & continue/i }).click();

    await expect(page).toHaveURL("/");
  });
});

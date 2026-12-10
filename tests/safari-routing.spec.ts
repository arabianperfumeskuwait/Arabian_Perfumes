
import { test, expect } from "@playwright/test";

const routes = [
  "/",
  "/collections/for-him",
  "/collections/for-her",
  "/standard-collections",
  "/signature-collections",
  "/concentrated-oils",
  "/attars",
  "/bakhoors",
  "/gifting",
  "/cart",
  "/wishlist",
];

for (const route of routes) {
  test(`Direct navigation and refresh: ${route}`, async ({ page }) => {
    const response = await page.goto(route, {
      waitUntil: "domcontentloaded",
    });

    expect(
      response?.status(),
      `${route} returned HTTP ${response?.status()}`,
    ).toBe(200);

    await expect(page.locator("body")).not.toContainText(
      "404",
    );

    const reloadResponse = await page.reload({
      waitUntil: "domcontentloaded",
    });

    expect(reloadResponse?.status()).toBe(200);
  });
}

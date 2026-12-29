import { expect, test } from "@playwright/test";

test("desktop discovery begins in the initial viewport", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const offer = page
    .getByRole("region", { name: "Featured services" })
    .getByRole("article")
    .first();
  await expect(offer).toBeInViewport({ ratio: 0.25 });
  const cardWidth = await offer.evaluate((card) => card.clientWidth);
  const imageWidth = await offer
    .locator("img")
    .evaluate((image) => image.clientWidth);
  expect(imageWidth).toBe(cardWidth);
  await expect(
    page
      .getByRole("region", { name: "Browse by category" })
      .getByRole("link", { name: "Design & Creative" }),
  ).toBeInViewport();
});

test("workspace navigation works by keyboard at 320px and marks the current page", async ({
  page,
  context,
  baseURL,
}) => {
  await page.goto("/workspace");
  await context.addCookies([
    { name: "relay-demo-persona", value: "ava", url: baseURL ?? page.url() },
  ]);
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto("/workspace/buying");
  const menu = page.getByText("Workspace navigation", { exact: true });
  await menu.press("Enter");
  const nav = page.getByRole("navigation", { name: "Workspace navigation" });
  await expect(
    nav.getByRole("link", { name: "Buying", exact: true }),
  ).toHaveAttribute("aria-current", "page");
  await nav.getByRole("link", { name: "Selling", exact: true }).press("Enter");
  await expect(
    page.getByRole("heading", { name: "Seller dashboard", level: 1 }),
  ).toBeVisible();
  await menu.press("Enter");
  await expect(
    nav.getByRole("link", { name: "Selling", exact: true }),
  ).toHaveAttribute("aria-current", "page");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

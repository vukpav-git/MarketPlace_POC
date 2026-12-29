import { expect, test } from "@playwright/test";

test("homepage seller discovery opens illustrated storefronts with distinct palettes", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page
    .getByRole("region", { name: "Meet the sellers" })
    .getByRole("link", { name: /Nina Petrović/i })
    .click();
  await expect(
    page.getByRole("heading", { name: "Nina Petrović" }),
  ).toBeVisible();
  await expect(
    page
      .getByRole("region", { name: "Buyer feedback" })
      .getByText("Demo review")
      .first(),
  ).toBeVisible();
  await expect
    .poll(() =>
      page
        .locator(".seller-storefront-art img")
        .evaluate((img: HTMLImageElement) => img.naturalWidth),
    )
    .toBeGreaterThan(0);
  const palette = () =>
    page
      .locator(".seller-public-hero")
      .evaluate((element) =>
        getComputedStyle(element).getPropertyValue("--seller-shade"),
      );
  const nina = await palette();
  await page.goto("/providers/maya");
  expect(await palette()).not.toBe(nina);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("a seller selects a paid plan, confirms the receipt and posts an offer", async ({
  page,
}) => {
  await page.goto("/plans");
  await page.getByRole("link", { name: "Choose Gold" }).click();
  await page.getByLabel("Demo profile").selectOption("leo");
  await page.getByRole("button", { name: /switch profile/i }).click();
  await expect(
    page.getByRole("heading", { name: "Confirm Gold plan" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Pay $50 in simulation" }).click();
  await expect(page.getByRole("status")).toHaveText(
    "Gold is active. Your simulated receipt is below.",
  );
  await expect(page.getByText("Gold", { exact: true }).first()).toBeVisible();
  await page
    .getByRole("link", { name: "Seller dashboard", exact: true })
    .click();
  await page.getByRole("link", { name: "Post an offer" }).click();
  await page.getByLabel("Service title").fill("Seller dashboard launch audit");
  await page
    .getByLabel("Description")
    .fill(
      "A thorough audit of your launch site with a prioritized action list.",
    );
  await page.getByLabel("Total price (USD)").fill("140");
  await page.getByRole("button", { name: "Publish service" }).click();
  await expect(page.getByRole("status")).toHaveText(
    "Your service is now published.",
  );
});

test("seller history is private and buyer purchase details omit seller earnings", async ({
  page,
}) => {
  await page.goto("/workspace");
  await page.getByLabel("Demo profile").selectOption("leo");
  await page.getByRole("button", { name: /enter workspace/i }).click();
  await page
    .getByRole("link", { name: "Seller dashboard", exact: true })
    .click();
  await page.getByRole("link", { name: "Selling history" }).click();
  await expect(
    page.getByRole("heading", { name: "Selling history" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Completed", exact: true }).click();
  await page.getByRole("link", { name: "View order" }).first().click();
  await expect(page.getByText("Seller share", { exact: true })).toBeVisible();

  await page.goto("/workspace");
  await page.getByLabel("Demo profile").selectOption("ava");
  await page.getByRole("button", { name: /switch profile/i }).click();
  await page
    .locator("#order-demo-sale-leo-completed")
    .getByRole("link", { name: "Order details" })
    .click();
  await expect(
    page.getByRole("heading", {
      name: "Build a fast, modern product website",
      level: 1,
    }),
  ).toBeVisible();
  await expect(page.getByText("Seller share", { exact: true })).toHaveCount(0);
  const unauthorized = await page.goto(
    "/workspace/orders/demo-sale-leo-cancelled",
  );
  expect(unauthorized?.status()).toBe(404);
});

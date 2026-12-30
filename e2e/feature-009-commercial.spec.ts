import { expect, test } from "@playwright/test";

test("seller plans distinguish the current plan and compare the real seller share", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 840 });
  await page.goto("/plans");
  await expect(page.getByRole("link", { name: "Choose Gold" })).toBeVisible();
  await expect(page.getByText("Current plan", { exact: true })).toHaveCount(0);

  const platinum = page.getByRole("article").filter({
    has: page.getByRole("heading", { name: "Platinum", exact: true }),
  });
  await expect(platinum.getByText("Lowest commission")).toBeVisible();
  await expect(
    platinum.getByRole("meter", { name: "Seller share" }),
  ).toHaveAttribute("value", "80");

  await page.goto("/workspace");
  await page.getByLabel("Demo profile").selectOption("nina");
  await page.getByRole("button", { name: "Enter workspace" }).click();
  await expect(
    page.getByRole("heading", { name: /Nina Petrović.*workspace/ }),
  ).toBeVisible();
  await page.goto("/plans");
  const gold = page.getByRole("article").filter({
    has: page.getByRole("heading", { name: "Gold", exact: true }),
  });
  await expect(gold.getByText("Current plan", { exact: true })).toBeVisible();
  await expect(gold.getByRole("link", { name: "Choose Gold" })).toHaveCount(0);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("seller dashboard manages owned offers without leaving the dashboard", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/workspace");
  await page.getByLabel("Demo profile").selectOption("nina");
  await page.getByRole("button", { name: "Enter workspace" }).click();
  await expect(
    page.getByRole("heading", { name: /Nina Petrović.*workspace/ }),
  ).toBeVisible();
  await page.goto("/workspace/selling");
  const offers = page.getByRole("region", { name: "My offers" });
  const fixed = offers.getByRole("article").filter({
    has: page.getByRole("link", { name: "Design a scalable design system" }),
  });
  const auction = offers.getByRole("article").filter({
    has: page.getByRole("link", {
      name: "Review a portfolio for accessibility",
    }),
  });
  await expect(auction).toContainText("Auction open");
  await expect(auction.getByRole("button", { name: "Pause" })).toHaveCount(0);
  await expect(offers).not.toContainText(
    "Build a fast, modern product website",
  );

  await fixed.getByRole("button", { name: "Pause" }).click();
  await expect(page).toHaveURL(/\/workspace\/selling\?notice=listing#offers$/);
  await expect(page.getByRole("status")).toHaveText(
    "Listing availability updated.",
  );
  await expect(fixed.getByText("Paused", { exact: true })).toBeVisible();
  await fixed.getByRole("button", { name: "Reactivate" }).click();
  await expect(fixed.getByText("Active", { exact: true })).toBeVisible();
  await expect(page.getByRole("region", { name: "Your plan" })).toContainText(
    "Gold",
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

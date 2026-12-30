import { expect, test } from "@playwright/test";

test("buyer registration from a service returns there after MFA", async ({
  page,
}) => {
  await page.goto("/services/design-system");
  await page.getByRole("link", { name: "Create an account" }).click();
  await expect(
    page.getByRole("heading", { name: "Create an account" }),
  ).toBeVisible();
  await page.getByLabel("Display name").fill("Jordan Buyer");
  await page.getByLabel("Email").fill("jordan003@example.test");
  await page
    .getByLabel("Password", { exact: true })
    .fill("test-buyer-registration");
  await page.getByRole("button", { name: "Create account" }).click();
  const code = await page.getByLabel("Test code").textContent();
  await page.getByLabel("Verification code").fill(code ?? "");
  await page.getByRole("button", { name: "Verify sign-in" }).click();
  await expect(page).toHaveURL(/\/services\/design-system$/);
  await expect(
    page.getByRole("button", { name: "Simulate checkout" }),
  ).toBeVisible();
  await expect(page.getByText("Demo review", { exact: true })).toHaveCount(2);
});

test("a demo buyer can post one public review on their completed purchase", async ({
  page,
}) => {
  await page.goto("/workspace");
  await page.getByLabel("Demo profile").selectOption("ava");
  await page.getByRole("button", { name: "Enter workspace" }).click();
  const order = page.locator("#order-demo-seo");
  await order.getByRole("link", { name: "Write a review" }).click();
  await page.getByLabel("Rating").selectOption("5");
  await page
    .getByLabel("Review description")
    .fill("Useful priorities and clear recommendations.");
  await page.getByRole("button", { name: "Post review" }).click();
  await expect(page.getByRole("status")).toHaveText("Your review was posted.");
  await expect(order.getByRole("link", { name: "Write a review" })).toHaveCount(
    0,
  );
  await order.getByRole("link", { name: "View review" }).click();
  const review = page
    .getByRole("region", { name: "Buyer reviews" })
    .getByRole("listitem")
    .filter({ hasText: "Useful priorities and clear recommendations." });
  await expect(review.getByText("5 out of 5", { exact: true })).toBeVisible();
});

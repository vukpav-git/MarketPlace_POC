import { expect, test } from "@playwright/test";

test("a buyer follows personal bids, purchases and scores from their dashboard", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/workspace/buying");
  await page.getByLabel("Demo profile").selectOption("ava");
  await page.getByRole("button", { name: /switch profile/i }).click();
  await expect(
    page.getByRole("heading", { name: "Buyer dashboard" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "My bids", exact: true }).click();
  const accessibility = page
    .getByRole("article")
    .filter({ hasText: "Review a portfolio for accessibility" });
  await expect(accessibility).toContainText("Outbid");
  await expect(accessibility).toContainText("$100");
  await expect(accessibility).toContainText("$110");
  await accessibility.getByText("My bid history", { exact: true }).click();
  await expect(accessibility.getByText("$90", { exact: true })).toBeVisible();
  await expect(
    page
      .getByRole("article")
      .filter({ hasText: "Plan the edit for a short product video" }),
  ).toContainText("You won");

  await page
    .getByRole("link", { name: "Purchase history", exact: true })
    .click();
  await page.getByRole("link", { name: "Delivered", exact: true }).click();
  const language = page
    .getByRole("article")
    .filter({ hasText: "Practice conversational Mandarin" });
  await language.getByRole("button", { name: "Accept delivery" }).click();
  await expect(page.getByRole("status")).toHaveText("Purchase updated.");
  await page
    .getByRole("article")
    .filter({ hasText: "Practice conversational Mandarin" })
    .getByRole("link", { name: "Write a review" })
    .click();
  await page.getByLabel("Rating").selectOption("5");
  await page
    .getByLabel("Review description")
    .fill("Clear conversation exercises and useful practice notes.");
  await page.getByRole("button", { name: "Post review" }).click();
  await expect(page.getByRole("heading", { name: "My reviews" })).toBeVisible();
  await expect(page.getByRole("status")).toHaveText("Your review was posted.");
  await expect(
    page.getByText("Clear conversation exercises and useful practice notes."),
  ).toBeVisible();
  const scores = (await page.locator("article .pill").allTextContents()).map(
    (score) => Number(score.split(" / ")[0]),
  );
  const average = (
    scores.reduce((total, score) => total + score, 0) / scores.length
  ).toFixed(1);
  await expect(page.getByRole("definition").first()).toHaveText(
    average + " / 5",
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);

  await page.goto("/workspace/buying/purchases?status=cancelled");
  await expect(
    page.getByText("Edit a polished product launch video"),
  ).toBeVisible();
  await page.getByRole("link", { name: "Order details" }).click();
  await expect(
    page.getByRole("heading", { name: "Edit a polished product launch video" }),
  ).toBeVisible();
});

test("a registered buyer saves a test card, uses it at checkout and removes it", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/workspace/buying");
  await page.getByRole("link", { name: "Create buyer account" }).click();
  await page.getByLabel("Display name").fill("Taylor Buyer");
  await page.getByLabel("Email").fill("taylor-wallet@example.test");
  await page.getByLabel("Password").fill("local-demo-password-008");
  await page.getByRole("button", { name: "Create account" }).click();
  await page
    .getByLabel("Verification code")
    .fill((await page.getByLabel("Test code").innerText()).trim());
  await page.getByRole("button", { name: "Verify sign-in" }).click();
  await expect(
    page.getByRole("heading", { name: "Buyer dashboard" }),
  ).toBeVisible();
  await page
    .getByRole("link", { name: "Payment methods", exact: true })
    .click();
  await page
    .getByRole("combobox", { name: "Test card", exact: true })
    .selectOption("mastercard");
  await page.getByRole("button", { name: "Save test card" }).click();
  await expect(page.getByRole("article")).toContainText("Default");
  await page.goto("/services/design-system");
  await expect(
    page
      .getByRole("combobox", { name: "Saved payment method" })
      .locator("option:checked"),
  ).toHaveText("Mastercard ending in 4444");
  await page.getByRole("button", { name: "Simulate checkout" }).click();
  await page.getByRole("link", { name: "Order details" }).click();
  await expect(
    page.getByText(/Local simulation · Mastercard ending in 4444/),
  ).toBeVisible();
  await page.getByRole("link", { name: "Back to purchases" }).click();
  await page
    .getByRole("link", { name: "Payment methods", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Remove Mastercard ending in 4444" })
    .click();
  await expect(page.getByText("No saved payment methods.")).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

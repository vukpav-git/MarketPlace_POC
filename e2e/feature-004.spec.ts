import { expect, test, type Page } from "@playwright/test";

async function choose(page: Page, id: string) {
  await page.getByLabel("Demo profile").selectOption(id);
  await page
    .getByRole("button", { name: /enter workspace|switch profile/i })
    .click();
}

test("seller publishes an auction and buyer places a valid bid", async ({
  page,
}) => {
  await page.goto("/workspace");
  await choose(page, "nina");
  await page.getByRole("link", { name: "Publish a service" }).click();
  await page.getByLabel("Pricing type").selectOption("auction");
  await page
    .getByLabel("Service title")
    .fill("Browser auction for architecture review");
  await page
    .getByLabel("Description")
    .fill(
      "An independent review of a small web product and a written assessment.",
    );
  await page.getByLabel("Minimum selling price (USD)").fill("100");
  await page.getByRole("button", { name: "Publish service" }).click();
  await expect(page.getByRole("status")).toHaveText(
    "Your service is now published.",
  );
  await choose(page, "leo");
  await page.getByRole("link", { name: "Explore services" }).click();
  await page
    .getByRole("link", { name: "Browser auction for architecture review" })
    .click();
  await expect(
    page.getByText("Minimum selling price", { exact: true }),
  ).toBeVisible();
  await page.getByLabel("Your bid (USD)").fill("120");
  await page.getByRole("button", { name: "Place bid" }).click();
  await expect(page.getByRole("status")).toHaveText("Your bid was accepted.");
  await expect(page.getByText("You have the highest bid.")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Simulate checkout" }),
  ).toHaveCount(0);
});

test("only the winning buyer can claim the ended demo auction", async ({
  page,
}) => {
  await page.goto("/workspace");
  await choose(page, "leo");
  const bid = page
    .getByRole("article")
    .filter({ hasText: "Plan the edit for a short product video" });
  await expect(bid).toContainText("Auction ended");
  await bid.getByRole("link", { name: "View auction" }).click();
  await expect(
    page.getByRole("button", { name: "Claim with simulated payment" }),
  ).toHaveCount(0);

  await page.goto("/workspace");
  await choose(page, "ava");
  await expect(bid).toContainText("You won");
  await bid.getByRole("link", { name: "View auction" }).click();
  await page
    .getByRole("button", { name: "Claim with simulated payment" })
    .click();
  await expect(page.getByRole("status")).toHaveText(
    "Auction claimed. Your order is active.",
  );
  const order = page
    .getByRole("article")
    .filter({ hasText: "Plan the edit for a short product video" })
    .filter({ hasText: "Purchase" });
  await expect(order).toContainText("$145");
});

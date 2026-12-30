import { expect, test, type Page } from "@playwright/test";

async function profile(page: Page, id: string) {
  await page.getByLabel("Demo profile").selectOption(id);
  await page
    .getByRole("button", { name: /enter workspace|switch profile/i })
    .click();
}

test("desktop buyer checks out, seller delivers and buyer accepts", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByLabel("Search services").fill("workflow");
  await page.getByRole("button", { name: "Search" }).click();
  await expect(
    page.getByRole("heading", { name: "Results for “workflow”" }),
  ).toBeVisible();
  await page
    .getByRole("link", { name: "Build an AI workflow for your business" })
    .click();
  await page.getByRole("link", { name: "Choose a demo buyer" }).click();
  await profile(page, "ava");
  await expect(
    page.getByRole("heading", {
      name: "Build an AI workflow for your business",
    }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Simulate checkout" }).click();
  await expect(page.getByRole("status")).toHaveText(
    "Demo payment accepted. Your order is active.",
  );
  await profile(page, "maya");
  const order = page
    .locator("article")
    .filter({
      has: page.getByRole("heading", {
        name: "Build an AI workflow for your business",
      }),
    })
    .filter({ has: page.getByRole("button", { name: "Mark delivered" }) });
  const financials = order.locator(".order-total");
  await expect(financials).toContainText("$496 seller share");
  await expect(financials).toContainText("$124 fee");
  const id = await order.getAttribute("id");
  await order.getByRole("button", { name: "Mark delivered" }).click();
  await profile(page, "ava");
  const purchase = page.locator("#" + id);
  await purchase.getByRole("button", { name: "Accept delivery" }).click();
  await expect(purchase.getByText("completed", { exact: true })).toBeVisible();
});

test("desktop seller publishes and pauses a service", async ({
  page,
  request,
}) => {
  await page.goto("/workspace");
  await profile(page, "nina");
  await page.getByRole("link", { name: "Publish a service" }).click();
  await page.getByLabel("Service title").fill("Accessibility design review");
  await page.getByLabel("Category").selectOption("design");
  await page
    .getByLabel("Description")
    .fill(
      "Review a product interface and get a prioritized list of accessibility improvements.",
    );
  await page.getByLabel("Total price (USD)").fill("475");
  await page.getByRole("button", { name: "Publish service" }).click();
  await expect(page.getByRole("status")).toHaveText(
    "Your service is now published.",
  );
  const response = await request.get(
    "/api/v1/services?q=accessibility+design+review",
  );
  expect(response.ok()).toBeTruthy();
  const body: { services: Array<{ title: string }> } = await response.json();
  expect(body.services.map((item) => item.title)).toEqual([
    "Accessibility design review",
    "Review a portfolio for accessibility",
  ]);
  await page
    .locator("article")
    .filter({ hasText: "Accessibility design review" })
    .getByRole("button", { name: "Pause" })
    .click();
  const paused = await request.get(
    "/api/v1/services?q=accessibility+design+review",
  );
  const remaining: typeof body = await paused.json();
  expect(remaining.services.map((item) => item.title)).toEqual([
    "Review a portfolio for accessibility",
  ]);
  await page
    .locator("article")
    .filter({ hasText: "Accessibility design review" })
    .getByRole("button", { name: "Reactivate" })
    .click();
  await expect(page.getByRole("status")).toHaveText(
    "Listing availability updated.",
  );
});

test.describe("mobile", () => {
  test.use({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });

  test("catalog and session package work in a narrow viewport", async ({
    page,
  }) => {
    await page.goto("/");
    const noOverflow = () =>
      page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      );
    expect(await noOverflow()).toBe(true);
    await page.getByRole("link", { name: "Learning & Coaching" }).click();
    await expect(
      page.getByRole("heading", { name: "Learning & Coaching" }),
    ).toBeVisible();
    await page
      .getByRole("link", { name: "Learn guitar over eight private sessions" })
      .click();
    await expect(page.getByText("8 sessions included")).toBeVisible();
    expect(await noOverflow()).toBe(true);
    await page.getByRole("link", { name: "Workspace", exact: true }).click();
    await profile(page, "sam");
    await expect(page.getByText("3 of 8 sessions completed")).toBeVisible();
    await page.getByRole("button", { name: "Record session" }).click();
    await expect(page.getByText("4 of 8 sessions completed")).toBeVisible();
    expect(await noOverflow()).toBe(true);
  });
});

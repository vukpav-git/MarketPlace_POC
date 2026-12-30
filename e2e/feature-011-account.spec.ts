import { expect, test } from "@playwright/test";

test("one account opened from home can buy and sell and stays visible across the site", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const header = page.getByRole("banner");
  await expect(header.getByText("Signed in as", { exact: false })).toHaveCount(
    0,
  );
  await header.getByRole("link", { name: "Sign in", exact: true }).click();
  await page.getByRole("link", { name: "Create an account" }).click();
  await page.getByLabel("Display name").fill("Alex Unified");
  await page.getByLabel("Email").fill("alex011@example.test");
  await page
    .getByLabel("Password", { exact: true })
    .fill("example-account-011");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(
    page.getByRole("heading", { name: "Verify your sign-in" }),
  ).toBeVisible();
  await expect(
    header.getByRole("link", { name: "Sign in", exact: true }),
  ).toBeVisible();
  await page
    .getByLabel("Verification code")
    .fill((await page.getByLabel("Test code").innerText()).trim());
  await page.getByRole("button", { name: "Verify sign-in" }).click();
  await expect(page).toHaveURL(/\/account$/);
  await expect(header.getByText("Signed in as Alex Unified")).toBeVisible();

  const buying = page.getByRole("region", { name: "Buying" });
  const selling = page.getByRole("region", { name: "Selling" });
  await expect(
    buying.getByRole("link", { name: "Purchase history" }),
  ).toBeVisible();
  await page
    .getByRole("navigation", { name: "Account activity" })
    .getByRole("link", { name: "Selling" })
    .click();
  await expect(page).toHaveURL(/\/account#selling$/);
  await selling.getByRole("link", { name: "Post an offer" }).click();
  await page.getByLabel("Service title").fill("Review your product onboarding");
  await page
    .getByLabel("Description")
    .fill(
      "I will review your onboarding flow and share actionable priorities.",
    );
  await page.getByLabel("Total price (USD)").fill("120");
  await page.getByRole("button", { name: "Publish service" }).click();
  await expect(page.getByRole("status")).toHaveText(
    "Your service is now published.",
  );

  await page.goto("/services/design-system");
  await page.getByRole("button", { name: "Simulate checkout" }).click();
  await expect(page.getByRole("status")).toContainText("Your order is active.");
  await page.goto("/");
  await expect(header.getByText("Signed in as Alex Unified")).toBeVisible();
  await header.getByTitle("Notifications", { exact: true }).click();
  await expect(
    header
      .getByRole("region", { name: "Notifications" })
      .getByText("Purchase placed"),
  ).toBeVisible();
  await expect(
    header.getByRole("link", { name: "Sign in", exact: true }),
  ).toHaveCount(0);
  await header.getByRole("link", { name: "My account" }).click();
  await expect(buying.getByRole("definition").first()).toHaveText("1");
  await expect(selling.getByRole("definition").first()).toHaveText("1");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(
    page.getByRole("heading", { name: "Sign in", exact: true }),
  ).toBeVisible();
  await page.goto("/");
  await expect(
    header.getByRole("link", { name: "Sign in", exact: true }),
  ).toBeVisible();
  await expect(header.getByRole("link", { name: "My account" })).toHaveCount(0);
  await page.setViewportSize({ width: 320, height: 844 });
  await header.getByRole("link", { name: "Sign in", exact: true }).click();
  await page.getByLabel("Email").fill("alex011@example.test");
  await page
    .getByLabel("Password", { exact: true })
    .fill("example-account-011");
  await page.getByRole("button", { name: "Continue" }).click();
  await page
    .getByLabel("Verification code")
    .fill((await page.getByLabel("Test code").innerText()).trim());
  await page.getByRole("button", { name: "Verify sign-in" }).click();
  await expect(buying.getByRole("definition").first()).toHaveText("1");
  await expect(selling.getByRole("definition").first()).toHaveText("1");
  const brand = await header
    .getByRole("link", { name: "Relay home" })
    .boundingBox();
  const account = await header
    .getByRole("link", { name: "My account" })
    .boundingBox();
  expect(brand).not.toBeNull();
  expect(account).not.toBeNull();
  expect(account!.y).toBeLessThan(brand!.y + brand!.height);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("a demo profile keeps the Workspace and public sign-in links", async ({
  page,
  context,
  baseURL,
}) => {
  await context.addCookies([
    {
      name: "relay-demo-persona",
      value: "ava",
      url: baseURL ?? "http://127.0.0.1:3411",
    },
  ]);
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto("/");
  const header = page.getByRole("banner");
  await expect(
    header.getByRole("link", { name: "Sign in", exact: true }),
  ).toBeVisible();
  await expect(
    header.getByRole("link", { name: "Workspace", exact: true }),
  ).toBeVisible();
  await expect(header.getByRole("link", { name: "My account" })).toHaveCount(0);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("seller entry and legacy buyer registration lead to the shared account form", async ({
  page,
}) => {
  await page.goto("/workspace/selling");
  await page.getByRole("link", { name: "Create an account" }).click();
  await expect(
    page.getByRole("heading", { name: "Create an account" }),
  ).toBeVisible();
  const url = new URL(page.url());
  expect(url.searchParams.get("returnTo")).toBe("/workspace/selling");
  await page.goto("/account?mode=buyer");
  await expect(
    page.getByRole("heading", { name: "Create an account" }),
  ).toBeVisible();
});

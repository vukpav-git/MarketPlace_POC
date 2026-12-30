import { expect, test } from "@playwright/test";

test("switching demo profiles signs in across Relay and changes the mobile activity feed", async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto("/workspace");
  await page.getByLabel("Demo profile").selectOption("ava");
  await page.getByRole("button", { name: "Enter workspace" }).click();
  const header = page.getByRole("banner");
  await expect(header.getByText("Signed in as Ava Morgan")).toBeVisible();
  const previousSession = (await context.cookies()).find(
    (cookie) => cookie.name === "relay-demo-session",
  )!;
  expect(previousSession.httpOnly).toBe(true);

  await page.goto("/");
  await page.reload();
  const bell = header.getByTitle("Notifications", { exact: true });
  await bell.focus();
  await bell.press("Enter");
  const activity = header.getByRole("region", { name: "Notifications" });
  await expect(activity.getByText("Needs attention")).toBeVisible();
  await expect(activity.getByText("You won an auction")).toBeVisible();
  await expect(activity.getByText("You were outbid")).toBeVisible();
  await expect(activity.getByText("Accept delivery")).toBeVisible();
  const panel = (await activity.boundingBox())!;
  expect(panel.x).toBeGreaterThanOrEqual(0);
  expect(panel.x + panel.width).toBeLessThanOrEqual(320);
  await bell.press("Escape");
  await expect(activity).toBeHidden();
  await expect(bell).toBeFocused();

  await header.getByRole("link", { name: "My account" }).click();
  await expect(page.getByRole("heading", { name: "My account" })).toBeVisible();
  await page.getByRole("link", { name: "Switch demo profile" }).click();
  await page.getByLabel("Demo profile").selectOption("sam");
  await page.getByRole("button", { name: "Switch profile" }).click();
  await expect(header.getByText("Signed in as Sam Rivera")).toBeVisible();
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await bell.click();
  await expect(activity.getByText("Record a session")).toBeVisible();
  await expect(activity.getByText("You won an auction")).toHaveCount(0);

  await header.getByRole("link", { name: "My account" }).click();
  await page.getByRole("button", { name: "Sign out" }).click();
  await context.addCookies([previousSession]);
  await page.goto("/");
  await expect(header.getByRole("link", { name: "Sign in" })).toBeVisible();
  await expect(bell).toHaveCount(0);
});

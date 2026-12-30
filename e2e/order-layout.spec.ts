import { expect, test } from "@playwright/test";

test("workspace orders align totals and leading actions across statuses", async ({
  page,
  context,
  baseURL,
}) => {
  await context.addCookies([
    { name: "relay-demo-persona", value: "sam", url: baseURL! },
  ]);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/workspace");
  const orders = page.getByRole("region", { name: "Orders", exact: true });
  const rows = orders.getByRole("article");
  expect(await rows.count()).toBeGreaterThan(3);
  const columns = await rows.evaluateAll((records) =>
    records.map((record) => ({
      total: Math.round(
        record.querySelector(".order-total > strong")!.getBoundingClientRect()
          .right,
      ),
      action: Math.round(
        record.querySelector(".row-actions > a")!.getBoundingClientRect().left,
      ),
    })),
  );
  expect(new Set(columns.map(({ total }) => total)).size).toBe(1);
  expect(new Set(columns.map(({ action }) => action)).size).toBe(1);

  await page.setViewportSize({ width: 320, height: 844 });
  const row = rows.filter({
    hasText: "Learn guitar over eight private sessions",
  });
  await expect(row.getByRole("link", { name: "Order details" })).toBeVisible();
  await expect(
    row.getByRole("button", { name: "Record session" }),
  ).toBeVisible();
  expect(
    await row.evaluate((element) => {
      const title = element.querySelector("h3")!.getBoundingClientRect();
      const actions = element
        .querySelector(".row-actions")!
        .getBoundingClientRect();
      return (
        actions.top >= title.bottom &&
        actions.right <= element.getBoundingClientRect().right
      );
    }),
  ).toBe(true);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("purchase history aligns totals and actions for mixed order states", async ({
  page,
  context,
  baseURL,
}) => {
  await context.addCookies([
    { name: "relay-demo-persona", value: "ava", url: baseURL! },
  ]);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/workspace/buying/purchases");
  const rows = page.getByRole("article");
  expect(await rows.count()).toBeGreaterThan(3);
  const actionStarts = await rows.evaluateAll((records) =>
    records.map((record) =>
      Math.round(
        record.querySelector(".row-actions > a")!.getBoundingClientRect().left,
      ),
    ),
  );
  expect(new Set(actionStarts).size).toBe(1);
});

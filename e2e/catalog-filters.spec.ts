import { expect, test } from "@playwright/test";

test("typing narrows services without submitting and preserves search focus", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const featured = page
    .getByRole("region", { name: "Featured services" })
    .getByRole("article");
  const initialCount = await featured.count();
  expect(initialCount).toBeGreaterThan(1);
  const search = page.getByRole("searchbox", { name: "Search services" });
  await search.pressSequentially("workflow");
  let results = page.getByRole("region", { name: "Results for “workflow”" });
  await expect(results.getByRole("article")).toHaveCount(1);
  await expect(
    results.getByRole("link", {
      name: "Build an AI workflow for your business",
    }),
  ).toBeVisible();
  await expect(search).toBeFocused();
  await search.fill("workflow AI");
  results = page.getByRole("region", { name: "Results for “workflow AI”" });
  await expect(results.getByRole("article")).toHaveCount(1);
  await search.fill("no-such-service");
  await expect(page.getByText("No services match your search.")).toBeVisible();
  await search.clear();
  await expect(featured).toHaveCount(initialCount);
});

test("mobile category filters combine, apply sort immediately and survive refresh", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/#services");
  await page.getByText("Categories", { exact: true }).click();
  const design = page.getByRole("checkbox", { name: "Design & Creative" });
  const development = page.getByRole("checkbox", { name: "Development" });
  await design.check();
  await development.check();
  const results = page.getByRole("region", {
    name: "All services",
    exact: true,
  });
  await expect(
    results.getByRole("link", { name: "Design a scalable design system" }),
  ).toBeVisible();
  await expect(
    results.getByRole("link", { name: "Build a fast, modern product website" }),
  ).toBeVisible();
  await expect(
    results.getByRole("link", {
      name: "Build an AI workflow for your business",
    }),
  ).toHaveCount(0);
  await page.getByLabel("Sort by").selectOption("price");
  await expect(
    results
      .getByRole("article")
      .first()
      .getByRole("link", { name: "Review a portfolio for accessibility" }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Apply" })).toHaveCount(0);
  expect(new URL(page.url()).searchParams.getAll("category")).toEqual([
    "development",
    "design",
  ]);
  await page.goBack();
  await expect(page.getByLabel("Sort by")).toHaveValue("");
  await page.goForward();
  await expect(page.getByLabel("Sort by")).toHaveValue("price");
  await page.reload();
  await page.getByText("Categories (2)", { exact: true }).click();
  await expect(design).toBeChecked();
  await expect(development).toBeChecked();
  await expect(page.getByLabel("Sort by")).toHaveValue("price");
  await expect(
    results.getByRole("link", { name: "Build a fast, modern product website" }),
  ).toBeVisible();
  await page
    .getByRole("searchbox", { name: "Search services" })
    .fill("website");
  const narrowed = page.getByRole("region", { name: "Results for “website”" });
  await expect(narrowed.getByRole("article")).toHaveCount(1);
  await page.getByText("Categories (2)", { exact: true }).click();
  await development.uncheck();
  await development.press("Escape");
  await expect(
    narrowed.getByText("No services match your search."),
  ).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(
    page.getByRole("region", { name: "Featured services" }),
  ).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
});

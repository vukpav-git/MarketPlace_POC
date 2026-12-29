import { expect, test } from "@playwright/test";

test("the editorial homepage renders original artwork and links to auctions and selling", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  await expect(
    page.getByRole("heading", { level: 1, name: "Make good work happen." }),
  ).toBeVisible();
  const hero = page.getByTestId("landing-hero-art");
  await expect
    .poll(() =>
      hero.evaluate(
        (img: HTMLImageElement) => img.complete && img.naturalWidth > 0,
      ),
    )
    .toBe(true);
  const categories = page.getByRole("region", { name: "Browse by category" });
  await expect(categories.getByRole("link")).toHaveCount(7);
  const thumbnails = categories.locator("img");
  await expect(thumbnails).toHaveCount(6);
  for (const thumbnail of await thumbnails.all()) {
    await thumbnail.scrollIntoViewIfNeeded();
    await expect
      .poll(() =>
        thumbnail.evaluate(
          (img: HTMLImageElement) => img.complete && img.naturalWidth > 0,
        ),
      )
      .toBe(true);
  }
  const auctions = page.getByRole("region", { name: "Bid on a service" });
  await expect(
    auctions.getByRole("link", {
      name: "Review a portfolio for accessibility",
    }),
  ).toHaveAttribute("href", "/services/auction-accessibility");
  await page.getByRole("link", { name: "Publish a service" }).click();
  await expect(page).toHaveURL(/\/workspace$/);
});

test("mobile landing keeps search and image-led categories usable", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const hasOverflow = () =>
    page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  expect(await hasOverflow()).toBe(false);
  const categories = page.getByRole("region", { name: "Browse by category" });
  await categories
    .getByRole("link", { name: "Design & Creative", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Design & Creative", exact: true }),
  ).toBeVisible();
  expect(await hasOverflow()).toBe(false);
  await page.getByLabel("Search services").fill("workflow");
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Results for “workflow”" }),
  ).toBeVisible();
  expect(await hasOverflow()).toBe(false);
});

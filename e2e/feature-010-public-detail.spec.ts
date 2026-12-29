import { expect, test } from "@playwright/test";

test("narrow service details put booking ahead of the overview in reading and visual order", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto("/services/design-system");

  const booking = page.getByRole("complementary", {
    name: "Book this service",
  });
  const overview = page.getByRole("region", { name: "About this service" });
  const checkout = booking.getByRole("link", { name: "Choose a demo buyer" });
  await expect(checkout).toBeInViewport();
  await expect(booking.getByText("Total service price in USD")).toBeVisible();
  expect((await booking.boundingBox())!.y).toBeLessThan(
    (await overview.boundingBox())!.y,
  );
  expect(
    await booking.evaluate((element) =>
      Boolean(
        element.compareDocumentPosition(
          document.querySelector("#service-overview")!,
        ) & Node.DOCUMENT_POSITION_FOLLOWING,
      ),
    ),
  ).toBe(true);

  await page.getByRole("link", { name: "Buyer reviews" }).focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#reviews$/);
  await expect(
    page.getByRole("region", { name: "Buyer reviews" }),
  ).toBeInViewport();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);

  await checkout.click();
  await page.getByLabel("Demo profile").selectOption("ava");
  await page.getByRole("button", { name: "Switch profile" }).click();
  await expect(booking.getByLabel("Saved payment method")).toBeVisible();
  await expect(
    booking.getByRole("button", { name: "Simulate checkout" }),
  ).toBeInViewport();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
});

test("auction and storefront navigation retain accurate states and real destinations", async ({
  page,
}) => {
  await page.goto("/services/auction-accessibility");
  const auction = page.getByRole("complementary", { name: "Auction details" });
  await expect(auction.getByText("Bidding open")).toBeVisible();
  await expect(auction.getByText("Highest bid")).toBeVisible();
  await expect(auction.getByText("Minimum selling price")).toBeVisible();

  await page.goto("/providers/nina");
  const sections = page.getByRole("navigation", {
    name: "Storefront sections",
  });
  await sections.getByRole("link", { name: "Active offers" }).click();
  await expect(page).toHaveURL(/#seller-offers$/);
  await expect(
    page.getByRole("region", { name: "Active offers" }).getByRole("link", {
      name: "Design a scalable design system",
    }),
  ).toBeVisible();
  await sections.getByRole("link", { name: "Buyer feedback" }).click();
  await expect(page).toHaveURL(/#seller-feedback-heading$/);
  await expect(
    page.getByRole("region", { name: "Buyer feedback" }),
  ).toBeVisible();
});

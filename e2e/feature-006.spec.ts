import { expect, test } from "@playwright/test";

test("visitors can discover a seller's rating, jobs sold, skills and active offers", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const service = page
    .getByRole("article")
    .filter({ hasText: "Design a scalable design system" });
  await service
    .getByRole("link", { name: "Nina Petrović", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Nina Petrović" }),
  ).toBeVisible();
  await expect(
    page.getByText("4.5 / 5", { exact: true }).first(),
  ).toBeVisible();
  await expect(page.getByText("Jobs sold", { exact: true })).toBeVisible();
  await expect(
    page
      .getByRole("region", { name: "Skills" })
      .getByText("Figma", { exact: true }),
  ).toBeVisible();
  await expect(
    page
      .getByRole("region", { name: "Active offers" })
      .getByRole("link", { name: "Design a scalable design system" }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.goto("/providers/sam");
  await expect(
    page
      .getByRole("region", { name: "Active offers" })
      .getByText("Plan the edit for a short product video"),
  ).toHaveCount(0);
});

test("the workspace saves skills and introduction for the active seller only", async ({
  page,
}) => {
  await page.goto("/workspace");
  await page.getByLabel("Demo profile").selectOption("nina");
  await page.getByRole("button", { name: /enter workspace/i }).click();
  await page.getByRole("link", { name: "Edit seller profile" }).click();
  await page
    .getByLabel("Public introduction")
    .fill("I help teams make complex products easier to use.");
  await page
    .getByLabel("Skills")
    .fill("Interaction design, Prototyping, interaction design");
  await page.getByRole("button", { name: "Save profile" }).click();
  await expect(page.getByRole("status")).toHaveText(
    "Your public profile was updated.",
  );
  await page.getByRole("link", { name: "View public profile" }).click();
  await expect(page).toHaveURL(/\/providers\/nina$/);
  await expect(
    page.getByText("I help teams make complex products easier to use."),
  ).toBeVisible();
  await expect(
    page
      .getByRole("region", { name: "Skills" })
      .getByText("Interaction design", { exact: true }),
  ).toHaveCount(1);
  await page.reload();
  await expect(page.getByText("Prototyping", { exact: true })).toBeVisible();
  await page.goto("/providers/maya");
  await expect(
    page.getByText("Interaction design", { exact: true }),
  ).toHaveCount(0);
});

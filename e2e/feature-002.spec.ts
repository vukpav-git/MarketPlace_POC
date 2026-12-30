import { expect, test } from "@playwright/test";

test("sandbox webhook routes reject oversized requests and unsigned Stripe deliveries", async ({
  request,
}) => {
  const endpoint = "/api/v1/payments/webhooks/stripe";
  const oversized = await request.post(endpoint, {
    data: " ".repeat(256 * 1024 + 1),
  });
  expect(oversized.status()).toBe(413);
  const unsigned = await request.post(endpoint, { data: {} });
  expect(unsigned.status()).toBe(400);
});

test("registers with simulated MFA and completes a scoped agent listing journey", async ({
  page,
  context,
  request,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/account?mode=register");
  await page.getByLabel("Display name").fill("Feature Buyer");
  await page.getByLabel("Email").fill("features@example.test");
  await page
    .getByLabel("Password", { exact: true })
    .fill("example-feature-password");
  await page.getByRole("button", { name: "Create account" }).click();
  const code = await page.getByLabel("Test code").textContent();
  await page.getByLabel("Verification code").fill(code ?? "");
  await page.getByRole("button", { name: "Verify sign-in" }).click();
  await expect(page.getByRole("heading", { name: "My account" })).toBeVisible();
  await page.getByRole("link", { name: "Agent tokens" }).click();
  await page.getByLabel("Token name").fill("Test publisher");
  for (const scope of [
    "read",
    "create",
    "update",
    "publish",
    "pause",
    "archive",
  ]) {
    await page.getByLabel("services:" + scope, { exact: true }).check();
  }
  await page
    .getByLabel("Confirm account password")
    .fill("example-feature-password");
  await page.getByRole("button", { name: "Create token" }).click();
  const token = await page.getByTestId("agent-token").textContent();
  expect(token).toMatch(/^[\w-]{43}$/);
  await page.getByRole("button", { name: "Copy token", exact: true }).click();
  await expect(page.getByText("Token copied.", { exact: true })).toBeVisible();
  const path = "/api/v1/seller/services";
  const headers = {
    Authorization: "Bearer " + token,
    "Idempotency-Key": "feature002",
  };
  const data = {
    title: "Agent authored offering",
    description:
      "A long enough description for the marketplace service listing.",
    category: "design",
    model: "Fixed price",
    price: 3500,
    days: 5,
    capacity: 1,
    sessions: 0,
  };
  expect((await request.get(path)).status()).toBe(401);
  const response = await request.post(path, { headers, data });
  expect(response.status(), await response.text()).toBe(201);
  const first = (await response.json()) as {
    service: { id: string; state: string };
  };
  const listing = path + "/" + first.service.id;
  expect(first.service.state).toBe("draft");
  expect(await (await request.post(path, { headers, data })).json()).toEqual(
    first,
  );
  expect(
    (
      await request.post(path, { headers, data: { ...data, price: 4500 } })
    ).status(),
  ).toBe(409);
  expect(
    (
      await request.patch(listing, { headers, data: { ...data, price: 4500 } })
    ).status(),
  ).toBe(200);
  expect(
    (await request.post(path + "/workflow/publish", { headers })).status(),
  ).toBe(404);
  expect(
    (await request.post(listing + "/publish", { headers })).ok(),
  ).toBeTruthy();
  const catalog = await request.get(
    "/api/v1/services?q=Agent+authored+offering",
  );
  expect(await catalog.text()).toContain(first.service.id);
  expect(
    (await request.post(listing + "/pause", { headers })).ok(),
  ).toBeTruthy();
  const paused = await request.get(
    "/api/v1/services?q=Agent+authored+offering",
  );
  expect(await paused.json()).toEqual({ services: [] });
  expect(
    (await request.post(listing + "/archive", { headers })).ok(),
  ).toBeTruthy();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Test publisher" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Revoke" }).click();
  expect((await request.get(path, { headers })).status()).toBe(403);
  await page.getByRole("link", { name: "Back to workspace" }).click();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(
    page.getByRole("heading", { name: "Sign in", exact: true }),
  ).toBeVisible();
  await page.getByLabel("Email").fill("features@example.test");
  await page
    .getByLabel("Password", { exact: true })
    .fill("example-feature-password");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(
    page.getByRole("heading", { name: "Verify your sign-in" }),
  ).toBeVisible();
});

import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:net";
import { fileURLToPath } from "node:url";
import { setTimeout as delay } from "node:timers/promises";
import { chromium } from "playwright";
import { Marketplace } from "../src/lib/sqlite.ts";

const revision = process.argv[2] ?? "after";
if (!/^[a-z0-9-]+$/.test(revision))
  throw new Error("Choose a phase such as before or after.");
const root = new URL("../", import.meta.url);
const folder = new URL(`.data/visual-qa/010/${revision}/`, root);
const runId = randomUUID();
const database = new URL(`.data/relay-e2e-${runId}.sqlite`, root);
const scanAccessibility = process.argv.includes("--accessibility");
const inspectPending = process.argv.includes("--pending");
const comparePhase = process.argv
  .find((arg) => arg.startsWith("--compare="))
  ?.slice("--compare=".length);
if (
  comparePhase &&
  (!/^[a-z0-9-]+$/.test(comparePhase) || comparePhase === revision)
)
  throw new Error(
    "Choose an existing comparison phase distinct from the current phase.",
  );

// This server has its own synthetic database and never connects to a provider.
async function fixture() {
  const market = new Marketplace(fileURLToPath(database));
  try {
    market.seed();
    const password = randomUUID();
    const buyer = await market.identity.register(
      "Visual QA Buyer",
      "visual-qa@example.test",
      password,
    );
    const signIn = market.identity.challenge(buyer);
    const account = market.identity.verify(
      signIn,
      market.identity.demoCode(signIn),
    );
    const mfa = market.identity.challenge(buyer);
    await market.identity.createToken(
      buyer,
      "Service editor",
      ["services:read", "services:update"],
      password,
    );
    market.setListingState("nina", "illustration", "paused");

    const pending = market.reserveSandbox(
      buyer,
      "workflow",
      "visual-pending",
      "stripe",
    );
    const paid = market.reserveSandbox(
      buyer,
      "launch-film",
      "visual-paid",
      "stripe",
    );
    const originalNow = Date.now;
    let expired;
    let review;
    try {
      Date.now = () => originalNow() - 3_600_000;
      expired = market.reserveSandbox(buyer, "seo", "visual-expired", "paypal");
      review = market.reserveSandbox(
        buyer,
        "language",
        "visual-review",
        "paypal",
      );
    } finally {
      Date.now = originalNow;
    }

    for (const payment of [pending, paid, expired, review]) {
      market.attachSandbox(
        payment.id,
        "visual-fixture-" + payment.id,
        "https://example.test/visual-sandbox",
      );
    }
    for (const payment of [paid, review]) {
      market.confirmSandbox(payment.id, {
        checkout: payment.id,
        reference: "visual-fixture-" + payment.id,
        cents: payment.total,
        currency: "USD",
      });
    }
    return {
      account,
      mfa,
      payments: {
        pending: pending.id,
        paid: paid.id,
        expired: expired.id,
        review: review.id,
      },
    };
  } finally {
    market.close();
  }
}

async function localPort() {
  const probe = createServer().listen(0, "127.0.0.1");
  await once(probe, "listening");
  const { port } = probe.address();
  await new Promise((resolve, reject) =>
    probe.close((error) => (error ? reject(error) : resolve())),
  );
  return port;
}

async function start() {
  const port = await localPort();
  const origin = `http://127.0.0.1:${port}`;
  const child = spawn(
    process.execPath,
    [
      "node_modules/next/dist/bin/next",
      "start",
      "--hostname",
      "127.0.0.1",
      "--port",
      String(port),
    ],
    {
      cwd: fileURLToPath(root),
      env: {
        ...process.env,
        NEXT_TELEMETRY_DISABLED: "1",
        RELAY_E2E: runId,
      },
      stdio: "ignore",
      windowsHide: true,
    },
  );
  const done = once(child, "exit");
  try {
    for (let attempt = 0; attempt < 80; attempt++) {
      if (child.exitCode !== null) break;
      try {
        const response = await fetch(origin, {
          signal: AbortSignal.timeout(750),
        });
        if (response.ok) return { origin, child, done };
      } catch {
        // The loopback server may still be starting.
      }
      await delay(250);
    }
    throw new Error(
      "The visual QA server failed to start. Run npm run build first.",
    );
  } catch (error) {
    child.kill();
    await done;
    throw error;
  }
}

const routes = [
  { name: "home", path: "/", anchor: true },
  {
    name: "service",
    path: "/services/design-system",
    profile: "ava",
    anchor: true,
  },
  { name: "seller-storefront", path: "/providers/nina" },
  { name: "plans", path: "/plans", anchor: true },
  { name: "sign-in", path: "/account" },
  { name: "mfa", path: "/account/verify", profile: "challenge" },
  { name: "agent-tokens", path: "/account/tokens", profile: "account" },
  { name: "workspace", path: "/workspace", profile: "ava" },
  { name: "buyer-dashboard", path: "/workspace/buying", profile: "ava" },
  { name: "bids", path: "/workspace/buying/bids", profile: "ava" },
  { name: "purchases", path: "/workspace/buying/purchases", profile: "ava" },
  { name: "reviews", path: "/workspace/buying/reviews", profile: "ava" },
  {
    name: "payment-methods",
    path: "/workspace/buying/payments",
    profile: "ava",
  },
  {
    name: "seller-dashboard",
    path: "/workspace/selling",
    profile: "leo",
    anchor: true,
  },
  { name: "selling-history", path: "/workspace/selling/sales", profile: "leo" },
  { name: "billing", path: "/workspace/selling/billing", profile: "nina" },
  {
    name: "plan-confirmation",
    path: "/workspace/selling/plans/Gold",
    profile: "leo",
  },
  { name: "publish-service", path: "/workspace/new", profile: "leo" },
  { name: "edit-profile", path: "/workspace/profile", profile: "nina" },
  {
    name: "order",
    path: "/workspace/orders/demo-sale-leo-completed",
    profile: "leo",
  },
  { name: "sandbox-pending", payment: "pending", profile: "account" },
  { name: "write-review", path: "/workspace/reviews/demo-seo", profile: "ava" },
  { name: "not-found", path: "/services/visual-qa-missing", status: 404 },
];

const states = [
  {
    name: "auction-open",
    path: "/services/auction-accessibility",
    profile: "ava",
  },
  { name: "auction-winner", path: "/services/auction-video", profile: "ava" },
  { name: "service-paused", path: "/services/illustration", profile: "nina" },
  { name: "service-paused-guest", path: "/services/illustration", status: 404 },
  { name: "plans-current", path: "/plans", profile: "nina" },
  { name: "registration", path: "/account?mode=buyer" },
  {
    name: "sign-in-error",
    path: "/account?error=Email+or+password+is+incorrect.",
  },
  { name: "workspace-guest", path: "/workspace" },
  {
    name: "purchases-completed",
    path: "/workspace/buying/purchases?status=completed",
    profile: "ava",
  },
  {
    name: "purchases-empty",
    path: "/workspace/buying/purchases?status=delivered",
    profile: "account",
  },
  { name: "bids-empty", path: "/workspace/buying/bids", profile: "account" },
  {
    name: "reviews-empty",
    path: "/workspace/buying/reviews",
    profile: "account",
  },
  {
    name: "payment-methods-empty",
    path: "/workspace/buying/payments",
    profile: "account",
  },
  {
    name: "order-buyer",
    path: "/workspace/orders/demo-sale-leo-completed",
    profile: "ava",
  },
  {
    name: "order-unavailable",
    path: "/workspace/orders/demo-sale-leo-completed",
    profile: "sam",
    status: 404,
  },
  { name: "sandbox-paid", payment: "paid", profile: "account" },
  { name: "sandbox-expired", payment: "expired", profile: "account" },
  { name: "sandbox-review", payment: "review", profile: "account" },
];

const scenarios = [
  {
    name: "desktop",
    width: 1440,
    height: 900,
    theme: "dark",
    entries: [...routes, ...states],
  },
  {
    name: "mobile",
    width: 390,
    height: 844,
    theme: "light",
    entries: [...routes, ...states],
  },
  {
    name: "desktop-light",
    width: 1440,
    height: 900,
    theme: "light",
    entries: routes.filter(({ anchor }) => anchor),
  },
  {
    name: "mobile-dark",
    width: 390,
    height: 844,
    theme: "dark",
    entries: routes.filter(({ anchor }) => anchor),
  },
  {
    name: "wide",
    width: 1920,
    height: 1080,
    theme: "dark",
    entries: routes.filter(({ anchor }) => anchor),
  },
  {
    name: "tablet",
    width: 768,
    height: 1024,
    theme: "light",
    entries: routes.filter(({ anchor }) => anchor),
  },
  { name: "narrow", width: 320, height: 844, theme: "dark", entries: routes },
  {
    name: "reflow",
    width: 720,
    height: 450,
    deviceScaleFactor: 2,
    theme: "dark",
    entries: routes.filter(({ anchor }) => anchor),
  },
];

async function scanPage(page) {
  await page.addScriptTag({
    path: fileURLToPath(import.meta.resolve("axe-core/axe.min.js")),
  });
  return page.evaluate(async () => {
    const { violations, incomplete } = await window.axe.run({
      runOnly: {
        type: "tag",
        values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
      },
    });
    return {
      violations: violations.map(({ id, impact, nodes }) => ({
        rule: id,
        impact,
        targets: nodes.map((node) => node.target),
      })),
      manualReview: incomplete.map((rule) => rule.id),
    };
  });
}

async function capturePendingCheckout(page, context, origin, target) {
  await context.addCookies([
    {
      name: "relay-demo-persona",
      value: "ava",
      url: origin,
      httpOnly: true,
      sameSite: "Strict",
    },
  ]);
  await page.goto("/services/design-system");
  const hold = Promise.withResolvers();
  await page.route("**/services/design-system", async (route) => {
    if (route.request().method() !== "POST") return route.fallback();
    await hold.promise;
    await route.abort();
  });
  try {
    await page.getByRole("button", { name: "Simulate checkout" }).click();
    const pending = page.locator("button[aria-busy=true]:disabled");
    await pending.waitFor({ timeout: 5000 });
    await page.screenshot({
      path: fileURLToPath(new URL("checkout-pending.png", target)),
    });
    return {
      page: "checkout-pending",
      viewport: "desktop",
      pendingDisabled: true,
    };
  } finally {
    hold.resolve();
  }
}

async function compareAnchors() {
  const previous = new URL(`../${comparePhase}/`, folder);
  const differences = [];
  for (const device of ["desktop", "mobile"]) {
    for (const { name } of routes.filter((route) => route.anchor)) {
      const file = `${device}/${name}-viewport.png`;
      const [before, after] = await Promise.all([
        readFile(new URL(file, previous)),
        readFile(new URL(file, folder)),
      ]);
      differences.push({ file, changed: !before.equals(after) });
    }
  }
  await writeFile(
    new URL("comparison.json", folder),
    JSON.stringify(differences, null, 2) + "\n",
  );
  console.log(
    `${differences.filter((entry) => entry.changed).length} of ${differences.length} anchor captures changed from ${comparePhase}.`,
  );
}

async function screenshots(browser, origin, spec, fixtures) {
  const target = new URL(spec.name + "/", folder);
  await mkdir(target, { recursive: true });
  const context = await browser.newContext({
    baseURL: origin,
    viewport: { width: spec.width, height: spec.height },
    deviceScaleFactor: spec.deviceScaleFactor,
    colorScheme: spec.theme,
    reducedMotion: "reduce",
  });
  try {
    // Exclude any accidental requests outside the isolated app.
    await context.route("**/*", (route) =>
      route
        .request()
        .url()
        .startsWith(origin + "/")
        ? route.continue()
        : route.abort(),
    );
    const page = await context.newPage();
    const rows = [];
    for (const entry of spec.entries) {
      await context.clearCookies();
      if (entry.profile) {
        const cookie =
          entry.profile === "account"
            ? { name: "relay-account", value: fixtures.account }
            : entry.profile === "challenge"
              ? { name: "relay-challenge", value: fixtures.mfa }
              : { name: "relay-demo-persona", value: entry.profile };
        await context.addCookies([
          { ...cookie, url: origin, httpOnly: true, sameSite: "Strict" },
        ]);
      }
      const path =
        entry.path ?? "/payments/" + fixtures.payments[entry.payment];
      const response = await page.goto(path);
      if (entry.name === "mfa")
        await page
          .getByRole("textbox", { name: "Verification code" })
          .waitFor();
      const metrics = await page.evaluate(async () => {
        await document.fonts.ready;
        const images = [...document.images];
        for (const image of images) {
          if (image.loading === "lazy") image.loading = "eager";
        }
        await Promise.race([
          Promise.all(
            images.map((image) => image.decode().catch(() => undefined)),
          ),
          new Promise((done) => setTimeout(done, 2500)),
        ]);
        const navigation = performance.getEntriesByType("navigation")[0];
        return {
          overflow: Math.max(
            0,
            document.documentElement.scrollWidth - innerWidth,
          ),
          firstOfferTop: Math.round(
            document
              .querySelector('main a[href^="/services/"]')
              ?.getBoundingClientRect().top ?? -1,
          ),
          headings: document.querySelectorAll("main h1").length,
          mainLandmarks: document.querySelectorAll("main").length,
          navigationMs: Math.round(navigation.domContentLoadedEventEnd),
          transferBytes: navigation.transferSize,
        };
      });
      const record = {
        viewport: spec.name,
        page: entry.name,
        status: response.status(),
        expectedStatus: entry.status ?? 200,
        ...metrics,
      };
      rows.push(record);
      const mask = [
        page.getByLabel("Test code", { exact: true }),
        page.getByTestId("agent-token"),
        page.locator("input[type=password]"),
      ];
      await page.screenshot({
        path: fileURLToPath(new URL(entry.name + "-full.png", target)),
        fullPage: true,
        mask,
        maskColor: "#31313a",
      });
      if (entry.anchor || spec.name === "desktop" || spec.name === "mobile") {
        await page.screenshot({
          path: fileURLToPath(new URL(entry.name + "-viewport.png", target)),
          mask,
          maskColor: "#31313a",
        });
      }
      if (
        scanAccessibility &&
        routes.includes(entry) &&
        (spec.name === "desktop" || spec.name === "mobile")
      ) {
        record.accessibility = await scanPage(page);
      }
    }

    if (spec.name === "desktop" || spec.name === "mobile") {
      await context.clearCookies();
      await page.goto("/");
      await page.keyboard.press("Tab");
      const skipLink = page.getByRole("link", { name: "Skip to content" });
      const focus = await skipLink.evaluate((link) => {
        const style = getComputedStyle(link);
        return {
          focused: document.activeElement === link,
          visible: link.getBoundingClientRect().top >= 0,
          outline: style.outlineStyle,
        };
      });
      await page.screenshot({
        path: fileURLToPath(new URL("keyboard-focus.png", target)),
      });
      await page.keyboard.press("Enter");
      rows.push({
        viewport: spec.name,
        page: "keyboard",
        ...focus,
        skipTarget: new URL(page.url()).hash,
      });
      if (inspectPending && spec.name === "desktop") {
        rows.push(await capturePendingCheckout(page, context, origin, target));
      }
    }
    return rows;
  } finally {
    await context.close();
  }
}

await mkdir(folder, { recursive: true });
let server;
let browser;
try {
  const fixtures = await fixture();
  server = await start();
  browser = await chromium.launch({
    channel: process.env.RELAY_PLAYWRIGHT_CHANNEL || undefined,
  });
  const metrics = [];
  for (const spec of scenarios) {
    metrics.push(
      ...(await screenshots(browser, server.origin, spec, fixtures)),
    );
    console.log(
      `Captured ${spec.entries.length} screens at ${spec.width} × ${spec.height} (${spec.theme}).`,
    );
  }
  await writeFile(
    new URL("metrics.json", folder),
    JSON.stringify(metrics, null, 2) + "\n",
  );
  if (comparePhase) await compareAnchors();
  const glitches = metrics.filter((row) =>
    row.page === "keyboard"
      ? !row.focused || !row.visible || row.skipTarget !== "#main"
      : row.status !== undefined &&
        (row.status !== row.expectedStatus ||
          row.overflow > 0 ||
          row.headings !== 1 ||
          row.mainLandmarks !== 1),
  );
  const accessibilityIssues = metrics.flatMap((row) =>
    (row.accessibility?.violations ?? []).map((issue) => ({
      viewport: row.viewport,
      page: row.page,
      ...issue,
    })),
  );
  console.log(
    `${metrics.length} checks. ${glitches.length} status, overflow, landmark or keyboard issues.`,
  );
  for (const row of glitches) console.log(row);
  if (scanAccessibility) {
    const blockers = accessibilityIssues.filter(
      ({ impact }) => impact === "critical" || impact === "serious",
    );
    console.log(
      `${accessibilityIssues.length} automated axe findings (${blockers.length} critical or serious).`,
    );
    if (blockers.length && process.argv.includes("--verify"))
      process.exitCode = 1;
  }
  if (glitches.length && process.argv.includes("--verify"))
    process.exitCode = 1;
} finally {
  await browser?.close();
  if (server) {
    server.child.kill();
    await server.done;
  }
  for (const suffix of ["", "-wal", "-shm"]) {
    await rm(fileURLToPath(database) + suffix, { force: true });
  }
}

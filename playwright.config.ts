import { defineConfig } from "@playwright/test";
import { randomUUID } from "node:crypto";

const port = 3411;
const baseURL = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: "./e2e",
  workers: 1,
  reporter: "list",
  use: {
    baseURL,
    channel: process.env.RELAY_PLAYWRIGHT_CHANNEL || undefined,
    trace: "retain-on-failure",
  },
  webServer: {
    command: `npm run start -- --port ${port}`,
    url: baseURL,
    env: { RELAY_E2E: randomUUID(), NEXT_TELEMETRY_DISABLED: "1" },
    timeout: 45_000,
  },
});

import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const next = fileURLToPath(
  new URL("../node_modules/next/dist/bin/next", import.meta.url),
);
const result = spawnSync(
  process.execPath,
  [next, "start", "--hostname", "127.0.0.1", ...process.argv.slice(2)],
  {
    stdio: "inherit",
    env: {
      ...process.env,
      RELAY_DEMO_MODE: process.env.RELAY_DEMO_MODE ?? "1",
    },
  },
);
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;

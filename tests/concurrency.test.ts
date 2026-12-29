import assert from "node:assert/strict";
import { once } from "node:events";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { Worker } from "node:worker_threads";
import { Marketplace } from "../src/lib/sqlite.ts";

for (const auction of [false, true])
  test(
    auction
      ? "simultaneous equal bids cannot create a tie"
      : "two SQLite connections cannot sell the last opening twice",
    { timeout: 15_000 },
    async () => {
      const folder = mkdtempSync(join(tmpdir(), "relay-checkout-"));
      const filename = join(folder, "test.sqlite");
      const db = new Marketplace(filename);
      const workers: Worker[] = [];
      try {
        db.seed();
        const id = db.publish(
          "nina",
          {
            title: "One opening",
            description: "A short test service with a single opening.",
            category: "design",
            days: 5,
            price: 1000,
            capacity: 1,
            sessions: 0,
            model: "Fixed price",
            featured: false,
          },
          auction ? "auction" : "fixed",
        );
        const gate = new SharedArrayBuffer(Int32Array.BYTES_PER_ELEMENT);
        for (const actor of ["ava", "leo"])
          workers.push(
            new Worker(new URL("./checkout-worker.mjs", import.meta.url), {
              workerData: {
                filename,
                id,
                actor,
                gate,
                bid: auction ? 1000 : undefined,
              },
            }),
          );
        const ready = await Promise.all(
          workers.map((worker) => once(worker, "message")),
        );
        assert.deepEqual(ready, [["ready"], ["ready"]]);
        const results = Promise.all(
          workers.map((worker) => once(worker, "message")),
        );
        const start = new Int32Array(gate);
        Atomics.store(start, 0, 1);
        Atomics.notify(start, 0);
        const statuses = (await results).flat().sort();
        if (auction) {
          assert.deepEqual(statuses, [
            "Enter a bid higher than the current highest bid.",
            "accepted",
          ]);
          assert.equal(db.listing(id)?.auction?.bidCount, 1);
        } else {
          assert.deepEqual(statuses, [
            "This service is at capacity.",
            "accepted",
          ]);
          assert.equal(db.listing(id)?.available, 0);
        }
      } finally {
        await Promise.all(workers.map((worker) => worker.terminate()));
        db.close();
        rmSync(folder, { recursive: true });
      }
    },
  );

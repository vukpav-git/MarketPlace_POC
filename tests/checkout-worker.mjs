import { parentPort, workerData } from "node:worker_threads";
import { Marketplace } from "../src/lib/sqlite.ts";

const { filename, id, actor, gate, bid } = workerData;
const db = new Marketplace(filename);
const start = new Int32Array(gate);
parentPort.postMessage("ready");
Atomics.wait(start, 0, 0);
try {
  if (bid === undefined) db.checkout(actor, id, actor);
  else db.placeBid(actor, id, bid);
  parentPort.postMessage("accepted");
} catch (error) {
  parentPort.postMessage(error.message);
} finally {
  db.close();
}

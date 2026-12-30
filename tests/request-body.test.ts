import assert from "node:assert/strict";
import { test } from "node:test";
import { readBoundedText } from "../src/lib/request-body.ts";

test("bounded request bodies count UTF-8 bytes and preserve split characters", async () => {
  const chunks = [new Uint8Array([0xc3]), new Uint8Array([0xa9])];
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(chunk);
      controller.close();
    },
  });
  assert.equal(await readBoundedText(new Response(body), 2), "é");
  assert.equal(await readBoundedText(new Response("é"), 1), undefined);
  assert.equal(await readBoundedText(new Response(null), 1), "");
});

test("bounded request bodies cancel an oversized stream with or without a length header", async () => {
  for (const length of [undefined, "1", "10"]) {
    let cancelled = false;
    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(new Uint8Array([1, 2, 3]));
      },
      cancel() {
        cancelled = true;
      },
    });
    const headers = new Headers();
    if (length) headers.set("Content-Length", length);
    assert.equal(
      await readBoundedText(new Response(body, { headers }), 2),
      undefined,
    );
    assert.equal(cancelled, true);
  }
});

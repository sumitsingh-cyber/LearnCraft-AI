import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { checkRateLimit } from "../lib/rate-limit.js";

describe("Rate limiter", () => {
  it("allows requests up to the limit and blocks excess requests", () => {
    const id = `user-${Date.now()}`;
    const first = checkRateLimit(id, "test-bucket", 2, 10_000);
    const second = checkRateLimit(id, "test-bucket", 2, 10_000);
    const third = checkRateLimit(id, "test-bucket", 2, 10_000);

    assert.equal(first.allowed, true);
    assert.equal(first.remaining, 1);
    assert.equal(second.allowed, true);
    assert.equal(second.remaining, 0);
    assert.equal(third.allowed, false);
    assert.ok(third.retryAfterSeconds >= 1);
  });
});

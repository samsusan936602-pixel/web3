import assert from "node:assert/strict";
import test from "node:test";
import { formatPrice } from "../../src/lib/price-format.ts";

test("formatPrice preserves cents for fractional USD amounts", () => {
  assert.equal(formatPrice(90), "$90");
  assert.equal(formatPrice(6.99), "$6.99");
  assert.equal(formatPrice(79.9), "$79.90");
});

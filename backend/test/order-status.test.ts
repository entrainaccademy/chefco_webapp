import assert from "node:assert/strict";
import { test } from "node:test";
import { canUpdateOrderStatus } from "../src/utils/orderStatus.js";

test("order actions follow the confirmation flow", () => {
  assert.equal(canUpdateOrderStatus("pending", "accepted"), true);
  assert.equal(canUpdateOrderStatus("accepted", "confirmed"), true);
  assert.equal(canUpdateOrderStatus("confirmed", "dispatched"), true);
  assert.equal(canUpdateOrderStatus("accepted", "cancelled"), true);
  assert.equal(canUpdateOrderStatus("pending", "dispatched"), false);
  assert.equal(canUpdateOrderStatus("dispatched", "cancelled"), false);
  assert.equal(canUpdateOrderStatus("cancelled", "accepted"), false);
});

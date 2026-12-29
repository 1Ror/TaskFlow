import { test } from "node:test";
import assert from "node:assert/strict";
import { canManageWorkspace, canChangeTaskStatus } from "../src/lib/permissions";
import { newSessionToken, sessionTokenHash, SESSION_LIFETIME_SECONDS } from "../src/lib/session-token";

test("session tokens are distinct and hashed before storage", () => {
  const a = newSessionToken();
  const b = newSessionToken();
  assert.match(a, /^[A-Za-z0-9_-]{43}$/);
  assert.notEqual(a, b);
  const hash = sessionTokenHash(a);
  assert.match(hash!, /^[a-f0-9]{64}$/);
  assert.notEqual(hash, a);
  assert.equal(sessionTokenHash(a), hash);
  assert.notEqual(sessionTokenHash(b), hash);
});

test("malformed and missing tokens are rejected", () => {
  for (const token of [undefined, "", "user-id", "a".repeat(42), ".".repeat(43)]) {
    assert.equal(sessionTokenHash(token), null);
  }
  assert.equal(SESSION_LIFETIME_SECONDS, 7 * 24 * 60 * 60);
});

test("admin and manager can manage the workspace; executor cannot", () => {
  assert.equal(canManageWorkspace("ADMIN"), true);
  assert.equal(canManageWorkspace("MANAGER"), true);
  assert.equal(canManageWorkspace("EXECUTOR"), false);
});

test("executors can change statuses only for their assigned tasks", () => {
  const executor = { id: "executor", role: "EXECUTOR" } as const;
  assert.equal(canChangeTaskStatus(executor, "executor"), true);
  assert.equal(canChangeTaskStatus(executor, "other"), false);
  assert.equal(canChangeTaskStatus(executor, null), false);
  assert.equal(canChangeTaskStatus({ id: "admin", role: "ADMIN" }, "other"), true);
  assert.equal(canChangeTaskStatus({ id: "manager", role: "MANAGER" }, null), true);
});

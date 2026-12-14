import { test } from "node:test";
import assert from "node:assert/strict";
import { triggerDeployHook } from "./deployHook.js";

const HOOK = "https://api.vercel.com/v1/integrations/deploy/prj_test/abc123";

test("ohne Adresse: nichts tun", async () => {
  let called = false;
  const out = await triggerDeployHook({ url: "", fetchImpl: () => (called = true) });
  assert.equal(out.skipped, true);
  assert.equal(called, false);
});

test("fremde Adresse wird nicht aufgerufen", async () => {
  let called = false;
  const out = await triggerDeployHook({ url: "https://example.com/x", fetchImpl: () => (called = true) });
  assert.equal(out.ok, false);
  assert.equal(called, false);
});

test("ruft den Hook per POST auf", async () => {
  const calls = [];
  const out = await triggerDeployHook({ url: HOOK, fetchImpl: async (u, o) => (calls.push([u, o.method]), { ok: true, status: 201 }) });
  assert.deepEqual(calls, [[HOOK, "POST"]]);
  assert.equal(out.ok, true);
});

test("Fehler von Vercel wird gemeldet, nicht geworfen", async () => {
  const out = await triggerDeployHook({ url: HOOK, fetchImpl: async () => ({ ok: false, status: 404 }) });
  assert.equal(out.ok, false);
  assert.equal(out.status, 404);
  const out2 = await triggerDeployHook({ url: HOOK, fetchImpl: async () => { throw new Error("offline"); } });
  assert.match(out2.error, /offline/);
});

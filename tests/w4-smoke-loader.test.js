import test from "node:test";
import assert from "node:assert/strict";
import { bootServiceRuntime } from "./helpers/service-runtime.js";

test("W4-01 smoke: real services load against bakat_kita_test", async () => {
  const rt = await bootServiceRuntime();
  try {
    assert.equal(await rt.verifyTarget(), "bakat_kita_test");
    for (const spec of [
      "@/lib/mentor/mentor-service",
      "@/lib/programs/progress-service",
      "@/lib/program-submissions/submission-service",
      "@/lib/admin/career-service",
    ]) {
      const mod = await rt.loadService(spec);
      assert.ok(Object.keys(mod).length > 0, spec);
    }
  } finally {
    await rt.close();
  }
});

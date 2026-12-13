import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import roadmap from "../data/curriculum/learning_roadmap.json" with { type: "json" };
import { getProgramImage, PROGRAM_IMAGE_BY_SLUG } from "../lib/programs/program-images.js";

test("every current curriculum Program has a distinct mapped section-04 image asset", () => {
  const mapped = roadmap.programs.map((program) => getProgramImage(program.slug));
  assert.equal(mapped.length, 10);
  assert.ok(mapped.every(Boolean));
  assert.equal(new Set(mapped).size, mapped.length);
  for (const image of mapped) assert.ok(existsSync(resolve(process.cwd(), "public", image.slice(1))));
  assert.equal(Object.keys(PROGRAM_IMAGE_BY_SLUG).length, roadmap.programs.length);
});

test("unknown Programs do not receive a fabricated image fallback", () => {
  assert.equal(getProgramImage("unmapped-program"), null);
});

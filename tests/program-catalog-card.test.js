import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("catalog card shows participant, curriculum, and rating metadata below its image", () => {
  const card = read("../components/elearning/program-card.js");
  const imageEnd = card.indexOf("</div>", card.indexOf("<ProgramImage"));
  const metadataStart = card.indexOf("aria-label={`Metadata ${program.name}`}");
  const titleStart = card.indexOf("<h3");

  assert.match(card, /import \{ BookOpen, Star, Users \} from "lucide-react"/);
  assert.ok(imageEnd >= 0 && metadataStart > imageEnd && titleStart > metadataStart);
  assert.match(card, /<Users[\s\S]*?participantCount\.toLocaleString\("id-ID"\)/);
  assert.match(card, /<BookOpen[\s\S]*?moduleCount\.toLocaleString\("id-ID"\)[\s\S]*?materialCount\.toLocaleString\("id-ID"\)/);
  assert.match(card, /<Star[\s\S]*?ratingLabel/);
  assert.match(card, /"Belum ada rating"/);
  assert.doesNotMatch(card, /ProgramRating|Arrow(?:Left|Right|Up|Down)|Chevron(?:Left|Right|Up|Down)/);
});

test("catalog statistics are program scoped and derived in one public catalog query", () => {
  const service = read("../lib/programs/catalog-service.js");
  const catalog = service.slice(service.indexOf("export async function listPublicPrograms()"), service.indexOf("export async function getPublicProgramBySlug"));

  assert.equal((catalog.match(/\bquery\(/g) ?? []).length, 1);
  assert.match(catalog, /COUNT\(DISTINCT e\.user_id\)[\s\S]*?e\.program_id\s*=\s*p\.id AND e\.status IN \('ACTIVE','COMPLETED'\)/);
  assert.doesNotMatch(catalog, /'ARCHIVED'/);
  assert.match(catalog, /AVG\(r\.rating\)[\s\S]*?r\.program_id\s*=\s*p\.id/);
  assert.match(catalog, /FROM program_stages ps[\s\S]*?ps\.program_id\s*=\s*p\.id/);
  assert.match(catalog, /FROM program_lessons pl[\s\S]*?JOIN program_stages ps ON ps\.id\s*=\s*pl\.stage_id/);
  assert.match(catalog, /moduleCount: Number\(row\.module_count \?\? 0\)/);
  assert.match(catalog, /materialCount: Number\(row\.material_count \?\? 0\)/);
  assert.match(catalog, /averageRating: row\.average_rating === null \? null/);
});

test("catalog search, category filter, sorting, and detail navigation remain wired", () => {
  const browser = read("../components/elearning/program-catalog-browser.js");
  const card = read("../components/elearning/program-card.js");

  assert.match(browser, /programs\.filter\(/);
  assert.match(browser, /program\.careerPath\?\.slug === pathSlug/);
  assert.match(browser, /localeCompare\(b\[1\], "id-ID"\)/);
  assert.match(browser, /ProgramCard key=\{program\.id\} program=\{program\}/);
  assert.match(card, /href=\{detailHref\}/);
});

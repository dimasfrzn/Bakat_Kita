// Node ESM resolve hooks used ONLY by runtime integration tests.
// - Maps "@/..." to the project root (Next.js alias) with extension probing.
// - Neutralises the "server-only" guard (it throws outside the react-server condition).
// - Adds ".js" to extensionless relative imports inside the project.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const EMPTY_MODULE = "data:text/javascript,export {};";
const CANDIDATE_SUFFIXES = ["", ".js", ".mjs", "/index.js"];

function probe(basePath) {
  for (const suffix of CANDIDATE_SUFFIXES) {
    const candidate = basePath + suffix;
    try {
      if (fs.statSync(candidate).isFile()) return candidate;
    } catch {
      // keep probing
    }
  }
  return null;
}

export async function resolve(specifier, context, nextResolve) {
  if (specifier === "server-only") {
    return { url: EMPTY_MODULE, shortCircuit: true };
  }

  if (specifier.startsWith("@/")) {
    const found = probe(path.join(ROOT, specifier.slice(2)));
    if (!found) throw new Error(`[service-loader] Cannot resolve alias import "${specifier}"`);
    return { url: pathToFileURL(found).href, shortCircuit: true };
  }

  if ((specifier.startsWith("./") || specifier.startsWith("../")) && context.parentURL?.startsWith("file:")) {
    const parentDir = path.dirname(fileURLToPath(context.parentURL));
    if (parentDir.startsWith(ROOT) && !parentDir.includes("node_modules")) {
      const found = probe(path.resolve(parentDir, specifier));
      if (found) return { url: pathToFileURL(found).href, shortCircuit: true };
    }
  }

  return nextResolve(specifier, context);
}

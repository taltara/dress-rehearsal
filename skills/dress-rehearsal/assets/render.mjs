// Usage: node render.mjs findings.json report.html
// Puts findings.json into the report template. No dependencies.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const [src, out = "report.html"] = process.argv.slice(2);
if (!src) {
  console.error("Usage: node render.mjs findings.json [report.html]");
  process.exit(1);
}
const data = JSON.parse(readFileSync(src, "utf8"));
for (const key of ["run", "panel", "findings"]) {
  if (!data[key]) throw new Error(`findings.json is missing "${key}" (see report-schema.md)`);
}
const template = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "report.html"), "utf8");
const json = JSON.stringify(data).replace(/</g, "\\u003c");
writeFileSync(out, template.replace('{"__FINDINGS__": true}', () => json));
console.log(`Wrote ${out}`);

// Every navigation page must have a source file in all three locales. Markdown
// prose and code examples may be translated, so this check deliberately avoids
// comparing literal blocks. Link destinations and anchors are checked separately
// by check-links.mjs, and the route inventory is checked against the API source.
import fs from "node:fs";
import path from "node:path";
import { contentPath, pages, languages } from "../src/pages.js";

const failures = [];
for (const page of pages) {
  for (const language of languages) {
    const file = path.resolve("public", `.${contentPath(language, page.slug)}`);
    if (!fs.existsSync(file)) failures.push(`${language}/${page.slug}: missing page`);
    else if (!fs.readFileSync(file, "utf8").trim()) failures.push(`${language}/${page.slug}: empty page`);
  }
}
if (failures.length) {
  console.error(`Localization files failed (${failures.length}):\n${failures.map((failure) => `- ${failure}`).join("\n")}`);
  process.exit(1);
}
console.log(`Localization files passed: ${pages.length} pages × ${languages.length} languages.`);

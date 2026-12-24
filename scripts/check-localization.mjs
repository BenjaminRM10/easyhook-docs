// Spanish is the source for every page. English and Portuguese must keep the same code
// blocks, inline identifiers, technical tokens and link destinations, in the same order.
import fs from "node:fs";
import path from "node:path";
import { contentPath, pages } from "../src/pages.js";

const read = (language, slug) => {
  const file = path.resolve("public", `.${contentPath(language, slug)}`);
  return fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null;
};

const codeBlocks = (markdown) => [...markdown.matchAll(/```[^\n]*\n[\s\S]*?```/g)].map((m) => m[0]);
const inlineCode = (markdown) => [...markdown.replace(/```[^\n]*\n[\s\S]*?```/g, "").matchAll(/`([^`\n]+)`/g)].map((m) => m[1]);
const links = (markdown) => [...markdown.matchAll(/\[[^\]]*\]\(([^)]+)\)/g), ...markdown.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
const anchors = (markdown) => [...markdown.matchAll(/\{#([a-z0-9_-]+)\}/g)].map((m) => m[1]);
const technical = (markdown) => {
  const out = [];
  for (const pattern of [/https?:\/\/[^\s"'`<>)]+/g, /\b(?:GET|POST|PUT|PATCH|DELETE)\s+\/[^\s`"'|)]+/g]) {
    for (const match of markdown.matchAll(pattern)) out.push(match[0]);
  }
  return out.sort();
};
const same = (a, b) => a.length === b.length && a.every((value, i) => value === b[i]);

const failures = [];
for (const page of pages) {
  const source = read("es", page.slug);
  if (source === null) { failures.push(`es/${page.slug}: missing page`); continue; }
  for (const language of ["en", "pt-BR"]) {
    const localized = read(language, page.slug);
    if (localized === null) { failures.push(`${language}/${page.slug}: missing page`); continue; }
    if (!same(codeBlocks(source), codeBlocks(localized))) failures.push(`${language}/${page.slug}: code blocks differ from es`);
    if (!same(inlineCode(source), inlineCode(localized))) failures.push(`${language}/${page.slug}: inline identifiers differ from es`);
    if (!same(links(source), links(localized))) failures.push(`${language}/${page.slug}: link destinations differ from es`);
    if (!same(anchors(source), anchors(localized))) failures.push(`${language}/${page.slug}: heading anchors differ from es`);
    if (!same(technical(source), technical(localized))) failures.push(`${language}/${page.slug}: URLs or routes differ from es`);
  }
}

if (failures.length) {
  console.error(`Localization integrity failed (${failures.length}):`);
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exit(1);
}
console.log(`Localization integrity passed: ${pages.length} pages × 3 languages keep code, identifiers, anchors and links.`);

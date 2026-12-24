// Checks every internal link and anchor in every language, plus public assets.
// Anchors come from headings ("## Title {#id}" or the slugified title) and HTML ids.
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { headingParts, languages, pages, resolveSlug } from "../src/pages.js";

const publicDir = resolve("public");
const errors = [];

export function anchorsOf(markdown) {
  const ids = new Set();
  const text = markdown.replace(/```[\s\S]*?```/g, "");
  for (const match of text.matchAll(/^#{1,6} (.+)$/gm)) {
    ids.add(headingParts(match[1].trim()).id);
  }
  for (const match of text.matchAll(/\bid="([^"]+)"/g)) ids.add(match[1]);
  return ids;
}

const file = (language, slug) => join(publicDir, "content", language, `${slug}.md`);
const sources = new Map();
for (const language of languages) {
  for (const page of pages) {
    const path = file(language, page.slug);
    if (!existsSync(path)) { errors.push(`${language}/${page.slug}: page is missing`); continue; }
    sources.set(`${language}:${page.slug}`, readFileSync(path, "utf8"));
  }
}
const anchors = new Map([...sources].map(([key, markdown]) => [key, anchorsOf(markdown)]));

let checked = 0;
for (const [key, markdown] of sources) {
  const [language, slug] = key.split(/:(.+)/);
  const prose = markdown.replace(/```[\s\S]*?```/g, "");
  const targets = [...prose.matchAll(/\[[^\]]*\]\(([^)\s]+)\)/g), ...prose.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
  for (const raw of targets) {
    const target = raw.replace(/^<|>$/g, "");
    if (/^(mailto:|tel:)/.test(target) || (/^https?:\/\//.test(target) && !target.startsWith("https://docs.easyhook.dev"))) continue;
    checked += 1;
    const url = new URL(target, `https://docs.easyhook.dev/${slug}`);
    if (url.pathname.startsWith("/downloads/") || /\.(png|svg|zip|json)$/.test(url.pathname)) {
      if (!existsSync(join(publicDir, url.pathname))) errors.push(`${language}/${slug}: missing asset ${target}`);
      continue;
    }
    const destination = target.startsWith("#") ? slug : resolveSlug(url.pathname);
    if (!destination) { errors.push(`${language}/${slug}: unknown page ${target}`); continue; }
    const hash = decodeURIComponent(url.hash.slice(1));
    if (hash && !anchors.get(`${language}:${destination}`)?.has(hash)) errors.push(`${language}/${slug}: missing anchor ${target}`);
  }
}

if (errors.length) {
  console.error(`Broken documentation links (${errors.length}):\n${errors.map((error) => `- ${error}`).join("\n")}`);
  process.exit(1);
}
console.log(`Checked ${checked} internal links and anchors in ${sources.size} pages (${pages.length} × ${languages.length}).`);

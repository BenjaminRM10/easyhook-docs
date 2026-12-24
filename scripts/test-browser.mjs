// Local browser acceptance test. Run after `npm run build` with Vite preview:
//   NODE_PATH=../n8n-nodes-easyhook/node_modules pesado node scripts/test-browser.mjs
import { createRequire } from "node:module";
import { pages, languages } from "../src/pages.js";
const { chromium } = createRequire(import.meta.url)("playwright");

const base = process.env.DOCS_URL ?? "http://127.0.0.1:4173";
const browser = await chromium.launch({ headless: true, executablePath: process.env.PLAYWRIGHT_CHROMIUM ?? "/home/benjaminrm10/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome" });
const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
const page = await context.newPage();
const failures = [];

const targets = new Set();
for (const language of languages) {
  await page.addInitScript((lang) => localStorage.setItem("easyhook.language", lang), language);
  for (const entry of pages) {
    const url = `${base}/${entry.slug}?lang=${encodeURIComponent(language)}`;
    await page.goto(url, { waitUntil: "domcontentloaded" });
    await page.locator("article h1").first().waitFor();
    if (!(await page.locator("article h1").count())) failures.push(`${language}/${entry.slug}: no h1`);
    const links = await page.locator("article a[href], .sidebar a[href]").evaluateAll((nodes) => nodes.map((node) => node.getAttribute("href")).filter(Boolean));
    for (const href of links) if (href.startsWith("/") && !href.startsWith("/downloads/")) targets.add(`${language}:${href}`);
  }
}
for (const item of targets) {
  const [language, href] = item.split(/:(.+)/);
  const target = new URL(href, base);
  await page.goto(`${base}${target.pathname}${target.search}${target.hash}`, { waitUntil: "domcontentloaded" });
  await page.locator("article h1").first().waitFor();
  if (!(await page.locator("article h1").count())) failures.push(`${language} -> ${href}: no page`);
  if (target.hash && !(await page.locator(target.hash).count())) failures.push(`${language} -> ${href}: missing anchor`);
}

await page.goto(`${base}/quickstart?lang=es`, { waitUntil: "networkidle" });
await page.locator("[data-menu]").click();
if (!(await page.locator("body.nav-open .sidebar").count())) failures.push("390px: mobile navigation did not open");
await page.locator("[data-close]").click();
await page.locator("[data-search]").first().click();
if (!(await page.locator("#search-dialog[open]").count())) failures.push("search dialog did not open");
await page.locator("#search-dialog input").fill("permission");
if (!(await page.locator(".search-result").count())) failures.push("search returned no result");
await browser.close();
if (failures.length) { console.error(failures.join("\n")); process.exit(1); }
console.log(`Browser checks passed: ${pages.length} pages × ${languages.length} locales, internal links and anchors, 390px navigation and search.`);

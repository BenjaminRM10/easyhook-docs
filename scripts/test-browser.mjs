// Local browser acceptance test. Run after `npm run build` with Vite preview:
//   NODE_PATH=../n8n-nodes-easyhook/node_modules pesado node scripts/test-browser.mjs
import { createRequire } from "node:module";
import { pages, languages } from "../src/pages.js";
const { chromium } = createRequire(import.meta.url)("playwright");

const base = process.env.DOCS_URL ?? "http://127.0.0.1:4173";
if (!["localhost", "127.0.0.1"].includes(new URL(base).hostname)) throw new Error("Use a local Docs build");
const browser = await chromium.launch({ headless: true, executablePath: process.env.PLAYWRIGHT_CHROMIUM ?? "/home/benjaminrm10/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome" });
const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
const page = await context.newPage();
const failures = [];

const targets = new Set();
const anchors = new Map();
for (const language of languages) {
  await page.addInitScript((lang) => localStorage.setItem("easyhook.language", lang), language);
  for (const entry of pages) {
    const url = `${base}/${entry.slug}?lang=${encodeURIComponent(language)}`;
    await page.goto(url, { waitUntil: "domcontentloaded" });
    await page.locator("article h1").first().waitFor();
    if (!(await page.locator("article h1").count())) failures.push(`${language}/${entry.slug}: no h1`);
    if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) failures.push(language + "/" + entry.slug + ": horizontal overflow");
    anchors.set(language + ":/" + entry.slug, await page.locator("[id]").evaluateAll(nodes => nodes.map(node => node.id)));
    const links = await page.locator("article a[href], .sidebar a[href]").evaluateAll((nodes) => nodes.map((node) => node.getAttribute("href")).filter(Boolean));
    for (const href of links) if (href.startsWith("/") && !href.startsWith("/downloads/")) targets.add(`${language}:${href}`);
  }
}
for (const item of targets) {
  const [language, href] = item.split(/:(.+)/);
  const target = new URL(href, base);
  const ids = anchors.get(language + ":" + target.pathname);
  if (!ids) failures.push(item + ": no page");
  else if (target.hash && !ids.includes(decodeURIComponent(target.hash.slice(1)))) failures.push(item + ": missing anchor");
}

await page.goto(`${base}/quickstart?lang=es`, { waitUntil: "networkidle" });
await page.locator("[data-menu]").click();
if (!(await page.locator("body.nav-open .sidebar").count())) failures.push("390px: mobile navigation did not open");
await page.locator("[data-close]").click({ position: { x: 380, y: 120 } });
await page.locator("[data-search]").first().click();
if (!(await page.locator("#search-dialog[open]").count())) failures.push("search dialog did not open");
await page.locator("#search-dialog input").fill("permission");
if (!(await page.locator(".search-result").count())) failures.push("search returned no result");
await page.keyboard.press("Escape");
for (const width of [320, 390, 720, 768, 901, 1024, 1280, 1536, 1920]) {
  await page.setViewportSize({ width, height: 850 });
  for (const language of languages) {
    await page.goto(base + "/quickstart?lang=" + language);
    await page.locator("article h1").waitFor();
    const valid = await page.evaluate(() => {
      const header = document.querySelector(".topbar").getBoundingClientRect();
      const visible = [...document.querySelectorAll(".topbar a,.topbar button")].filter(el => el.offsetWidth);
      return document.documentElement.scrollWidth <= innerWidth && visible.every(el => {
        const b = el.getBoundingClientRect();
        return b.top >= header.top && b.bottom <= header.bottom && b.right <= innerWidth &&
          Math.abs(b.top + b.height / 2 - header.height / 2) < 3 && el.scrollWidth <= el.clientWidth + 1;
      }) && document.querySelector(".sidebar [aria-current]").getBoundingClientRect().top >= 0;
    });
    if (!valid) failures.push(language + " header at " + width);
  }
}
await page.locator('[data-language="es"]:visible').click();
await page.reload();
await page.locator('html[lang="es-MX"] article h1').waitFor();
await page.locator('[data-theme-toggle]').click();
await page.locator('html[data-theme="dark"]').waitFor();
await page.locator('#toc a').first().click();
await page.waitForFunction(() => location.hash && document.getElementById(location.hash.slice(1))?.getBoundingClientRect().top >= 70);
await browser.close();
if (failures.length) { console.error(failures.join("\n")); process.exit(1); }
console.log(`Browser checks passed: ${pages.length} pages × ${languages.length} locales, internal links and anchors, 390px navigation and search.`);

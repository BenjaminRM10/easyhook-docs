import fs from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";
import http from "node:http";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || "/home/benjaminrm10/repos/easyhook_panel/node_modules/playwright");
const axeSource = await fs.readFile("/home/benjaminrm10/repos/easyhook_panel/node_modules/axe-core/axe.min.js", "utf8");

const distDir = path.resolve("dist");
const outDir = path.resolve(process.env.OUT || "qa/2026-12-29/mostrador");
const prefix = process.argv.includes("--before") ? "antes-" : "docs-";
await fs.mkdir(outDir, { recursive: true });

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".md": "text/markdown; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".woff2": "font/woff2",
};

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", "http://127.0.0.1");
  let filePath = path.join(distDir, decodeURIComponent(url.pathname === "/" ? "/index.html" : url.pathname));
  try {
    const stat = await fs.stat(filePath);
    if (stat.isDirectory()) filePath = path.join(filePath, "index.html");
  } catch {
    filePath = path.join(distDir, "index.html");
  }
  try {
    const data = await fs.readFile(filePath);
    const ext = path.extname(filePath);
    res.writeHead(200, { "Content-Type": mimeTypes[ext] || "application/octet-stream" });
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end("Not found");
  }
});

await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const { port } = server.address();
const origin = `http://127.0.0.1:${port}`;

const sizes = [
  [1440, 900],
  [1366, 768],
  [1920, 1080],
  [1180, 820],
  [1024, 768],
  [820, 1180],
  [390, 844],
];

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || "/opt/google/chrome/chrome",
  headless: true,
});

const metrics = [];
try {
  for (const [width, height] of sizes) {
    const context = await browser.newContext({
      viewport: { width, height },
      isMobile: width < 480,
      hasTouch: width <= 1180,
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
    page.on("console", (m) => { if (m.type() === "error") errors.push("console: " + m.text()); });
    await page.addInitScript(() => {
      localStorage.setItem("easyhook-docs-theme", "light");
      localStorage.setItem("easyhook.language", "es");
      window.__cls = 0;
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) if (!e.hadRecentInput) window.__cls += e.value;
      }).observe({ type: "layout-shift", buffered: true });
    });
    // Block external Google Fonts in local QA if offline/slow so metrics stay deterministic, or allow? Let's abort external only if desired; actually let Google Fonts load or fail cleanly without blocking.
    const t0 = performance.now();
    await page.goto(`${origin}/quickstart?lang=es`, { waitUntil: "networkidle" });
    await page.locator("article h1").first().waitFor();
    const usefulMs = Math.round(performance.now() - t0);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(150);

    const check = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      cls: Number((window.__cls || 0).toFixed(4)),
      font: getComputedStyle(document.body).fontFamily,
      h1Font: getComputedStyle(document.querySelector("article h1")).fontFamily,
      bg: getComputedStyle(document.body).backgroundColor,
    }));

    let axeViolations = [];
    if (prefix !== "antes-" && (width === 1440 || width === 390)) {
      await page.addScriptTag({ content: axeSource });
      const axe = await page.evaluate(() => window.axe.run(document, {
        runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] },
        resultTypes: ["violations"],
      }));
      axeViolations = axe.violations.map((v) => ({ id: v.id, impact: v.impact, count: v.nodes.length, sample: v.nodes[0]?.html?.slice(0, 120) }));
    }

    await page.screenshot({ path: path.join(outDir, `${prefix}${width}x${height}.jpg`), type: "jpeg", quality: 88 });

    if (width === 1440 && prefix !== "antes-") {
      // Dark mode capture + axe check
      await page.locator("[data-theme-toggle]").click();
      await page.locator('html[data-theme="dark"]').waitFor();
      await page.waitForTimeout(150);
      await page.screenshot({ path: path.join(outDir, `docs-dark-1440x900.jpg`), type: "jpeg", quality: 88 });
      const darkAxe = await page.evaluate(() => window.axe.run(document, {
        runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] },
        resultTypes: ["violations"],
      }));
      const darkViolations = darkAxe.violations.map((v) => ({ id: v.id, impact: v.impact, count: v.nodes.length, sample: v.nodes[0]?.html?.slice(0, 120) }));
      if (darkViolations.length) throw new Error("Dark mode axe violations: " + JSON.stringify(darkViolations));

      // Switch back to light and capture search dialog + API reference page
      await page.locator("[data-theme-toggle]").click();
      await page.locator('html[data-theme="light"]').waitFor();
      await page.locator("[data-search]").first().click();
      await page.locator("#search-dialog[open]").waitFor();
      await page.locator("#search-dialog input").fill("webhook");
      await page.locator(".search-result").first().waitFor();
      await page.waitForTimeout(100);
      await page.screenshot({ path: path.join(outDir, `docs-search-1440x900.jpg`), type: "jpeg", quality: 88 });
      await page.locator("[data-search-close]").click();
      await page.locator("#search-dialog[open]").waitFor({ state: "hidden" });

      const navStart = performance.now();
      await page.locator('.sidebar a[data-page="reference/messages"]').click();
      await page.locator("article h1").waitFor();
      const navMs = Math.round(performance.now() - navStart);
      await page.waitForTimeout(120);
      await page.screenshot({ path: path.join(outDir, `docs-reference-1440x900.jpg`), type: "jpeg", quality: 88 });
      check.navMs = navMs;
    }

    metrics.push({ size: `${width}x${height}`, usefulMs, ...check, errors, axeViolations });
    if (prefix !== "antes-") {
      if (check.overflow > 1) throw new Error(`${width}x${height}: overflow ${check.overflow}`);
      if (errors.length) throw new Error(`${width}x${height}: errors ${errors.join("; ")}`);
      if (axeViolations.length) throw new Error(`${width}x${height}: axe ${JSON.stringify(axeViolations)}`);
    }
    await context.close();
  }
} finally {
  await browser.close();
  server.close();
}

await fs.writeFile(path.join(outDir, `${prefix}mediciones.json`), JSON.stringify(metrics, null, 2));
console.log(JSON.stringify(metrics, null, 2));

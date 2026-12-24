// Inventory of the Easyhook public API against this documentation.
// Reads the route registrations in the API source (sibling repo by default),
// classifies the public routes and reports where each one is documented.
//
//   node scripts/inventory.mjs            # print a summary
//   node scripts/inventory.mjs --write    # rewrite docs/inventory-routes.md
//   node scripts/inventory.mjs --check    # fail if a public route is undocumented
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const apiDir = path.resolve(root, process.env.EASYHOOK_API_DIR ?? "../easyhook");
const source = fs.readFileSync(path.join(apiDir, "src/app.ts"), "utf8");

// Closed features answer 404 feature_not_available before any handler runs.
const closed = [/^\/v1\/reviews/, /^\/v1\/comments/, /^\/v1\/channels\/google-business-profile/];
// Customer routes whose handler delegates authentication to a helper.
const delegatedCustomer = new Set(["POST /v1/email/drafts", "PUT /v1/email/drafts/:draftId"]);
// Routes authenticated by a visitor or onboarding session instead of an API key.
const sessionRoute = (p) => p.startsWith("/v1/live-chat/sessions") || p.startsWith("/v1/onboarding/sessions/:token");

export function readRoutes() {
  const lines = source.split("\n");
  const re = /^(\s*)app\.(get|post|put|patch|delete)(?:<[^>]*>)?\(\s*['"`]([^'"`]+)['"`]/;
  const found = [];
  lines.forEach((line, index) => {
    const match = line.match(re);
    if (match) found.push({ index, indent: match[1].length, method: match[2].toUpperCase(), path: match[3] });
  });
  const routes = [];
  for (const route of found) {
    let end = lines.length - 1;
    const close = new RegExp(`^\\s{${route.indent}}\\}\\);?\\s*$`);
    for (let j = route.index + 1; j < lines.length; j += 1) if (close.test(lines[j])) { end = j; break; }
    const body = lines.slice(route.index, end + 1).join("\n");
    const scopes = [...body.matchAll(/customerAuth\(request,\s*(\[\[.*?\]\])\)/g)].map((m) => m[1]);
    // `for (const action of ['pre-accept', 'accept'] as const) { app.post(`.../${action}`` registers one route per value.
    const loop = route.path.includes("${action}") ? lines[route.index - 1].match(/for \(const action of (\[[^\]]+\])/) : null;
    const expanded = loop ? JSON.parse(loop[1].replace(/'/g, '"')) : null;
    const paths = expanded ? expanded.map((action) => route.path.replace("${action}", action)) : [route.path];
    for (const p of paths) {
      const key = `${route.method} ${p}`;
      let audience = "internal";
      if (p.startsWith("/v1/")) {
        if (closed.some((pattern) => pattern.test(p))) audience = "closed";
        else if (sessionRoute(p)) audience = "session";
        else if (/customerAuth\(request/.test(body) || delegatedCustomer.has(key)) audience = "customer";
        else if (/isAuthorized\(/.test(body)) audience = "portal";
        else audience = "provider";
      }
      const errors = [...new Set([...body.matchAll(/code\((\d{3})\)\.send\(\{\s*error:\s*'([a-z0-9_]+)'/g)].map((m) => `${m[1]} ${m[2]}`))];
      routes.push({ method: route.method, path: p, key, line: route.index + 1, audience, scopes: scopes[0] ?? null, errors });
    }
  }
  const seen = new Set();
  return routes.filter((route) => (seen.has(route.key) ? false : seen.add(route.key)));
}

// Accept `:param`, `{param}` and `{param_name}` spellings when matching docs.
const normalize = (p) => p.replace(/\{[^}]+\}|:[A-Za-z_]+/g, ":p").replace(/\/$/, "");

export function documentedRoutes(locale) {
  // Pages without a localized copy are served from the untranslated source at the root.
  const map = new Map();
  for (const file of localeFiles(locale)) {
    const text = fs.readFileSync(file, "utf8");
    // Matches `POST /v1/x` and table cells such as | `POST` | `/v1/x` |. Encoded examples
    // like /v1/conversations/user%40example.org stop at the % and are ignored.
    for (const match of text.matchAll(/\b(GET|POST|PUT|PATCH|DELETE)`?\s*(?:\|\s*`)?\s*(\/(?:v1|admin|internal)\/[A-Za-z0-9_:{}\-./%]+)/g)) {
      if (match[2].includes("%")) continue;
      const key = `${match[1]} ${normalize(match[2].replace(/[.,]+$/, ""))}`;
      if (!map.has(key)) map.set(key, new Set());
      map.get(key).add(path.basename(file, ".md"));
    }
  }
  return map;
}

function localeFiles(locale) {
  const base = path.join(root, "public/content");
  const dir = path.join(base, locale);
  const own = fs.existsSync(dir) ? walk(dir).filter((file) => file.endsWith(".md")) : [];
  const names = new Set(own.map((file) => path.relative(dir, file)));
  const fallback = fs.readdirSync(base).filter((name) => name.endsWith(".md") && !names.has(name)).map((name) => path.join(base, name));
  return [...own, ...fallback];
}

function localeText(locale) {
  return localeFiles(locale).map((file) => fs.readFileSync(file, "utf8")).join("\n");
}

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? walk(path.join(dir, entry.name)) : [path.join(dir, entry.name)]);
}

const locales = ["es", "en", "pt-BR"];
const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const routes = readRoutes();
  const publicRoutes = routes.filter((r) => r.audience === "customer" || r.audience === "session");
  const docs = Object.fromEntries(locales.map((locale) => [locale, documentedRoutes(locale)]));
  const missing = Object.fromEntries(locales.map((locale) => [locale,
    publicRoutes.filter((r) => !docs[locale].has(`${r.method} ${normalize(r.path)}`))]));
  const known = new Set(routes.map((r) => `${r.method} ${normalize(r.path)}`));
  const stale = Object.fromEntries(locales.map((locale) => [locale,
    [...docs[locale].keys()].filter((key) => !known.has(key))]));
  const nonPublic = Object.fromEntries(locales.map((locale) => [locale,
    routes.filter((r) => ["portal", "provider", "internal", "closed"].includes(r.audience)
      && docs[locale].has(`${r.method} ${normalize(r.path)}`))]));

  // Error codes the public handlers return directly, against the codes each locale mentions.
  const errorCodes = [...new Set(publicRoutes.flatMap((r) => r.errors.map((e) => e.split(" ")[1])))].sort();
  const docText = Object.fromEntries(locales.map((locale) => [locale, localeText(locale)]));
  const undocumentedErrors = Object.fromEntries(locales.map((locale) => [locale,
    errorCodes.filter((code) => !new RegExp(`\\b${code}\\b`).test(docText[locale]))]));
  for (const locale of locales) console.log(`${locale}: ${errorCodes.length - undocumentedErrors[locale].length}/${errorCodes.length} handler error codes mentioned`);

  const counts = routes.reduce((acc, r) => ({ ...acc, [r.audience]: (acc[r.audience] ?? 0) + 1 }), {});
  console.log(`API routes: ${routes.length}`, counts);
  console.log(`Public routes: ${publicRoutes.length} (customer ${counts.customer}, session ${counts.session})`);
  for (const locale of locales) {
    console.log(`${locale}: ${publicRoutes.length - missing[locale].length}/${publicRoutes.length} documented, ${stale[locale].length} unknown, ${nonPublic[locale].length} non-public mentioned`);
  }

  if (process.argv.includes("--write")) {
    const rows = publicRoutes.map((r) => {
      const where = locales.map((locale) => [...(docs[locale].get(`${r.method} ${normalize(r.path)}`) ?? [])].join(", ") || "—");
      return `| \`${r.method} ${r.path}\` | ${r.audience === "session" ? "sesión" : "llave"} | ${where.join(" | ")} |`;
    });
    const staleRows = [...new Set(locales.flatMap((locale) => stale[locale]))].sort()
      .map((key) => `| \`${key}\` | ${locales.map((locale) => stale[locale].includes(key) ? "sí" : "—").join(" | ")} |`);
    const nonPublicRows = [...new Map(locales.flatMap((locale) => nonPublic[locale]).map((r) => [r.key, r])).values()]
      .sort((a, b) => a.key.localeCompare(b.key))
      .map((r) => `| \`${r.key}\` | ${r.audience} | ${locales.map((locale) => nonPublic[locale].some((x) => x.key === r.key) ? "sí" : "—").join(" | ")} |`);
    const out = `# Rutas públicas y dónde están documentadas

Generado con \`node scripts/inventory.mjs --write\` desde \`src/app.ts\` de la API.
No lo edites a mano.

${locales.map((locale) => `- ${locale}: ${publicRoutes.length - missing[locale].length} de ${publicRoutes.length}`).join("\n")}

| Ruta | Autenticación | es | en | pt-BR |
| --- | --- | --- | --- | --- |
${rows.join("\n")}

## Rutas citadas que no existen en la API

| Ruta | es | en | pt-BR |
| --- | --- | --- | --- |
${staleRows.join("\n") || "| — | — | — | — |"}

## Rutas que no son de clientes y aparecen en la doc

| Ruta | Tipo | es | en | pt-BR |
| --- | --- | --- | --- | --- |
${nonPublicRows.join("\n") || "| — | — | — | — | — |"}
`;
    fs.mkdirSync(path.join(root, "docs"), { recursive: true });
    fs.writeFileSync(path.join(root, "docs/inventory-routes.md"), out);
  }

  if (process.argv.includes("--check")) {
    const failures = locales.flatMap((locale) => [
      ...missing[locale].map((r) => `${locale}: undocumented ${r.key}`),
      ...stale[locale].map((key) => `${locale}: unknown route ${key}`),
    ]);
    if (failures.length) {
      console.error(failures.join("\n"));
      process.exit(1);
    }
  }
}

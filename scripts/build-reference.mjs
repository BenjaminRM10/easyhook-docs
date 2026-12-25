// Builds public/content/<locale>/reference/<group>.md and permissions.md from reference/*.mjs.
// The generated pages are committed so search, link checks and the inventory read them.
//   node scripts/build-reference.mjs           # write pages
//   node scripts/build-reference.mjs --check   # fail if committed pages are stale
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { languages } from "../src/pages.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const BASE_URL = "https://api.easyhook.dev";
export const referenceGroups = [
  "messages", "conversations", "media", "templates", "flows", "scheduled-messages",
  "webhooks", "consent", "account", "email", "onboarding", "live-chat", "telephony",
];

const ui = {
  body: ["Cuerpo", "Body", "Corpo"],
  query: ["Parámetros de consulta", "Query parameters", "Parâmetros de consulta"],
  pathParams: ["Parámetros de ruta", "Path parameters", "Parâmetros de rota"],
  field: ["Campo", "Field", "Campo"],
  type: ["Tipo", "Type", "Tipo"],
  description: ["Descripción", "Description", "Descrição"],
  required: ["obligatorio", "required", "obrigatório"],
  optional: ["opcional", "optional", "opcional"],
  example: ["Ejemplo", "Example", "Exemplo"],
  response: ["Respuesta", "Response", "Resposta"],
  errors: ["Errores", "Errors", "Erros"],
  code: ["Código", "Code", "Código"],
  permission: ["Permiso", "Permission", "Permissão"],
  anyKey: ["cualquier llave válida", "any valid key", "qualquer chave válida"],
  session: ["sesión del visitante", "visitor session", "sessão do visitante"],
  publicKey: ["llave pública del widget y `Origin`", "widget public key and `Origin`", "chave pública do widget e `Origin`"],
  onboardingToken: ["token de la sesión en la URL", "session token in the URL", "token da sessão na URL"],
  deprecated: ["Obsoleto", "Deprecated", "Obsoleto"],
  commonErrors: [
    "También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.",
    "It can also return the [common errors](/errors#common) for authentication, sender and balance.",
    "Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.",
  ],
};
const L = (key, locale) => ui[key][languages.indexOf(locale)];
const tr = (text, locale) => (typeof text === "string" ? text : text?.[locale] ?? text?.en ?? "");
// Example values written with t(es, en, pt) become the reader's language; everything else is kept as is.
const isLocalized = (value) => value && typeof value === "object" && !Array.isArray(value)
  && Object.keys(value).length === languages.length && languages.every((language) => language in value);
export function localize(value, locale) {
  if (isLocalized(value)) return value[locale];
  if (Array.isArray(value)) return value.map((item) => localize(item, locale));
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, localize(item, locale)]));
  return value;
}

export async function loadGroups() {
  const out = [];
  for (const name of referenceGroups) {
    if (!fs.existsSync(path.join(root, "reference", `${name}.mjs`))) continue;
    const module = await import(pathToFileURL(path.join(root, "reference", `${name}.mjs`)).href);
    out.push({ name, ...module.default });
  }
  return out;
}

export async function loadErrors() {
  return (await import(pathToFileURL(path.join(root, "reference", "errors.mjs")).href)).default;
}

export function concretePath(endpoint) {
  let p = endpoint.example?.path ?? endpoint.path;
  const query = endpoint.example?.query;
  if (query) p += "?" + new URLSearchParams(query).toString();
  return p;
}

function authHeader(endpoint) {
  const auth = endpoint.auth ?? "key";
  if (auth.startsWith("none")) return null;
  if (auth === "session") return { name: "Authorization", shell: "Bearer $LIVE_CHAT_ACCESS_TOKEN", node: "`Bearer ${process.env.LIVE_CHAT_ACCESS_TOKEN}`", python: "f\"Bearer {os.environ['LIVE_CHAT_ACCESS_TOKEN']}\"" };
  return { name: "Authorization", shell: "Bearer $EASYHOOK_API_KEY", node: "`Bearer ${process.env.EASYHOOK_API_KEY}`", python: "f\"Bearer {os.environ['EASYHOOK_API_KEY']}\"" };
}

const indent = (text, spaces) => text.split("\n").map((line, i) => (i === 0 ? line : " ".repeat(spaces) + line)).join("\n");
const pyLiteral = (value) => JSON.stringify(value, null, 4)
  .replace(/\btrue\b/g, "True").replace(/\bfalse\b/g, "False").replace(/\bnull\b/g, "None");

export function curlExample(endpoint) {
  const url = BASE_URL + concretePath(endpoint);
  const ex = endpoint.example ?? {};
  const lines = [`curl${endpoint.method === "GET" ? "" : ` -X ${endpoint.method}`} "${url}"`];
  const auth = authHeader(endpoint);
  if (auth) lines.push(`-H "${auth.name}: ${auth.shell}"`);
  for (const [name, value] of Object.entries(ex.headers ?? {})) lines.push(`-H "${name}: ${value}"`);
  if (ex.body !== undefined) {
    lines.push(`-H "Content-Type: application/json"`);
    lines.push(`-d '${indent(JSON.stringify(ex.body, null, 2), 2).replace(/'/g, "'\\''")}'`);
  }
  if (ex.output) lines.push(`-L -o ${ex.output}`);
  return lines.join(" \\\n  ");
}

export function nodeExample(endpoint) {
  const ex = endpoint.example ?? {};
  const headers = [];
  const auth = authHeader(endpoint);
  if (auth) headers.push(`Authorization: ${auth.node},`);
  for (const [name, value] of Object.entries(ex.headers ?? {})) headers.push(`${JSON.stringify(name)}: ${JSON.stringify(value)},`);
  if (ex.body !== undefined) headers.push(`"Content-Type": "application/json",`);
  const options = [];
  if (endpoint.method !== "GET") options.push(`method: "${endpoint.method}",`);
  if (headers.length) options.push(`headers: {\n    ${headers.join("\n    ")}\n  },`);
  if (ex.body !== undefined) options.push(`body: JSON.stringify(${indent(JSON.stringify(ex.body, null, 2), 2)}),`);
  const call = `const response = await fetch("${BASE_URL}${concretePath(endpoint)}"${options.length ? `, {\n  ${options.join("\n  ")}\n}` : ""});`;
  if (ex.output) {
    return `import { writeFile } from "node:fs/promises";\n\n${call}\nif (!response.ok) throw new Error(JSON.stringify(await response.json()));\nawait writeFile("${ex.output}", Buffer.from(await response.arrayBuffer()));`;
  }
  return `${call}\nconsole.log(response.status, await response.json());`;
}

export function pythonExample(endpoint) {
  const ex = endpoint.example ?? {};
  const args = [`    "${BASE_URL}${concretePath(endpoint)}",`];
  const headers = [];
  const auth = authHeader(endpoint);
  if (auth) headers.push(`"Authorization": ${auth.python}`);
  for (const [name, value] of Object.entries(ex.headers ?? {})) headers.push(`${JSON.stringify(name)}: ${JSON.stringify(value)}`);
  if (headers.length) args.push(`    headers={${headers.join(", ")}},`);
  if (ex.body !== undefined) args.push(`    json=${indent(pyLiteral(ex.body), 4)},`);
  const call = `response = requests.${endpoint.method.toLowerCase()}(\n${args.join("\n")}\n)`;
  const imports = auth ? "import os\n\nimport requests" : "import requests";
  if (ex.output) return `${imports}\n\n${call}\nresponse.raise_for_status()\nwith open("${ex.output}", "wb") as file:\n    file.write(response.content)`;
  return `${imports}\n\n${call}\nprint(response.status_code, response.json())`;
}

function fieldTable(fields, locale) {
  const rows = fields.map((item) => {
    const type = `${item.type} · ${item.required ? `**${L("required", locale)}**` : L("optional", locale)}`;
    return `| \`${item.name}\` | ${type} | ${tr(item.description, locale).replace(/\|/g, "\\|").replace(/\n/g, " ")} |`;
  });
  return `| ${L("field", locale)} | ${L("type", locale)} | ${L("description", locale)} |\n| --- | --- | --- |\n${rows.join("\n")}`;
}

function permission(endpoint, locale) {
  if (endpoint.auth === "session") return L("session", locale);
  if (endpoint.auth === "none") return L("onboardingToken", locale);
  if (endpoint.auth === "none-session") return L("publicKey", locale);
  if (!endpoint.scope) return L("anyKey", locale);
  const or = ["o", "or", "ou"][languages.indexOf(locale)];
  return endpoint.scope.split(" | ").map((scope) => `\`${scope}\``).join(` ${or} `);
}

export function renderEndpoint(source, errors, locale) {
  const endpoint = { ...source, example: localize(source.example, locale), response: localize(source.response, locale) };
  const parts = [];
  parts.push(`## ${tr(endpoint.title, locale)} {#${endpoint.id}}`);
  const method = endpoint.method.toLowerCase();
  parts.push(`<p class="endpoint"><span class="method ${method}">${endpoint.method}</span><code>${endpoint.path.replace(/:([A-Za-z]+)/g, "{$1}")}</code><span class="scope">${L("permission", locale)}: ${permission(endpoint, locale).replace(/`([^`]+)`/g, "<code>$1</code>")}</span></p>`);
  if (endpoint.deprecated) parts.push(`> **${L("deprecated", locale)}.** ${tr(endpoint.deprecated, locale)}`);
  parts.push(tr(endpoint.summary, locale));
  for (const note of endpoint.notes ?? []) parts.push(`- ${tr(note, locale)}`.replace(/\n/g, " "));
  if (endpoint.params?.length) parts.push(`### ${L("pathParams", locale)}\n\n${fieldTable(endpoint.params, locale)}`);
  if (endpoint.query?.length) parts.push(`### ${L("query", locale)}\n\n${fieldTable(endpoint.query, locale)}`);
  if (endpoint.body?.length) parts.push(`### ${L("body", locale)}\n\n${fieldTable(endpoint.body, locale)}`);
  if (endpoint.example) {
    parts.push(`### ${L("example", locale)}\n\n\`\`\`bash\n${curlExample(endpoint)}\n\`\`\`\n\n\`\`\`javascript\n${nodeExample(endpoint)}\n\`\`\`\n\n\`\`\`python\n${pythonExample(endpoint)}\n\`\`\``);
  }
  if (endpoint.response) {
    const status = endpoint.response.status ?? 200;
    const body = endpoint.response.body === undefined ? "" : `\n\n\`\`\`json\n${JSON.stringify(endpoint.response.body, null, 2)}\n\`\`\``;
    const note = endpoint.response.note ? `\n\n${tr(endpoint.response.note, locale)}` : "";
    parts.push(`### ${L("response", locale)} \`${status}\`${body}${note}`);
  }
  if (endpoint.errors?.length) {
    const rows = endpoint.errors.map((code) => {
      const entry = errors.codes[code];
      if (!entry) throw new Error(`${endpoint.id}: error ${code} is not in reference/errors.mjs`);
      return `| \`${entry.status}\` | [\`${code}\`](/errors#${code}) | ${tr(entry.text, locale)} |`;
    });
    parts.push(`### ${L("errors", locale)}\n\n| HTTP | ${L("code", locale)} | ${L("description", locale)} |\n| --- | --- | --- |\n${rows.join("\n")}\n\n${L("commonErrors", locale)}`);
  }
  return parts.join("\n\n");
}

export function renderGroup(group, errors, locale) {
  const header = `# ${tr(group.title, locale)}\n\n${tr(group.intro, locale)}`;
  return `${header}\n\n${group.endpoints.map((endpoint) => renderEndpoint(endpoint, errors, locale)).join("\n\n")}\n`;
}

export function renderPermissions(groups, errors, locale) {
  const P = errors.permissionsPage;
  const head = ["| Permiso | Ruta | Operación |", "| Permission | Route | Operation |", "| Permissão | Rota | Operação |"][languages.indexOf(locale)];
  const tableTitle = ["Permiso por ruta", "Permission by route", "Permissão por rota"][languages.indexOf(locale)];
  const scopeHead = ["| Permiso | Permite |", "| Permission | Allows |", "| Permissão | Permite |"][languages.indexOf(locale)];
  const scopes = P.scopes.map(([scope, text]) => `| \`${scope}\` | ${tr(text, locale)} |`);
  const rows = groups.flatMap((group) => group.endpoints.map((endpoint) =>
    `| ${permission(endpoint, locale)} | \`${endpoint.method} ${endpoint.path.replace(/:([A-Za-z]+)/g, "{$1}")}\` | [${tr(endpoint.title, locale)}](/reference/${group.name}#${endpoint.id}) |`));
  return [
    `# ${tr(P.title, locale)} {#permissions}`,
    tr(P.intro, locale),
    `## ${tr(P.scopesTitle, locale)} {#scopes}`,
    `${scopeHead}\n| --- | --- |\n${scopes.join("\n")}`,
    tr(P.legacy, locale),
    `## ${tr(P.sendersTitle, locale)} {#senders}`,
    tr(P.senders, locale),
    `## ${tr(P.missingTitle, locale)} {#missing}`,
    tr(P.missing, locale),
    `## ${tableTitle} {#by-route}`,
    `${head}\n| --- | --- | --- |\n${rows.join("\n")}`,
  ].join("\n\n") + "\n";
}

export function renderErrors(errors, locale) {
  const P = errors.page;
  const codeRow = (code) => {
    const entry = errors.codes[code];
    return `| \`${entry.status}\` | <span id="${code}"></span>\`${code}\` | ${tr(entry.text, locale)} |`;
  };
  const head = `| HTTP | ${L("code", locale)} | ${L("description", locale)} |\n| --- | --- | --- |`;
  const groups = Object.keys(errors.groupTitles).filter((group) => group !== "common");
  const byGroup = groups.map((group) => {
    const codes = Object.keys(errors.codes).filter((code) => errors.codes[code].group === group && !errors.common.includes(code)).sort();
    return codes.length ? `### ${tr(errors.groupTitles[group], locale)} {#${group}}\n\n${head}\n${codes.map(codeRow).join("\n")}` : "";
  }).filter(Boolean);
  const fields = P.fields.map(([name, text]) => `| \`${name}\` | ${tr(text, locale)} |`);
  const fieldHead = `| ${L("field", locale)} | ${L("description", locale)} |\n| --- | --- |`;
  const metaRows = errors.meta.map(([code, text, retry]) => `| <span id="meta-${code}"></span>\`${code}\` | ${tr(text, locale)} | ${tr(retry ? P.yes : P.no, locale)} |`);
  return [
    `# ${tr(P.title, locale)} {#errors}`,
    tr(P.intro, locale),
    `## ${tr(P.formatTitle, locale)} {#format}`,
    `\`\`\`json\n${JSON.stringify(localize(P.example, locale), null, 2)}\n\`\`\``,
    tr(P.format, locale),
    `${fieldHead}\n${fields.join("\n")}`,
    `## ${tr(P.retryTitle, locale)} {#retry}`,
    tr(P.retry, locale),
    `## ${tr(P.commonTitle, locale)} {#common}`,
    tr(P.common, locale),
    `${head}\n${errors.common.map(codeRow).join("\n")}`,
    `## ${tr(P.metaTitle, locale)} {#meta}`,
    tr(P.meta, locale),
    `| \`meta_code\` | ${L("description", locale)} | ${tr(P.retryable, locale)} |\n| --- | --- | --- |\n${metaRows.join("\n")}`,
    `## ${tr(P.catalogTitle, locale)} {#catalog}`,
    byGroup.join("\n\n"),
  ].join("\n\n") + "\n";
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const groups = await loadGroups();
  const errors = await loadErrors();
  const outputs = [];
  for (const locale of languages) {
    for (const group of groups) outputs.push([path.join(root, "public/content", locale, "reference", `${group.name}.md`), renderGroup(group, errors, locale)]);
    outputs.push([path.join(root, "public/content", locale, "permissions.md"), renderPermissions(groups, errors, locale)]);
    outputs.push([path.join(root, "public/content", locale, "errors.md"), renderErrors(errors, locale)]);
  }
  const stale = outputs.filter(([file, text]) => !fs.existsSync(file) || fs.readFileSync(file, "utf8") !== text);
  if (process.argv.includes("--check")) {
    if (stale.length) {
      console.error(`Generated reference is stale. Run node scripts/build-reference.mjs:\n${stale.map(([file]) => `- ${path.relative(root, file)}`).join("\n")}`);
      process.exit(1);
    }
    console.log(`Reference up to date: ${groups.reduce((n, g) => n + g.endpoints.length, 0)} endpoints × ${languages.length} languages.`);
  } else {
    for (const [file, text] of stale) {
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, text);
    }
    console.log(`Wrote ${stale.length} of ${outputs.length} reference pages.`);
  }
}

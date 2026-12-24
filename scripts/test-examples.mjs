// Runs every curl, Node.js and Python example in the docs against the local sandbox API.
// An example passes when the real handler accepts its shape: a 2xx, or a business error
// caused by sandbox data (an unknown resource ID, an unconfigured provider). It fails on
// unknown routes, bad auth and validation errors such as missing_required_fields.
//
//   pesado node scripts/test-examples.mjs [--locale es] [--only reference/messages]
import { execFile } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { SANDBOX_KEY, startSandbox } from "./sandbox-api.mjs";

const run = promisify(execFile);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const arg = (name) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : null; };
const locale = arg("--locale") ?? "es";
const only = arg("--only");

// Error codes that mean the example itself is wrong.
const shapeError = (code) => /^(invalid_|missing_|unsupported_)/.test(code)
  || ["tenant_id_not_allowed", "ambiguous_media_reference", "ambiguous_sender", "sender_identifier_mismatch", "sender_phone_mismatch", "request_failed"].includes(code);
// Codes the sandbox cannot satisfy because it has no data or provider behind them.
const sandboxLimit = (code) => /(_not_found|_not_configured|_not_available|_unavailable|_failed)$/.test(code)
  || ["invalid_live_chat_session", "live_chat_session_required", "onboarding_session_not_found", "feature_not_available"].includes(code);
// Validation that depends on sandbox data, not on the example's shape.
// The sandbox has no Live Chat sessions or widgets: these prove the route and auth gate only.
const dataDependent = new Set(["invalid_live_chat_bootstrap", "invalid_live_chat_key", "invalid_live_chat_session", "invalid_live_chat_refresh"]);

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? walk(path.join(dir, entry.name)) : [path.join(dir, entry.name)]);
}

export function collectExamples(baseDir = path.join(root, "public/content", locale)) {
  const examples = [];
  for (const file of walk(baseDir).filter((name) => name.endsWith(".md"))) {
    const page = path.relative(baseDir, file).replace(/\.md$/, "");
    if (only && page !== only) continue;
    let section = page;
    const text = fs.readFileSync(file, "utf8");
    const re = /^## .*?\{#([a-z0-9-]+)\}\s*$|^## (.+)$|^```(bash|javascript|python)\n([\s\S]*?)^```/gm;
    for (const m of text.matchAll(re)) {
      if (m[1] || m[2]) { section = m[1] ?? m[2]; continue; }
      const [lang, code] = [m[3], m[4]];
      if (!code.includes("https://api.easyhook.dev")) continue;
      if (/<!-- no-run -->/.test(text.slice(Math.max(0, m.index - 40), m.index))) continue;
      examples.push({ page, section, lang, code });
    }
  }
  return examples;
}

async function execute(example, baseUrl, dir) {
  const code = example.code.replaceAll("https://api.easyhook.dev", baseUrl);
  const env = { ...process.env, EASYHOOK_API_KEY: SANDBOX_KEY, LIVE_CHAT_ACCESS_TOKEN: "eh_chat_session_sandboxsandboxsandboxsandboxsandbox00" };
  const opts = { cwd: dir, env, timeout: 40000, maxBuffer: 4 << 20 };
  if (example.lang === "bash") {
    // Report the status without changing what the reader copies.
    const script = code.replace(/(^|\n)(\s*)curl /g, "$1$2curl -s -w '\\n__STATUS__%{http_code}' ");
    const { stdout } = await run("bash", ["-c", script], opts).catch((error) => error);
    const status = Number((stdout ?? "").match(/__STATUS__(\d{3})/)?.[1] ?? 0);
    // A download (-o file) writes the error body to the file instead of stdout.
    const output = code.match(/-o (\S+)/)?.[1];
    const saved = output && fs.existsSync(path.join(dir, output)) ? fs.readFileSync(path.join(dir, output), "utf8") : "";
    return { status, body: status >= 400 && saved ? saved : (stdout ?? "").replace(/\n?__STATUS__\d{3}/, "") };
  }
  const file = path.join(dir, example.lang === "python" ? "example.py" : "example.mjs");
  fs.writeFileSync(file, code);
  const result = await run(example.lang === "python" ? "python3" : "node", [file], opts).catch((error) => error);
  const out = `${result.stdout ?? ""}${result.stderr ?? ""}`;
  const match = out.match(/^(\d{3}) ([\s\S]*)$/m);
  if (match) return { status: Number(match[1]), body: match[2] };
  // Downloads write a file and print nothing on success.
  if (!result.code && !out.trim()) return { status: 200, body: "" };
  // Python downloads call raise_for_status(); recover the HTTP status from the traceback.
  const raised = out.match(/HTTPError: (\d{3}) /);
  if (raised) return { status: Number(raised[1]), body: out.slice(-300), sessionAuth: code.includes("LIVE_CHAT_ACCESS_TOKEN") };
  const embedded = out.match(/["']?error["']?\s*:\s*["']([a-z0-9_]+)["']/);
  return { status: embedded ? 400 : 0, body: out.slice(0, 400) };
}

function verdict({ status, body }) {
  let error = null;
  // curl prints JSON, Node prints util.inspect and Python prints a dict.
  try { error = JSON.parse(body).error ?? null; } catch { error = body.match(/["']?error["']?\s*:\s*["']([a-z0-9_]+)["']/)?.[1] ?? null; }
  if (status >= 200 && status < 300) return { ok: true, kind: "ok", error };
  if (!status) return { ok: false, kind: "did not run", error };
  if (status === 404 && /Route .* not found/.test(body)) return { ok: false, kind: "unknown route", error };
  if (error === "invalid_api_key") return { ok: false, kind: "auth", error };
  if (!error && status === 401 && arguments[0].sessionAuth) return { ok: true, kind: "sandbox", error: "invalid_live_chat_session" };
  if (error && dataDependent.has(error)) return { ok: true, kind: "sandbox", error };
  if (error && shapeError(error)) return { ok: false, kind: "validation", error };
  if (error && sandboxLimit(error)) return { ok: true, kind: "sandbox", error };
  if (status >= 400 && status < 500 && error) return { ok: true, kind: "business", error };
  return { ok: false, kind: `http ${status}`, error };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const sandbox = await startSandbox({ port: 0 });
  const baseUrl = `http://127.0.0.1:${sandbox.app.server.address().port}`;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "easyhook-examples-"));
  const examples = collectExamples();
  const results = [];
  for (const example of examples) {
    const outcome = await execute(example, baseUrl, dir);
    results.push({ ...example, ...outcome, ...verdict(outcome) });
  }
  await sandbox.close();
  fs.rmSync(dir, { recursive: true, force: true });

  const counts = results.reduce((acc, r) => ({ ...acc, [r.kind]: (acc[r.kind] ?? 0) + 1 }), {});
  for (const r of results.filter((x) => !x.ok || process.argv.includes("--verbose"))) {
    console.log(`${r.ok ? "ok  " : "FAIL"} ${r.page}#${r.section} [${r.lang}] ${r.status} ${r.kind}${r.error ? ` ${r.error}` : ""}`);
    if (!r.ok) console.log(`     ${r.body.slice(0, 300).replace(/\n/g, " ")}`);
  }
  console.log(`${results.length} examples in ${locale}:`, counts);
  if (process.argv.includes("--json")) fs.writeFileSync(arg("--json"), JSON.stringify(results.map(({ code, ...r }) => r), null, 1));
  if (results.some((r) => !r.ok)) process.exit(1);
}

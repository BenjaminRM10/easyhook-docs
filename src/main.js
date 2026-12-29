import DOMPurify from "dompurify";
import { marked } from "marked";
import { Check, ChevronRight, Clipboard, ExternalLink, Menu, Moon, Search, Sun, X } from "lucide";
import { aliases, contentPath, defaultSlug, groups, headingParts, languages, pages, resolveSlug } from "./pages.js";
import "./styles.css";

const copy = {
  openNavigation: ["Abrir navegación", "Open navigation", "Abrir navegação"],
  closeNavigation: ["Cerrar navegación", "Close navigation", "Fechar navegação"],
  changeTheme: ["Cambiar tema", "Change theme", "Alterar tema"],
  search: ["Buscar", "Search", "Buscar"],
  searchPlaceholder: ["Busca una ruta, un error o un tema", "Search a route, an error or a topic", "Busque uma rota, um erro ou um tema"],
  support: ["Soporte", "Support", "Suporte"],
  loading: ["Cargando…", "Loading…", "Carregando…"],
  copyPage: ["Copiar como Markdown", "Copy as Markdown", "Copiar como Markdown"],
  copied: ["Copiado", "Copied", "Copiado"],
  copyCode: ["Copiar código", "Copy code", "Copiar código"],
  onThisPage: ["En esta página", "On this page", "Nesta página"],
  loadError: ["No se pudo cargar esta página", "This page could not be loaded", "Não foi possível carregar esta página"],
  retry: ["Reintentar", "Retry", "Tentar de novo"],
  noResults: ["Sin resultados. Prueba con el nombre de la ruta o del error.", "No results. Try the route or error name.", "Sem resultados. Tente o nome da rota ou do erro."],
  headingLink: ["Enlace a esta sección", "Link to this section", "Link para esta seção"],
  previous: ["Anterior", "Previous", "Anterior"],
  next: ["Siguiente", "Next", "Próximo"],
  portal: ["Ir al portal", "Open the portal", "Abrir o portal"],
};

const tabLabels = { bash: "curl", javascript: "Node.js", python: "Python" };
const app = document.querySelector("#app");
const state = {
  page: defaultSlug,
  theme: storage("easyhook-docs-theme") === "dark" ? "dark" : "light",
  language: storedLanguage(),
  tab: storage("easyhook-docs-tab") ?? "bash",
};
const markdownCache = new Map();
const indexCache = new Map();

function storage(key, value) {
  try {
    if (value === undefined) return localStorage.getItem(key);
    localStorage.setItem(key, value);
  } catch { /* private mode: keep defaults */ }
  return null;
}

function storedLanguage() {
  const fromUrl = new URLSearchParams(location.search).get("lang");
  if (languages.includes(fromUrl)) return fromUrl;
  const stored = storage("easyhook.language");
  if (languages.includes(stored)) return stored;
  const browser = (navigator.language || "es").toLowerCase();
  if (browser.startsWith("pt")) return "pt-BR";
  return browser.startsWith("en") ? "en" : "es";
}

const text = (value) => value[languages.indexOf(state.language)];
const pageBySlug = (slug) => pages.find((page) => page.slug === slug);
const escapeHtml = (value) => value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

marked.use({
  gfm: true,
  renderer: {
    heading({ tokens, depth, text: source }) {
      const { id } = headingParts(source);
      const html = this.parser.parseInline(tokens).replace(/\s*\{#[a-z0-9_-]+\}\s*$/, "");
      if (depth === 1) return `<h1 id="${id}">${html}</h1>`;
      return `<h${depth} id="${id}">${html}<a class="heading-link" href="#${id}" aria-label="${text(copy.headingLink)}">#</a></h${depth}>`;
    },
    code({ text: code, lang }) {
      const language = (lang || "").split(/\s/)[0];
      const label = language && language !== "text" ? `<span class="code-lang">${escapeHtml(tabLabels[language] ?? language)}</span>` : "";
      return `<pre data-lang="${escapeHtml(language)}">${label}<code class="language-${escapeHtml(language)}">${escapeHtml(code)}</code></pre>`;
    },
    link({ href, title, tokens }) {
      const label = this.parser.parseInline(tokens);
      const external = /^https?:\/\//.test(href) && !href.startsWith("https://docs.easyhook.dev");
      return `<a href="${escapeHtml(href)}"${title ? ` title="${escapeHtml(title)}"` : ""}${external ? ' target="_blank" rel="noopener"' : ""}>${label}</a>`;
    },
  },
});

function iconSvg(icon, size = 18) {
  const [tag, attrs, children] = icon;
  const render = ([childTag, childAttrs]) => `<${childTag} ${Object.entries(childAttrs).map(([key, value]) => `${key}="${value}"`).join(" ")}></${childTag}>`;
  return `<${tag} ${Object.entries({ ...attrs, width: size, height: size, "aria-hidden": "true" }).map(([key, value]) => `${key}="${value}"`).join(" ")}>${children.map(render).join("")}</${tag}>`;
}

function languageSwitcher() {
  return `<div class="language-switcher" role="group" aria-label="Language">${languages.map((language) =>
    `<button type="button" data-language="${language}" aria-pressed="${state.language === language}">${language === "pt-BR" ? "PT" : language.toUpperCase()}</button>`).join("")}</div>`;
}

function navigation() {
  return Object.keys(groups).map((group) => {
    const items = pages.filter((page) => page.group === group);
    return `<section><h2>${text(groups[group])}</h2>${items.map((page) =>
      `<a href="/${page.slug}" data-page="${page.slug}"${state.page === page.slug ? ' aria-current="page"' : ""}>${text(page.label)}</a>`).join("")}</section>`;
  }).join("");
}

function shell() {
  app.innerHTML = `
    <a class="skip-link" href="#doc">${state.language === "en" ? "Skip to content" : state.language === "pt-BR" ? "Pular para o conteúdo" : "Ir al contenido"}</a>
    <header class="topbar">
      <button class="icon-button menu-button" data-menu aria-label="${text(copy.openNavigation)}" aria-expanded="false" aria-controls="sidebar">${iconSvg(Menu)}</button>
      <a class="brand" href="/${defaultSlug}" data-page="${defaultSlug}"><img src="/easyhook-icon.png" alt="" width="28" height="28" /><strong>Easyhook</strong><span>Docs</span></a>
      <button class="search-button" data-search aria-label="${text(copy.search)}">${iconSvg(Search, 16)}<span>${text(copy.search)}</span><kbd>/</kbd></button>
      <div class="topbar-actions">
        ${languageSwitcher()}
        <button class="icon-button" data-theme-toggle aria-label="${text(copy.changeTheme)}">${iconSvg(state.theme === "dark" ? Sun : Moon)}</button>
        <a class="portal-link" href="https://www.easyhook.dev/portal" target="_blank" rel="noopener">${text(copy.portal)}${iconSvg(ExternalLink, 14)}</a>
      </div>
    </header>
    <aside class="sidebar" id="sidebar">
      <nav aria-label="Docs">${navigation()}</nav>
      <footer>${languageSwitcher()}<a class="mobile-portal" href="https://www.easyhook.dev/portal" target="_blank" rel="noopener">${text(copy.portal)}${iconSvg(ExternalLink, 14)}</a><a href="mailto:soporte@easyhook.dev">${text(copy.support)} · soporte@easyhook.dev</a></footer>
    </aside>
    <div class="scrim" data-close></div>
    <main class="content-shell">
      <div class="reader"><article id="doc" tabindex="-1"><div class="loading">${text(copy.loading)}</div></article><aside id="toc" aria-label="${text(copy.onThisPage)}"></aside></div>
    </main>
    <dialog id="search-dialog" aria-label="${text(copy.search)}">
      <div class="search-dialog-head">${iconSvg(Search)}<input type="search" placeholder="${text(copy.searchPlaceholder)}" aria-label="${text(copy.search)}" autocomplete="off" spellcheck="false" /><button class="icon-button" data-search-close aria-label="Esc">${iconSvg(X)}</button></div>
      <div class="search-results" role="listbox"></div>
    </dialog>`;
  bindShell();
}

function bindShell() {
  document.querySelector("[data-menu]").addEventListener("click", () => setMobileMenu(!document.body.classList.contains("nav-open")));
  document.querySelector("[data-close]").addEventListener("click", () => setMobileMenu(false));
  document.querySelectorAll("[data-theme-toggle]").forEach((button) => button.addEventListener("click", toggleTheme));
  document.querySelectorAll("[data-search]").forEach((button) => button.addEventListener("click", openSearch));
  document.querySelector("[data-search-close]").addEventListener("click", () => document.querySelector("#search-dialog").close());
  const input = document.querySelector("#search-dialog input");
  input.addEventListener("input", () => runSearch(input.value));
  input.addEventListener("keydown", moveSearchSelection);
  document.querySelectorAll("[data-language]").forEach((button) => button.addEventListener("click", () => setLanguage(button.dataset.language)));
  document.querySelectorAll(".sidebar [data-page]").forEach((link) => {
    const prefetch = () => void fetchMarkdown(state.language, link.dataset.page).catch(() => {});
    link.addEventListener("pointerenter", prefetch, { passive: true });
    link.addEventListener("focus", prefetch, { passive: true });
  });
}

// Internal links navigate without a reload; hashes scroll inside the page.
document.addEventListener("click", (event) => {
  const link = event.target.closest("a[href]");
  if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || link.target === "_blank") return;
  const url = new URL(link.getAttribute("href"), location.href);
  if (url.origin !== location.origin || url.pathname.startsWith("/downloads/")) return;
  if (link.classList.contains("skip-link")) { document.querySelector("#doc").focus(); return; }
  const slug = resolveSlug(url.pathname);
  if (!slug) return;
  event.preventDefault();
  navigate(slug, url.hash);
});

function setLanguage(language) {
  if (!languages.includes(language) || state.language === language) return;
  state.language = language;
  storage("easyhook.language", language);
  document.documentElement.lang = language === "es" ? "es-MX" : language;
  const url = new URL(location.href);
  if (url.searchParams.has("lang")) {
    url.searchParams.set("lang", language);
    history.replaceState({}, "", url);
  }
  setMobileMenu(false);
  const scroll = location.hash;
  shell();
  loadPage(scroll);
}

function navigate(slug, hash = "") {
  setMobileMenu(false);
  if (slug === state.page) {
    history.pushState({}, "", `/${slug}${hash}`);
    scrollToHash(hash);
    return;
  }
  state.page = slug;
  history.pushState({}, "", `/${slug}${hash}`);
  updateNavigation();
  loadPage(hash);
}

function setMobileMenu(open) {
  document.body.classList.toggle("nav-open", open);
  document.querySelector("[data-menu]")?.setAttribute("aria-expanded", String(open));
}

function updateNavigation() {
  document.querySelectorAll(".sidebar [data-page]").forEach((link) => {
    if (link.dataset.page === state.page) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  document.querySelector(".sidebar [aria-current]")?.scrollIntoView({ block: "nearest" });
}

async function fetchMarkdown(language, slug) {
  const key = `${language}:${slug}`;
  if (!markdownCache.has(key)) {
    markdownCache.set(key, fetch(contentPath(language, slug)).then((response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.text();
    }).catch((error) => { markdownCache.delete(key); throw error; }));
  }
  return markdownCache.get(key);
}

function render(markdown) {
  return DOMPurify.sanitize(marked.parse(markdown), { ADD_ATTR: ["target", "data-lang"] });
}

async function loadPage(hash = location.hash) {
  const article = document.querySelector("#doc");
  const page = pageBySlug(state.page);
  try {
    const markdown = await fetchMarkdown(state.language, state.page);
    if (page !== pageBySlug(state.page)) return;
    article.innerHTML = `${render(markdown)}${pager()}`;
    const title = article.querySelector("h1");
    const heading = document.createElement("div");
    heading.className = "page-heading";
    title?.before(heading);
    if (title) heading.append(title);
    heading.insertAdjacentHTML("beforeend", `<div class="page-actions"><button type="button" data-copy-page>${iconSvg(Clipboard, 15)}<span>${text(copy.copyPage)}</span></button></div>`);
    article.querySelector("[data-copy-page]")?.addEventListener("click", (event) => copyText(markdown, event.currentTarget, true));
    groupCodeTabs(article);
    article.querySelectorAll("pre").forEach(addCopyButton);
    article.querySelectorAll("table").forEach((table) => table.outerHTML = `<div class="table-wrap" tabindex="0">${table.outerHTML}</div>`);
    buildToc(article);
    document.title = `${text(page.label)} · Easyhook Docs`;
    scrollToHash(hash, true);
  } catch (error) {
    article.innerHTML = `<div class="error"><h1>${text(copy.loadError)}</h1><p>${escapeHtml(error.message)}</p><button type="button" data-retry>${text(copy.retry)}</button></div>`;
    article.querySelector("[data-retry]").addEventListener("click", () => loadPage(hash));
  }
}

function pager() {
  const index = pages.findIndex((page) => page.slug === state.page);
  const prev = pages[index - 1];
  const next = pages[index + 1];
  const link = (page, label, cls) => page ? `<a class="${cls}" href="/${page.slug}"><span>${label}</span><strong>${text(page.label)}</strong></a>` : "<span></span>";
  return `<nav class="pager" aria-label="${text(copy.previous)} / ${text(copy.next)}">${link(prev, text(copy.previous), "prev")}${link(next, text(copy.next), "next")}</nav>`;
}

function scrollToHash(hash, instant = false) {
  const id = decodeURIComponent((hash || "").replace(/^#/, ""));
  const target = id ? document.getElementById(id) : null;
  if (target) {
    target.scrollIntoView({ behavior: instant ? "instant" : "smooth", block: "start" });
    target.classList.add("flash");
    setTimeout(() => target.classList.remove("flash"), 1600);
  } else {
    scrollTo({ top: 0, behavior: instant ? "instant" : "smooth" });
  }
}

// Consecutive curl / Node.js / Python blocks become one tabbed example.
function groupCodeTabs(article) {
  const blocks = [...article.querySelectorAll("pre[data-lang]")];
  const used = new Set();
  for (const block of blocks) {
    if (used.has(block) || !tabLabels[block.dataset.lang]) continue;
    const group = [block];
    let next = block.nextElementSibling;
    while (next && next.matches("pre[data-lang]") && tabLabels[next.dataset.lang] && !group.some((b) => b.dataset.lang === next.dataset.lang)) {
      group.push(next);
      next = next.nextElementSibling;
    }
    if (group.length < 2) continue;
    group.forEach((b) => used.add(b));
    const wrapper = document.createElement("div");
    wrapper.className = "code-tabs";
    const bar = document.createElement("div");
    bar.className = "code-tabs-bar";
    bar.setAttribute("role", "tablist");
    block.before(wrapper);
    wrapper.append(bar);
    for (const item of group) {
      const lang = item.dataset.lang;
      const button = document.createElement("button");
      button.type = "button";
      button.setAttribute("role", "tab");
      button.dataset.tab = lang;
      button.textContent = tabLabels[lang];
      button.addEventListener("click", () => selectTab(lang));
      bar.append(button);
      item.querySelector(".code-lang")?.remove();
      wrapper.append(item);
    }
  }
  applyTab(article);
}

function selectTab(lang) {
  state.tab = lang;
  storage("easyhook-docs-tab", lang);
  applyTab(document);
}

function applyTab(scope) {
  scope.querySelectorAll(".code-tabs").forEach((wrapper) => {
    const available = [...wrapper.querySelectorAll("pre")].map((pre) => pre.dataset.lang);
    const active = available.includes(state.tab) ? state.tab : available[0];
    wrapper.querySelectorAll("pre").forEach((pre) => { pre.hidden = pre.dataset.lang !== active; });
    wrapper.querySelectorAll("[data-tab]").forEach((button) => button.setAttribute("aria-selected", String(button.dataset.tab === active)));
  });
}

function addCopyButton(block) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "copy-code";
  button.innerHTML = iconSvg(Clipboard, 15);
  button.setAttribute("aria-label", text(copy.copyCode));
  button.addEventListener("click", () => copyText(block.querySelector("code").textContent, button));
  block.append(button);
}

async function copyText(value, button, withLabel = false) {
  try { await navigator.clipboard.writeText(value); } catch { return; }
  const original = button.innerHTML;
  button.innerHTML = `${iconSvg(Check, 15)}${withLabel ? `<span>${text(copy.copied)}</span>` : ""}`;
  setTimeout(() => { button.innerHTML = original; }, 1400);
}

let tocObserver;
function buildToc(article) {
  const headings = [...article.querySelectorAll("h2[id]")];
  const toc = document.querySelector("#toc");
  toc.innerHTML = headings.length > 1 ? `<p>${text(copy.onThisPage)}</p>${headings.map((heading) =>
    `<a href="#${heading.id}" data-toc="${heading.id}">${escapeHtml(heading.textContent.replace(/#$/, ""))}</a>`).join("")}` : "";
  tocObserver?.disconnect();
  tocObserver = new IntersectionObserver((entries) => {
    const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
    if (!visible) return;
    toc.querySelectorAll("[data-toc]").forEach((link) => link.classList.toggle("active", link.dataset.toc === visible.target.id));
  }, { rootMargin: "-80px 0px -70% 0px" });
  headings.forEach((heading) => tocObserver.observe(heading));
}

function toggleTheme() {
  state.theme = state.theme === "dark" ? "light" : "dark";
  storage("easyhook-docs-theme", state.theme);
  document.documentElement.dataset.theme = state.theme;
  document.querySelectorAll("[data-theme-toggle]").forEach((button) => { button.innerHTML = iconSvg(state.theme === "dark" ? Sun : Moon); });
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", state.theme === "dark" ? "#0B121C" : "#E8ECF1");
}

// Search covers every section of every page. The index is built once per language.
async function searchIndex(language) {
  if (!indexCache.has(language)) {
    indexCache.set(language, Promise.all(pages.map(async (page) => {
      const markdown = await fetchMarkdown(language, page.slug).catch(() => "");
      const sections = [];
      let current = { id: "", title: text(page.label), body: [] };
      for (const line of markdown.split("\n")) {
        const heading = line.match(/^(#{1,3}) (.+)$/);
        if (heading && heading[1] !== "#") {
          sections.push(current);
          const { title, id } = headingParts(heading[2]);
          current = { id: heading[1] === "##" ? id : current.id, title: title.replace(/`/g, ""), parent: heading[1] === "###" ? current.title : null, body: [] };
        } else {
          current.body.push(line);
        }
      }
      sections.push(current);
      return sections.map((section) => ({ page, ...section, body: section.body.join(" ").replace(/<[^>]+>/g, " ") }));
    })).then((all) => all.flat()));
  }
  return indexCache.get(language);
}

const normalize = (value) => value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

async function runSearch(query) {
  const target = document.querySelector(".search-results");
  const terms = normalize(query.trim()).split(/\s+/).filter(Boolean);
  if (!terms.length) {
    target.innerHTML = pages.filter((page) => ["quickstart", "reference/messages", "errors", "permissions", "mcp"].includes(page.slug))
      .map((page, i) => resultButton({ page, id: "", title: text(page.label) }, i)).join("");
    bindResults(target);
    return;
  }
  const index = await searchIndex(state.language);
  if (document.querySelector("#search-dialog input").value !== query || !target.isConnected) return;
  const scored = index.map((entry) => {
    const title = normalize(entry.title);
    const body = normalize(entry.body);
    const label = normalize(text(entry.page.label));
    let score = 0;
    for (const term of terms) {
      if (title.includes(term)) score += title === term ? 12 : 6;
      else if (label.includes(term)) score += 3;
      else if (body.includes(term)) score += 1;
      else return null;
    }
    return { ...entry, score, snippet: snippet(entry.body, terms[0]) };
  }).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 20);
  target.innerHTML = scored.map(resultButton).join("") || `<p class="empty-search">${text(copy.noResults)}</p>`;
  bindResults(target);
}

function snippet(body, term) {
  const plain = body.replace(/\s+/g, " ").replace(/[|*`#>]/g, "").trim();
  const at = normalize(plain).indexOf(term);
  if (at < 0) return plain.slice(0, 110);
  const start = Math.max(0, at - 40);
  return `${start ? "…" : ""}${plain.slice(start, start + 120)}…`;
}

function resultButton(entry, i) {
  const href = `/${entry.page.slug}${entry.id ? `#${entry.id}` : ""}`;
  return `<a class="search-result" role="option" href="${href}" data-index="${i}"${i === 0 ? ' aria-selected="true"' : ""}>
    <span class="result-path">${escapeHtml(text(groups[entry.page.group]))} › ${escapeHtml(text(entry.page.label))}</span>
    <strong>${escapeHtml(entry.title)}</strong>${entry.snippet ? `<span class="result-snippet">${escapeHtml(entry.snippet)}</span>` : ""}${iconSvg(ChevronRight, 16)}</a>`;
}

function bindResults(target) {
  target.querySelectorAll(".search-result").forEach((link) => link.addEventListener("click", () => document.querySelector("#search-dialog").close()));
}

function moveSearchSelection(event) {
  const results = [...document.querySelectorAll(".search-result")];
  if (!results.length) return;
  const current = results.findIndex((r) => r.getAttribute("aria-selected") === "true");
  let next = current;
  if (event.key === "ArrowDown") next = Math.min(results.length - 1, current + 1);
  else if (event.key === "ArrowUp") next = Math.max(0, current - 1);
  else if (event.key === "Enter") { event.preventDefault(); results[Math.max(0, current)].click(); return; }
  else return;
  event.preventDefault();
  results.forEach((r, i) => r.setAttribute("aria-selected", String(i === next)));
  results[next].scrollIntoView({ block: "nearest" });
}

async function openSearch() {
  const dialog = document.querySelector("#search-dialog");
  dialog.showModal();
  const input = dialog.querySelector("input");
  input.select();
  input.focus();
  await runSearch(input.value);
  searchIndex(state.language);
}

function routeFromLocation() {
  const path = location.pathname.replace(/^\/+|\/+$/g, "");
  const slug = path ? resolveSlug(path) : defaultSlug;
  if (slug && path && aliases[path]) history.replaceState({}, "", `/${slug}${location.search}${location.hash}`);
  return slug ?? defaultSlug;
}

window.addEventListener("popstate", () => {
  const slug = routeFromLocation();
  setMobileMenu(false);
  if (slug === state.page) { scrollToHash(location.hash); return; }
  state.page = slug;
  updateNavigation();
  loadPage(location.hash);
});
window.addEventListener("keydown", (event) => {
  const typing = /input|textarea|select/i.test(document.activeElement?.tagName ?? "");
  if (((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") || (event.key === "/" && !typing)) {
    event.preventDefault();
    openSearch();
  }
  if (event.key === "Escape") setMobileMenu(false);
});

document.documentElement.dataset.theme = state.theme;
document.documentElement.lang = state.language === "es" ? "es-MX" : state.language;
state.page = routeFromLocation();
shell();
loadPage(location.hash);

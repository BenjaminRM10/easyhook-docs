// Single source for navigation, routing, search and the checks in scripts/.
// Labels are [es, en, pt-BR]. Every page exists in public/content/<locale>/<slug>.md.
export const languages = ["es", "en", "pt-BR"];

export const groups = {
  start: ["Primeros pasos", "Get started", "Primeiros passos"],
  guides: ["Guías", "Guides", "Guias"],
  product: ["Producto", "Product", "Produto"],
  reference: ["Referencia de la API", "API reference", "Referência da API"],
  agents: ["Agentes e integraciones", "Agents and integrations", "Agentes e integrações"],
};

export const pages = [
  { group: "start", slug: "quickstart", label: ["Inicio rápido", "Quickstart", "Início rápido"] },
  { group: "start", slug: "concepts", label: ["Cómo funciona", "How it works", "Como funciona"] },

  { group: "guides", slug: "guides/connect-whatsapp", label: ["Conectar un número", "Connect a number", "Conectar um número"] },
  { group: "guides", slug: "guides/templates", label: ["Plantillas", "Templates", "Modelos"] },
  { group: "guides", slug: "guides/webhooks", label: ["Recibir mensajes", "Receive messages", "Receber mensagens"] },
  { group: "guides", slug: "guides/consent", label: ["Consentimiento", "Consent", "Consentimento"] },
  { group: "guides", slug: "guides/scheduling", label: ["Programar envíos", "Schedule messages", "Agendar envios"] },
  { group: "guides", slug: "guides/mailboxes", label: ["Buzones de correo", "Mailboxes", "Caixas de e-mail"] },
  { group: "guides", slug: "channels", label: ["Otros canales", "Other channels", "Outros canais"] },
  { group: "guides", slug: "telecom", label: ["Telefonía", "Telephony", "Telefonia"] },

  { group: "product", slug: "inbox-mobile", label: ["Inbox y app móvil", "Inbox and mobile app", "Inbox e app móvel"] },
  { group: "product", slug: "live-chat", label: ["Live Chat", "Live Chat", "Live Chat"] },

  { group: "reference", slug: "reference", label: ["Introducción", "Introduction", "Introdução"] },
  { group: "reference", slug: "reference/messages", label: ["Mensajes", "Messages", "Mensagens"], reference: true },
  { group: "reference", slug: "reference/conversations", label: ["Conversaciones", "Conversations", "Conversas"], reference: true },
  { group: "reference", slug: "reference/media", label: ["Medios", "Media", "Mídia"], reference: true },
  { group: "reference", slug: "reference/templates", label: ["Plantillas", "Templates", "Modelos"], reference: true },
  { group: "reference", slug: "reference/flows", label: ["Flows", "Flows", "Flows"], reference: true },
  { group: "reference", slug: "reference/scheduled-messages", label: ["Envíos programados", "Scheduled messages", "Envios agendados"], reference: true },
  { group: "reference", slug: "reference/webhooks", label: ["Webhooks", "Webhooks", "Webhooks"], reference: true },
  { group: "reference", slug: "reference/consent", label: ["Consentimiento", "Consent", "Consentimento"], reference: true },
  { group: "reference", slug: "reference/account", label: ["Cuenta y remitentes", "Account and senders", "Conta e remetentes"], reference: true },
  { group: "reference", slug: "reference/email", label: ["Correo", "Email", "E-mail"], reference: true },
  { group: "reference", slug: "reference/onboarding", label: ["Onboarding", "Onboarding", "Onboarding"], reference: true },
  { group: "reference", slug: "reference/live-chat", label: ["Live Chat", "Live Chat", "Live Chat"], reference: true },
  { group: "reference", slug: "reference/telephony", label: ["Telefonía", "Telephony", "Telefonia"], reference: true },
  { group: "reference", slug: "webhooks", label: ["Eventos de webhook", "Webhook events", "Eventos de webhook"] },
  { group: "reference", slug: "errors", label: ["Errores", "Errors", "Erros"] },
  { group: "reference", slug: "permissions", label: ["Permisos de llaves", "Key permissions", "Permissões de chaves"] },

  { group: "agents", slug: "mcp", label: ["MCP para agentes", "MCP for agents", "MCP para agentes"] },
  { group: "agents", slug: "n8n", label: ["n8n", "n8n", "n8n"] },
  { group: "agents", slug: "agent-skill", label: ["Skill para agentes", "Agent skill", "Skill para agentes"] },
  { group: "agents", slug: "chatwoot", label: ["Chatwoot", "Chatwoot", "Chatwoot"] },
  { group: "agents", slug: "supabase-auth", label: ["Supabase Auth", "Supabase Auth", "Supabase Auth"] },
];

// Old URLs linked from the portal, the MCP, n8n and the API repo keep working.
export const aliases = {
  "getting-started": "quickstart",
  onboarding: "guides/connect-whatsapp",
  "api-reference": "reference",
  "ai-agents": "mcp",
};

export const defaultSlug = "quickstart";

export function resolveSlug(slug) {
  const clean = slug.replace(/^\/+|\/+$/g, "");
  if (pages.some((page) => page.slug === clean)) return clean;
  return aliases[clean] ?? null;
}

export function contentPath(language, slug) {
  return `/content/${language}/${slug}.md`;
}

// Heading ids: "## Title {#id}" keeps `id`; otherwise the slugified title.
export function slugify(value) {
  return value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/<[^>]+>/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function headingParts(raw) {
  const match = raw.match(/^(.*?)\s*\{#([a-z0-9_-]+)\}\s*$/);
  return match ? { title: match[1], id: match[2] } : { title: raw, id: slugify(raw) };
}

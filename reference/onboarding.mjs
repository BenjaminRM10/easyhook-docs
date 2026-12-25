import { SAMPLE, field, t } from "./common.mjs";

const TOKEN = "onb_6Yq2m8Lk1Pz4Rt7v";
const tokenParam = field("token", "string", true, t("Token de la sesión (`onb_…`), el final de la `url`.", "Session token (`onb_…`), the end of the `url`.", "Token da sessão (`onb_…`), o final da `url`."));
const session = { id: "5a9c3e1f-7b2d-4e8a-9f06-1c3d5e7a9b20", status: "pending", url: `https://www.easyhook.dev/connect/onboarding/${TOKEN}`, organization: { name: t("Tienda Ejemplo", "Example Store", "Loja Exemplo"), slug: t("tienda-ejemplo", "example-store", "loja-exemplo"), logo_url: null }, provider: "whatsapp", signup_mode: "coexistence", language: t("es", "en", "pt-BR"), return_url: t("https://app.example.com/ajustes/whatsapp", "https://app.example.com/settings/whatsapp", "https://app.example.com/configuracoes/whatsapp"), metadata: t({ cliente_id: "cus_123" }, { customer_id: "cus_123" }, { cliente_id: "cus_123" }), expires_at: "2027-01-09T19:00:00.000Z", opened_at: null, completed_at: null };
const create = [
  field("provider", "string", false, t("`whatsapp` (por defecto), `messenger`, `instagram`, `telegram`, `gmail`, `outlook`, `imap_smtp`, `mercadolibre` o `tiktok`.", "`whatsapp` (default), `messenger`, `instagram`, `telegram`, `gmail`, `outlook`, `imap_smtp`, `mercadolibre` or `tiktok`.", "`whatsapp` (padrão), `messenger`, `instagram`, `telegram`, `gmail`, `outlook`, `imap_smtp`, `mercadolibre` ou `tiktok`.")),
  field("signup_mode", "string", false, t("En WhatsApp: `cloud_api` (por defecto) o `coexistence` para seguir usando la app de WhatsApp Business. Ver [Conectar un número](/guides/connect-whatsapp).", "On WhatsApp: `cloud_api` (default) or `coexistence` to keep using the WhatsApp Business app. See [Connect a number](/guides/connect-whatsapp).", "No WhatsApp: `cloud_api` (padrão) ou `coexistence` para continuar usando o app WhatsApp Business. Veja [Conectar um número](/guides/connect-whatsapp).")),
  field("return_url", "string", false, t("URL HTTPS a la que vuelve tu cliente al terminar.", "HTTPS URL your customer returns to when done.", "URL HTTPS para onde seu cliente volta ao terminar.")),
  field("language", "string", false, t("`es` (por defecto), `en` o `pt-BR`.", "`es` (default), `en` or `pt-BR`.", "`es` (padrão), `en` ou `pt-BR`.")),
  field("metadata", "object", false, t("Tus datos; vuelven en los webhooks `onboarding.*`.", "Your data; returned in `onboarding.*` webhooks.", "Seus dados; voltam nos webhooks `onboarding.*`.")),
  field("expires_in_seconds", "integer", false, t("De 300 a 3600. Por defecto, 3600.", "300 to 3600. Default 3600.", "De 300 a 3600. Padrão 3600.")),
];
const tokenNote = t(
  "Esta ruta la usa la página de Easyhook que abre tu cliente. Tu integración normalmente solo [crea la sesión](#create-onboarding-session) y redirige a `url`.",
  "Easyhook's hosted page calls this route. Your integration usually just [creates the session](#create-onboarding-session) and redirects to `url`.",
  "A página do Easyhook que seu cliente abre usa esta rota. Sua integração normalmente só [cria a sessão](#create-onboarding-session) e redireciona para `url`.",
);
const tokenErrors = ["onboarding_session_not_found", "onboarding_session_expired", "onboarding_session_not_pending"];

export default {
  title: t("Onboarding", "Onboarding", "Onboarding"),
  intro: t(
    "Si tus clientes conectan su propio WhatsApp u otro canal, no les des acceso al portal: crea una sesión y mándalos a la `url`. Ahí autorizan con Meta, Google o el proveedor que toque, y el canal queda en tu organización. Te enteras por el webhook `onboarding.completed`. La sesión dura hasta una hora y se usa una sola vez.\n\nUna llave limitada a ciertos remitentes no puede crear sesiones.",
    "If your customers connect their own WhatsApp or another channel, do not give them portal access: create a session and send them to its `url`. There they authorize with Meta, Google or the right provider, and the channel lands in your organization. You learn about it from the `onboarding.completed` webhook. A session lasts up to one hour and works once.\n\nA key limited to some senders cannot create sessions.",
    "Se seus clientes conectam o próprio WhatsApp ou outro canal, não dê acesso ao portal: crie uma sessão e envie-os para a `url`. Lá eles autorizam com a Meta, o Google ou o provedor certo, e o canal fica na sua organização. Você fica sabendo pelo webhook `onboarding.completed`. A sessão dura até uma hora e funciona uma vez.\n\nUma chave limitada a alguns remetentes não pode criar sessões.",
  ),
  endpoints: [
    {
      id: "create-onboarding-session", method: "POST", path: "/v1/onboarding/sessions", scope: "onboarding:write",
      title: t("Crear una sesión", "Create a session", "Criar uma sessão"),
      summary: t("Devuelve la `url` de la página donde tu cliente conecta su canal. Si subiste un logo en el portal, la página lo muestra.", "Returns the `url` of the page where your customer connects their channel. If you uploaded a logo in the portal, the page shows it.", "Devolve a `url` da página onde seu cliente conecta o canal. Se você enviou um logo no portal, a página o mostra."),
      notes: [t("Sin `onboarding:write` responde `401 missing_required_scope`. Las llaves antiguas con `messages:write` también pueden crear sesiones.", "Without `onboarding:write` it answers `401 missing_required_scope`. Older keys with `messages:write` can also create sessions.", "Sem `onboarding:write` responde `401 missing_required_scope`. Chaves antigas com `messages:write` também podem criar sessões.")],
      body: create,
      example: { body: { provider: "whatsapp", signup_mode: "coexistence", return_url: t("https://app.example.com/ajustes/whatsapp", "https://app.example.com/settings/whatsapp", "https://app.example.com/configuracoes/whatsapp"), metadata: t({ cliente_id: "cus_123" }, { customer_id: "cus_123" }, { cliente_id: "cus_123" }) } },
      response: { status: 201, body: { url: session.url, session } },
      errors: ["invalid_return_url", "invalid_language", "invalid_onboarding_provider", "invalid_signup_mode", "invalid_expires_in_seconds"],
    },
    {
      id: "send-onboarding-link", method: "POST", path: "/v1/onboarding/sessions/send", scope: "onboarding:write",
      title: t("Crear una sesión y mandarla por WhatsApp", "Create a session and send it on WhatsApp", "Criar uma sessão e mandar pelo WhatsApp"),
      summary: t("Crea la sesión y envía el enlace desde tu número con un texto fijo en el idioma elegido. No acepta `body` propio, para que el mensaje siempre lleve el enlace.", "Creates the session and sends the link from your number with a fixed text in the chosen language. A custom `body` is rejected so the message always carries the link.", "Cria a sessão e envia o link do seu número com um texto fixo no idioma escolhido. Não aceita `body` próprio, para que a mensagem sempre leve o link."),
      body: [
        field("from", "string", true, t("Número de WhatsApp de tu organización que envía el enlace.", "WhatsApp number in your organization that sends the link.", "Número de WhatsApp da sua organização que envia o link.")),
        field("to", "string", true, t("Teléfono de tu cliente.", "Your customer's phone.", "Telefone do seu cliente.")),
        ...create,
      ],
      example: { body: { from: SAMPLE.from, to: SAMPLE.to, provider: "whatsapp", signup_mode: "coexistence", language: t("es", "en", "pt-BR") } },
      response: { status: 201, body: { session, url: session.url, message: { ok: true, wamid: SAMPLE.wamid } } },
      errors: ["custom_onboarding_message_not_supported", "customer_service_window_closed", "phone_not_found"],
    },
    {
      id: "get-onboarding-session", method: "GET", path: "/v1/onboarding/sessions/:token", auth: "none",
      title: t("Abrir una sesión", "Open a session", "Abrir uma sessão"),
      summary: t("Devuelve la sesión y la marca como abierta.", "Returns the session and marks it as opened.", "Devolve a sessão e a marca como aberta."),
      notes: [tokenNote], params: [tokenParam],
      example: { path: `/v1/onboarding/sessions/${TOKEN}` },
      response: { status: 200, body: { session: { ...session, status: "opened", opened_at: "2027-01-09T18:05:00.000Z" } } },
      errors: ["onboarding_session_not_found", "onboarding_session_expired", "onboarding_session_failed"],
    },
    {
      id: "complete-onboarding", method: "POST", path: "/v1/onboarding/sessions/:token/complete", auth: "none",
      title: t("Completar el registro de WhatsApp", "Complete WhatsApp signup", "Concluir o cadastro do WhatsApp"),
      summary: t("Cambia el código de Meta del registro integrado (Embedded Signup) por la conexión del número.", "Exchanges Meta's Embedded Signup code for the number's connection.", "Troca o código da Meta do cadastro integrado (Embedded Signup) pela conexão do número."),
      notes: [tokenNote], params: [tokenParam],
      body: [
        field("code", "string", true, t("Código que devuelve Meta.", "Code returned by Meta.", "Código devolvido pela Meta.")),
        field("redirect_uri", "string", true, t("La misma URI usada al pedir el código.", "The same URI used to request the code.", "A mesma URI usada ao pedir o código.")),
      ],
      example: { path: `/v1/onboarding/sessions/${TOKEN}/complete`, body: { code: "AQBx7…", redirect_uri: "https://www.easyhook.dev/connect/onboarding" } },
      response: { status: 200, body: { ok: true, session: { ...session, status: "completed", completed_at: "2027-01-09T18:09:00.000Z" } } },
      errors: [...tokenErrors, "onboarding_session_already_consumed"],
    },
    {
      id: "connect-onboarding", method: "POST", path: "/v1/onboarding/sessions/:token/connect", auth: "none",
      title: t("Conectar un canal directo", "Connect a direct channel", "Conectar um canal direto"),
      summary: t("Conecta Telegram (`bot_token`), IMAP/SMTP (`email`, `imap`, `smtp`), Messenger o Instagram (`code`, `redirect_uri`, `page_id`).", "Connects Telegram (`bot_token`), IMAP/SMTP (`email`, `imap`, `smtp`), Messenger or Instagram (`code`, `redirect_uri`, `page_id`).", "Conecta Telegram (`bot_token`), IMAP/SMTP (`email`, `imap`, `smtp`), Messenger ou Instagram (`code`, `redirect_uri`, `page_id`)."),
      notes: [tokenNote, t("Si Meta devuelve varias páginas, responde `selection_required: true` con la lista; repite con `page_id` y `selection_token`.", "If Meta returns several pages, it answers `selection_required: true` with the list; retry with `page_id` and `selection_token`.", "Se a Meta devolver várias páginas, responde `selection_required: true` com a lista; repita com `page_id` e `selection_token`.")],
      params: [tokenParam],
      body: [field("bot_token", "string", false, t("Telegram: token de @BotFather.", "Telegram: token from @BotFather.", "Telegram: token do @BotFather."))],
      example: { path: `/v1/onboarding/sessions/${TOKEN}/connect`, body: { bot_token: "7351234567:AAFz…" } },
      response: { status: 200, body: { ok: true, session: { ...session, provider: "telegram", status: "completed" } } },
      errors: [...tokenErrors, "onboarding_session_consumed", "provider_requires_oauth_or_embedded_signup"],
    },
    {
      id: "start-onboarding-oauth", method: "POST", path: "/v1/onboarding/sessions/:token/oauth/start", auth: "none",
      title: t("Empezar la autorización", "Start authorization", "Iniciar a autorização"),
      summary: t("Devuelve la `url` de autorización de Gmail, Outlook, Mercado Libre o TikTok. Mercado Libre pide `site_id` (por ejemplo `MLM`).", "Returns the authorization `url` for Gmail, Outlook, Mercado Libre or TikTok. Mercado Libre needs `site_id` (for example `MLM`).", "Devolve a `url` de autorização do Gmail, Outlook, Mercado Libre ou TikTok. O Mercado Libre pede `site_id` (por exemplo `MLM`)."),
      notes: [tokenNote], params: [tokenParam],
      body: [field("site_id", "string", false, t("Solo Mercado Libre: país (`MLM`, `MLA`, `MLB`…).", "Mercado Libre only: country (`MLM`, `MLA`, `MLB`…).", "Só Mercado Libre: país (`MLM`, `MLA`, `MLB`…)."))],
      example: { path: `/v1/onboarding/sessions/${TOKEN}/oauth/start`, body: {} },
      response: { status: 200, body: { url: "https://accounts.google.com/o/oauth2/v2/auth?client_id=…" } },
      errors: [...tokenErrors, "channel_oauth_not_configured"],
    },
  ],
};

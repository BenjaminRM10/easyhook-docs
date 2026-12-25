import { SAMPLE, field, t } from "./common.mjs";

const HOOK = "15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f";
const hookParam = field("hookId", "string", true, t("`id` de la suscripción.", "Subscription `id`.", "`id` da assinatura."));
const webhook = { id: HOOK, name: t("CRM producción", "Production CRM", "CRM de produção"), url: "https://crm.example.com/webhooks/easyhook", events: ["message.*", "status.*"], providers: ["whatsapp"], scope: { type: "organization", ref: null }, auth: { type: "hmac", header_name: null }, status: "active", created_at: "2027-01-08T18:00:00.000Z", updated_at: "2027-01-08T18:00:00.000Z" };

export default {
  title: t("Webhooks", "Webhooks", "Webhooks"),
  intro: t(
    "Una suscripción manda a tu URL los eventos de los canales que elijas: mensajes que llegan, estados de entrega, plantillas, Flows, consentimiento y más. Cada entrega va firmada. Cómo verificar la firma y responder está en [Recibir mensajes](/guides/webhooks); el formato de cada evento, en [Eventos de webhook](/webhooks).\n\nLa llave decide la organización. Una llave limitada a ciertos remitentes solo ve y administra sus propias suscripciones.",
    "A subscription sends events from the channels you choose to your URL: incoming messages, delivery statuses, templates, Flows, consent and more. Each delivery is signed. How to verify the signature and respond is in [Receive messages](/guides/webhooks); each event's format is in [Webhook events](/webhooks).\n\nThe key decides the organization. A key limited to some senders only sees and manages its own subscriptions.",
    "Uma assinatura envia para a sua URL os eventos dos canais escolhidos: mensagens recebidas, status de entrega, modelos, Flows, consentimento e mais. Cada entrega é assinada. Como verificar a assinatura e responder está em [Receber mensagens](/guides/webhooks); o formato de cada evento, em [Eventos de webhook](/webhooks).\n\nA chave define a organização. Uma chave limitada a alguns remetentes só vê e administra as próprias assinaturas.",
  ),
  endpoints: [
    {
      id: "webhook-options", method: "GET", path: "/v1/webhooks/options", scope: "webhooks:read",
      title: t("Consultar opciones", "Get options", "Consultar opções"),
      summary: t(
        "Devuelve los proveedores, eventos, tipos de alcance y remitentes válidos para crear una suscripción. Usa `scope_identifiers[].value` tal cual en `scope.from`.",
        "Returns the providers, events, scope types and senders you can use to create a subscription. Use `scope_identifiers[].value` as-is in `scope.from`.",
        "Devolve os provedores, eventos, tipos de escopo e remetentes válidos para criar uma assinatura. Use `scope_identifiers[].value` como está em `scope.from`.",
      ),
      query: [
        field("provider", "string", false, t("`whatsapp`, `messenger`, `instagram`, `telegram`, `gmail`, `outlook`, `imap_smtp`, `mercadolibre`, `tiktok`, `sms`, `voice` o `*` (por defecto).", "`whatsapp`, `messenger`, `instagram`, `telegram`, `gmail`, `outlook`, `imap_smtp`, `mercadolibre`, `tiktok`, `sms`, `voice` or `*` (default).", "`whatsapp`, `messenger`, `instagram`, `telegram`, `gmail`, `outlook`, `imap_smtp`, `mercadolibre`, `tiktok`, `sms`, `voice` ou `*` (padrão).")),
        field("scope_type", "string", false, t("`organization` (por defecto), `waba`, `phone` o `channel`.", "`organization` (default), `waba`, `phone` or `channel`.", "`organization` (padrão), `waba`, `phone` ou `channel`.")),
      ],
      example: { query: { provider: "whatsapp", scope_type: "phone" } },
      response: { status: 200, body: { providers: [{ name: "WhatsApp", value: "whatsapp" }], events: [{ name: "Messages", value: "message.*", description: "Inbound messages for every supported content type, including button and interactive responses." }, { name: "Text messages", value: "message.text", description: "Inbound text messages." }], scope_types: [{ name: "Entire organization", value: "organization" }, { name: "WhatsApp Business Account", value: "waba" }, { name: "WhatsApp number", value: "phone" }], scope_identifiers: [{ name: t("Ventas · 15550100002 · Tienda", "Sales · 15550100002 · Store", "Vendas · 15550100002 · Loja"), value: SAMPLE.from }] }, note: t("Recortado: la respuesta trae todos los proveedores y eventos.", "Trimmed: the response lists every provider and event.", "Resumido: a resposta traz todos os provedores e eventos.") },
      errors: ["invalid_provider", "invalid_scope_type"],
    },
    {
      id: "create-webhook", method: "POST", path: "/v1/webhooks", scope: "webhooks:write",
      title: t("Crear una suscripción", "Create a subscription", "Criar uma assinatura"),
      summary: t(
        "Crea la suscripción y devuelve `secret` una sola vez. Guárdalo: con él verificas la firma `X-Easyhook-Signature`. Responde `201`.",
        "Creates the subscription and returns `secret` once. Store it: you verify the `X-Easyhook-Signature` header with it. Answers `201`.",
        "Cria a assinatura e devolve `secret` uma única vez. Guarde: com ele você verifica a assinatura `X-Easyhook-Signature`. Responde `201`.",
      ),
      body: [
        field("name", "string", true, t("Nombre para reconocerla.", "Name to recognize it.", "Nome para reconhecê-la.")),
        field("url", "string", true, t("URL HTTPS pública que recibe los eventos.", "Public HTTPS URL that receives the events.", "URL HTTPS pública que recebe os eventos.")),
        field("providers", "array", true, t("Canales, por ejemplo `[\"whatsapp\"]`. `[\"*\"]` para todos.", "Channels, for example `[\"whatsapp\"]`. `[\"*\"]` for all.", "Canais, por exemplo `[\"whatsapp\"]`. `[\"*\"]` para todos.")),
        field("events", "array", true, t("Filtros de evento, por ejemplo `message.*` y `status.*`. `[\"*\"]` para todos. Ver [filtros](/webhooks#filters).", "Event filters, for example `message.*` and `status.*`. `[\"*\"]` for all. See [filters](/webhooks#filters).", "Filtros de evento, por exemplo `message.*` e `status.*`. `[\"*\"]` para todos. Veja [filtros](/webhooks#filters).")),
        field("scope", "object", false, t("`{ \"type\": \"organization\" }` (por defecto), `{ \"type\": \"waba\", \"from\" }`, `{ \"type\": \"phone\", \"from\" }` o `{ \"type\": \"channel\", \"from\" }`.", "`{ \"type\": \"organization\" }` (default), `{ \"type\": \"waba\", \"from\" }`, `{ \"type\": \"phone\", \"from\" }` or `{ \"type\": \"channel\", \"from\" }`.", "`{ \"type\": \"organization\" }` (padrão), `{ \"type\": \"waba\", \"from\" }`, `{ \"type\": \"phone\", \"from\" }` ou `{ \"type\": \"channel\", \"from\" }`.")),
        field("auth_type", "string", false, t("`hmac` (por defecto), `bearer`, `custom_header` o `none`.", "`hmac` (default), `bearer`, `custom_header` or `none`.", "`hmac` (padrão), `bearer`, `custom_header` ou `none`.")),
        field("auth_header_name", "string", false, t("Solo con `custom_header`: nombre del encabezado. No puede ser `Authorization` ni empezar con `X-Easyhook-`.", "Only with `custom_header`: header name. It cannot be `Authorization` or start with `X-Easyhook-`.", "Só com `custom_header`: nome do cabeçalho. Não pode ser `Authorization` nem começar com `X-Easyhook-`.")),
      ],
      example: { body: { name: t("CRM producción", "Production CRM", "CRM de produção"), url: "https://crm.example.com/webhooks/easyhook", providers: ["whatsapp"], events: ["message.*", "status.*"], auth_type: "hmac", scope: { type: "organization" } } },
      response: { status: 201, body: { webhook, secret: "whsec_3f9c2a71d8e4b6…" } },
      errors: ["invalid_hook_url", "invalid_webhook_scope", "invalid_webhook_events", "webhook_events_required", "webhook_providers_required", "all_events_must_be_selected_alone", "all_providers_must_be_selected_alone", "invalid_auth_header_name"],
    },
    {
      id: "list-webhooks", method: "GET", path: "/v1/webhooks", scope: "webhooks:read",
      title: t("Listar suscripciones", "List subscriptions", "Listar assinaturas"),
      summary: t("Devuelve las suscripciones de la organización que esta llave puede ver. Nunca incluye el secreto.", "Returns the organization's subscriptions this key can see. It never includes the secret.", "Devolve as assinaturas da organização que esta chave pode ver. Nunca inclui o segredo."),
      example: {},
      response: { status: 200, body: { webhooks: [webhook] } },
    },
    {
      id: "get-webhook", method: "GET", path: "/v1/webhooks/:hookId", scope: "webhooks:read",
      title: t("Consultar una suscripción", "Get a subscription", "Consultar uma assinatura"),
      summary: t("Devuelve una suscripción, con `paused_at` y `pause_reason` si está en pausa.", "Returns one subscription, with `paused_at` and `pause_reason` when paused.", "Devolve uma assinatura, com `paused_at` e `pause_reason` se estiver pausada."),
      params: [hookParam],
      example: { path: `/v1/webhooks/${HOOK}` },
      response: { status: 200, body: { webhook } },
      errors: ["webhook_not_found"],
    },
    {
      id: "update-webhook", method: "PATCH", path: "/v1/webhooks/:hookId", scope: "webhooks:write",
      title: t("Cambiar los eventos", "Change the events", "Alterar os eventos"),
      summary: t("Reemplaza la lista de eventos. La URL, el secreto, la autenticación, los canales y el alcance no cambian.", "Replaces the event list. URL, secret, authentication, channels and scope stay the same.", "Substitui a lista de eventos. URL, segredo, autenticação, canais e escopo não mudam."),
      params: [hookParam],
      body: [field("events", "array", true, t("Nueva lista de filtros. No puede ir vacía.", "New filter list. It cannot be empty.", "Nova lista de filtros. Não pode ser vazia."))],
      example: { path: `/v1/webhooks/${HOOK}`, body: { events: ["message.*", "status.*", "consent.updated"] } },
      response: { status: 200, body: { webhook: { ...webhook, events: ["message.*", "status.*", "consent.updated"] } } },
      errors: ["webhook_not_found", "invalid_webhook_events"],
    },
    {
      id: "pause-webhook", method: "POST", path: "/v1/webhooks/:hookId/pause", scope: "webhooks:write",
      title: t("Pausar una suscripción", "Pause a subscription", "Pausar uma assinatura"),
      summary: t(
        "Deja de entregar eventos sin borrar la suscripción. Los eventos de la pausa no se entregan después; para recuperarlos usa [reintentar](#replay-webhook) o [reenviar historial](#start-history-replay).",
        "Stops delivering events without deleting the subscription. Events during the pause are not delivered later; to recover them use [retry](#replay-webhook) or [replay history](#start-history-replay).",
        "Para de entregar eventos sem apagar a assinatura. Os eventos da pausa não são entregues depois; para recuperá-los use [reenviar falhas](#replay-webhook) ou [reenviar histórico](#start-history-replay).",
      ),
      params: [hookParam],
      example: { path: `/v1/webhooks/${HOOK}/pause` },
      response: { status: 200, body: { ok: true, webhook: { ...webhook, status: "paused", paused_at: "2027-01-09T10:00:00.000Z", pause_reason: "manual" } } },
      errors: ["webhook_not_found"],
    },
    {
      id: "resume-webhook", method: "POST", path: "/v1/webhooks/:hookId/resume", scope: "webhooks:write",
      title: t("Reanudar una suscripción", "Resume a subscription", "Retomar uma assinatura"),
      summary: t(
        "Vuelve a entregar eventos. También sirve para una suscripción que Easyhook pausó sola porque tu URL respondió `404` o `410` muchas veces seguidas.",
        "Starts delivering events again. Also works for a subscription Easyhook paused on its own because your URL kept answering `404` or `410`.",
        "Volta a entregar eventos. Também serve para uma assinatura que o Easyhook pausou sozinho porque a sua URL respondeu `404` ou `410` muitas vezes seguidas.",
      ),
      params: [hookParam],
      example: { path: `/v1/webhooks/${HOOK}/resume` },
      response: { status: 200, body: { ok: true, webhook: { ...webhook, resumed_at: "2027-01-09T11:00:00.000Z" } } },
      errors: ["webhook_not_found"],
    },
    {
      id: "delete-webhook", method: "DELETE", path: "/v1/webhooks/:hookId", scope: "webhooks:write",
      title: t("Borrar una suscripción", "Delete a subscription", "Apagar uma assinatura"),
      summary: t("Borra la suscripción. Si solo quieres detenerla un tiempo, [páusala](#pause-webhook).", "Deletes the subscription. To stop it for a while, [pause it](#pause-webhook).", "Apaga a assinatura. Para pará-la por um tempo, [pause](#pause-webhook)."),
      params: [hookParam],
      example: { path: `/v1/webhooks/${HOOK}` },
      response: { status: 200, body: { ok: true } },
      errors: ["webhook_not_found"],
    },
    {
      id: "replay-webhook", method: "POST", path: "/v1/webhooks/:hookId/replay", scope: "webhooks:write",
      title: t("Reintentar entregas fallidas", "Retry failed deliveries", "Reenviar entregas com falha"),
      summary: t(
        "Vuelve a poner en cola hasta 100 entregas fallidas de esta suscripción, empezando por las más antiguas. No crea eventos nuevos: conservan su ID, así que tu servidor puede descartar duplicados.",
        "Requeues up to 100 failed deliveries of this subscription, oldest first. It creates no new events: they keep their ID, so your server can drop duplicates.",
        "Recoloca na fila até 100 entregas com falha desta assinatura, das mais antigas para as mais novas. Não cria eventos novos: mantêm o ID, então seu servidor pode descartar duplicados.",
      ),
      params: [hookParam],
      body: [
        field("limit", "integer", false, t("Máximo de entregas, hasta 100.", "Maximum deliveries, up to 100.", "Máximo de entregas, até 100.")),
        field("sync_id", "string", false, t("Solo las entregas de una sincronización de historial.", "Only deliveries from one history sync.", "Só as entregas de uma sincronização de histórico.")),
      ],
      example: { path: `/v1/webhooks/${HOOK}/replay`, body: { limit: 100 } },
      response: { status: 202, body: { replayed: 2, outbox_ids: ["a4c1e7f0-…", "b9d2f3a1-…"] } },
      errors: ["webhook_not_found"],
    },
    {
      id: "start-history-replay", method: "POST", path: "/v1/webhooks/:hookId/history-replays", scope: "webhooks:write",
      title: t("Reenviar el historial", "Replay history", "Reenviar o histórico"),
      summary: t(
        "Vuelve a mandar a esta suscripción los mensajes (`history`) o contactos (`contacts`) importados de la app de WhatsApp Business de un número. Sirve para cargar un CRM nuevo.",
        "Sends this subscription the messages (`history`) or contacts (`contacts`) imported from a number's WhatsApp Business app again. Useful to load a new CRM.",
        "Reenvia para esta assinatura as mensagens (`history`) ou contatos (`contacts`) importados do app WhatsApp Business de um número. Serve para carregar um CRM novo.",
      ),
      params: [hookParam],
      body: [
        field("phone_id", "string", true, t("ID de Easyhook del número (UUID). `GET /v1/senders` no lo devuelve: tómalo de `scope.ref` de un webhook con alcance `phone` o del portal.", "Easyhook ID of the number (UUID). `GET /v1/senders` does not return it: take it from `scope.ref` of a `phone`-scoped webhook or from the portal.", "ID do número no Easyhook (UUID). `GET /v1/senders` não o devolve: pegue em `scope.ref` de um webhook com escopo `phone` ou no portal.")),
        field("replay_type", "string", false, t("`history` (por defecto) o `contacts`.", "`history` (default) or `contacts`.", "`history` (padrão) ou `contacts`.")),
        field("max_events", "integer", false, t("De 1 a 100,000.", "1 to 100,000.", "De 1 a 100.000.")),
      ],
      example: { path: `/v1/webhooks/${HOOK}/history-replays`, body: { phone_id: "7a1c9e40-2b6d-4f8a-9c3e-5d1b0a7f6e21", replay_type: "history" } },
      response: { status: 202, body: { replay: { id: "c3e8a1f2-5b4d-4c7e-9a0f-1d2b3c4e5f60", status: "queued", replay_type: "history", event_count: 0, batch_count: 0, max_events: null, last_error: null, created_at: "2027-01-09T12:00:00.000Z", updated_at: "2027-01-09T12:00:00.000Z", completed_at: null } } },
      errors: ["webhook_not_found", "phone_not_found", "invalid_replay_type", "invalid_max_events", "sync_replay_scope_mismatch"],
    },
    {
      id: "get-history-replay", method: "GET", path: "/v1/webhooks/:hookId/history-replays/:replayId", scope: "webhooks:read",
      title: t("Consultar un reenvío de historial", "Get a history replay", "Consultar um reenvio de histórico"),
      summary: t("Devuelve el avance: `status`, eventos y lotes enviados y el último error.", "Returns progress: `status`, events and batches sent, and the last error.", "Devolve o andamento: `status`, eventos e lotes enviados e o último erro."),
      params: [hookParam, field("replayId", "string", true, t("`replay.id`.", "`replay.id`.", "`replay.id`."))],
      example: { path: `/v1/webhooks/${HOOK}/history-replays/c3e8a1f2-5b4d-4c7e-9a0f-1d2b3c4e5f60` },
      response: { status: 200, body: { replay: { id: "c3e8a1f2-5b4d-4c7e-9a0f-1d2b3c4e5f60", status: "completed", replay_type: "history", event_count: 1840, batch_count: 19, max_events: null, last_error: null, created_at: "2027-01-09T12:00:00.000Z", updated_at: "2027-01-09T12:04:10.000Z", completed_at: "2027-01-09T12:04:10.000Z" } } },
      errors: ["webhook_not_found", "history_replay_not_found"],
    },
  ],
};

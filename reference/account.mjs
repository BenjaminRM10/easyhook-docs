import { SAMPLE, field, t } from "./common.mjs";

const accountParam = field("accountId", "string", true, t(
  "`account_id` de `GET /v1/senders`. En WhatsApp también sirve el número.",
  "`account_id` from `GET /v1/senders`. On WhatsApp the number works too.",
  "`account_id` de `GET /v1/senders`. No WhatsApp o número também serve.",
));
const health = { status: "connected", action_required: false, checked_at: "2027-01-09T09:00:00.000Z", code: null, message: null };

export default {
  title: t("Cuenta y remitentes", "Account and senders", "Conta e remetentes"),
  intro: t(
    "Un remitente es cada número o canal conectado a tu organización: un número de WhatsApp, una página de Messenger, un buzón de Gmail. Su `account_id` o su número es lo que mandas en `from`.",
    "A sender is each number or channel connected to your organization: a WhatsApp number, a Messenger page, a Gmail mailbox. Its `account_id` or number is what you send in `from`.",
    "Um remetente é cada número ou canal conectado à sua organização: um número de WhatsApp, uma página do Messenger, uma caixa do Gmail. O `account_id` ou o número dele é o que você envia em `from`.",
  ),
  endpoints: [
    {
      id: "get-me", method: "GET", path: "/v1/me", scope: null,
      title: t("Probar la llave", "Check the key", "Testar a chave"),
      summary: t(
        "Devuelve la organización, el ID y los permisos de la llave. Si la llave está limitada a ciertos remitentes, incluye `allowed_numbers` y `allowed_channel_ids`. No se cobra.",
        "Returns the key's organization, ID and permissions. If the key is limited to some senders, it includes `allowed_numbers` and `allowed_channel_ids`. Not billed.",
        "Devolve a organização, o ID e as permissões da chave. Se a chave estiver limitada a alguns remetentes, inclui `allowed_numbers` e `allowed_channel_ids`. Não é cobrado.",
      ),
      example: {},
      response: { status: 200, body: { ok: true, tenant_id: "00000000-0000-4000-8000-000000000001", api_key_id: "a1b2c3d4-0000-4000-8000-00000000000a", scopes: ["messages:read", "messages:write", "webhooks:read", "webhooks:write"] } },
    },
    {
      id: "list-senders", method: "GET", path: "/v1/senders", scope: null,
      title: t("Listar remitentes", "List senders", "Listar remetentes"),
      summary: t(
        "Devuelve los números y canales que esta llave puede usar, con su salud. En WhatsApp, `account_id` es el Phone Number ID de Meta y `address` es el número; los dos sirven como `from`.",
        "Returns the numbers and channels this key can use, with their health. On WhatsApp, `account_id` is Meta's Phone Number ID and `address` is the number; both work as `from`.",
        "Devolve os números e canais que esta chave pode usar, com a saúde de cada um. No WhatsApp, `account_id` é o Phone Number ID da Meta e `address` é o número; os dois servem como `from`.",
      ),
      example: {},
      response: { status: 200, body: { senders: [
        { provider: "whatsapp", account_id: "109876543210987", name: t("Ventas", "Sales", "Vendas"), address: SAMPLE.from, health },
        { provider: "gmail", account_id: SAMPLE.email, name: SAMPLE.email, address: null, health },
      ] } },
    },
    {
      id: "sender-health", method: "GET", path: "/v1/senders/:accountId/health", scope: null,
      title: t("Consultar la salud de un remitente", "Get a sender's health", "Consultar a saúde de um remetente"),
      summary: t(
        "Devuelve el último estado conocido: `connected`, `unreachable`, `reauthorization_required` o `unknown`. Con `reauthorization_required`, `action_required` es `true`: hay que reconectar en el portal. Es informativo: no confirma entregas.",
        "Returns the last known state: `connected`, `unreachable`, `reauthorization_required` or `unknown`. With `reauthorization_required`, `action_required` is `true`: someone must reconnect in the portal. It is advisory: it does not confirm deliveries.",
        "Devolve o último estado conhecido: `connected`, `unreachable`, `reauthorization_required` ou `unknown`. Com `reauthorization_required`, `action_required` é `true`: é preciso reconectar no portal. É informativo: não confirma entregas.",
      ),
      params: [accountParam],
      example: { path: `/v1/senders/${SAMPLE.from}/health` },
      response: { status: 200, body: { provider: "whatsapp", account_id: "109876543210987", name: t("Ventas", "Sales", "Vendas"), address: SAMPLE.from, health } },
      errors: ["sender_not_found"],
    },
    {
      id: "disconnect-sender", method: "DELETE", path: "/v1/senders/:accountId", scope: "onboarding:write",
      title: t("Desconectar un remitente", "Disconnect a sender", "Desconectar um remetente"),
      summary: t(
        "Desconecta el número o canal de tu organización. Los mensajes guardados no se borran. Si ya estaba desconectado responde `already_disconnected: true`.",
        "Disconnects the number or channel from your organization. Stored messages are kept. If it was already disconnected it answers `already_disconnected: true`.",
        "Desconecta o número ou canal da sua organização. As mensagens guardadas não são apagadas. Se já estava desconectado, responde `already_disconnected: true`.",
      ),
      notes: [t(
        "Sin `onboarding:write`, esta ruta responde `401 missing_required_scope`. Las llaves antiguas con `messages:write` siguen funcionando.",
        "Without `onboarding:write`, this route answers `401 missing_required_scope`. Older keys with `messages:write` still work.",
        "Sem `onboarding:write`, esta rota responde `401 missing_required_scope`. Chaves antigas com `messages:write` continuam funcionando.",
      )],
      params: [accountParam],
      example: { path: "/v1/senders/1784140173180435" },
      response: { status: 200, body: { ok: true, provider: "messenger", account_id: "1784140173180435", disconnected: true, secret_removed: true } },
      errors: ["ambiguous_sender", "channel_disconnect_failed"],
    },
    {
      id: "upsert-contact", method: "PUT", path: "/v1/contacts", scope: "messages:write",
      title: t("Guardar el nombre de un contacto", "Save a contact's name", "Salvar o nome de um contato"),
      summary: t(
        "Crea o actualiza el nombre de un contacto de WhatsApp en Easyhook. Si cambia algo, emite `contact.updated`; repetir el mismo valor no hace nada. Meta no permite escribir en la agenda de la app de WhatsApp Business: con `target: \"provider\"` responde `422 provider_contact_write_unsupported`.",
        "Creates or updates a WhatsApp contact's name in Easyhook. A change emits `contact.updated`; repeating the same value does nothing. Meta does not allow writing to the WhatsApp Business app address book: `target: \"provider\"` answers `422 provider_contact_write_unsupported`.",
        "Cria ou atualiza o nome de um contato do WhatsApp no Easyhook. Uma mudança emite `contact.updated`; repetir o mesmo valor não faz nada. A Meta não permite escrever na agenda do app WhatsApp Business: `target: \"provider\"` responde `422 provider_contact_write_unsupported`.",
      ),
      body: [
        field("from", "string", true, t("Número de WhatsApp de tu organización.", "WhatsApp number in your organization.", "Número de WhatsApp da sua organização.")),
        field("contact", "string", true, t("Teléfono o BSUID del contacto.", "Contact phone or BSUID.", "Telefone ou BSUID do contato.")),
        field("target", "string", true, t("`easyhook`.", "`easyhook`.", "`easyhook`.")),
        field("full_name", "string", false, t("Nombre completo, hasta 200 caracteres. Manda este, `preferred_name` o los dos.", "Full name, up to 200 characters. Send this, `preferred_name` or both.", "Nome completo, até 200 caracteres. Envie este, `preferred_name` ou os dois.")),
        field("preferred_name", "string", false, t("Cómo prefiere que le llamen.", "What they prefer to be called.", "Como prefere ser chamado.")),
      ],
      example: { headers: { "Idempotency-Key": t("crm-contacto-15550100003-v2", "crm-contact-15550100003-v2", "crm-contato-15550100003-v2") }, body: { from: SAMPLE.from, contact: SAMPLE.to, target: "easyhook", full_name: "Ana García", preferred_name: "Ana" } },
      response: { status: 200, body: { ok: true, changed: true, target: "easyhook", provider_contact_book_updated: false, account: { id: "109876543210987", phone: SAMPLE.from }, contact: { id: SAMPLE.to, phone: SAMPLE.to, user_id: null, full_name: "Ana García", preferred_name: "Ana", name: "Ana", updated_at: "2027-01-09T18:30:00.000Z" } } },
      errors: ["invalid_target", "contact_name_too_long", "provider_contact_write_unsupported", "phone_not_found"],
    },
  ],
};

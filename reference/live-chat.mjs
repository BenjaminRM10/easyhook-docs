import { field, t } from "./common.mjs";

const ORIGIN = { Origin: t("https://tienda.example.com", "https://store.example.com", "https://loja.example.com") };
const CONV = "ehconv_4k2m9q7x1p3v8w5z";
const msg = { id: "lc_9f3a2b7c1d4e5f60", from: "ehusr_7h3k1m9q2w5x", to: CONV, direction: "in", type: "text", status: "received", body: t("Necesito ayuda con mi pedido", "I need help with my order", "Preciso de ajuda com meu pedido"), media: null, sent_at: "2027-01-09T18:00:00.000Z", edited: false, deleted: false, reply_to: null, forwarded_from: null, reactions: [] };
const sessionNote = t(
  "Manda `Authorization: Bearer` con el `access_token` de la sesión y el mismo `Origin` con el que la creaste. Un origen distinto responde `403 live_chat_origin_not_allowed`.",
  "Send `Authorization: Bearer` with the session `access_token` and the same `Origin` used to create it. A different origin answers `403 live_chat_origin_not_allowed`.",
  "Envie `Authorization: Bearer` com o `access_token` da sessão e o mesmo `Origin` usado para criá-la. Uma origem diferente responde `403 live_chat_origin_not_allowed`.",
);
const sessionErrors = ["invalid_live_chat_session", "live_chat_origin_not_allowed", "live_chat_rate_limit_exceeded"];
const messageBody = [
  field("body", "string", false, t("Texto. Obligatorio si `type` es `text` (por defecto).", "Text. Required when `type` is `text` (default).", "Texto. Obrigatório se `type` for `text` (padrão).")),
  field("client_message_id", "string", true, t("Tu ID único del mensaje (8 a 128 caracteres). Repetirlo no duplica el envío.", "Your unique message ID (8 to 128 characters). Repeating it does not duplicate the send.", "Seu ID único da mensagem (8 a 128 caracteres). Repetir não duplica o envio.")),
  field("type", "string", false, t("`text`, `image`, `video`, `audio`, `document` o `sticker`. Los archivos llevan `file_name`, `file_type` y `file_base64`.", "`text`, `image`, `video`, `audio`, `document` or `sticker`. Files carry `file_name`, `file_type` and `file_base64`.", "`text`, `image`, `video`, `audio`, `document` ou `sticker`. Arquivos levam `file_name`, `file_type` e `file_base64`.")),
  field("reply_to", "string", false, t("ID del mensaje que citas.", "ID of the message you quote.", "ID da mensagem citada.")),
  field("forwarded_from", "string", false, t("ID del mensaje original si lo reenvías.", "Original message ID when forwarding.", "ID da mensagem original ao encaminhar.")),
];
const actionBody = [
  field("action", "string", true, t("`edit`, `delete`, `reaction`, `read` o `typing`.", "`edit`, `delete`, `reaction`, `read` or `typing`.", "`edit`, `delete`, `reaction`, `read` ou `typing`.")),
  field("client_action_id", "string", true, t("Tu ID único de la acción (8 a 128 caracteres).", "Your unique action ID (8 to 128 characters).", "Seu ID único da ação (8 a 128 caracteres).")),
  field("message_id", "string", false, t("Obligatorio en `edit`, `delete` y `reaction`.", "Required for `edit`, `delete` and `reaction`.", "Obrigatório em `edit`, `delete` e `reaction`.")),
  field("body", "string", false, t("Nuevo texto en `edit`, hasta 4,000 caracteres.", "New text for `edit`, up to 4,000 characters.", "Novo texto em `edit`, até 4.000 caracteres.")),
  field("emoji", "string", false, t("En `reaction`; vacío quita la reacción.", "For `reaction`; empty removes it.", "Em `reaction`; vazio remove a reação.")),
  field("active", "boolean", false, t("En `typing`: `true` al empezar, `false` al parar.", "For `typing`: `true` when starting, `false` when stopping.", "Em `typing`: `true` ao começar, `false` ao parar.")),
];
const convParam = field("conversationId", "string", true, t("ID `ehconv_…` de la conversación.", "Conversation `ehconv_…` ID.", "ID `ehconv_…` da conversa."));
const listQuery = [
  field("after", "string", false, t("Fecha ISO 8601; copia `next_after` de la respuesta anterior.", "ISO 8601 date; copy `next_after` from the previous response.", "Data ISO 8601; copie `next_after` da resposta anterior.")),
  field("limit", "integer", false, t("De 1 a 100. Por defecto, 50.", "1 to 100. Default 50.", "De 1 a 100. Padrão 50.")),
];

export default {
  title: t("Live Chat", "Live Chat", "Live Chat"),
  intro: t(
    "Live Chat es el chat de Easyhook para tu sitio o app. El navegador nunca usa tu llave de API: crea una sesión con la llave pública del widget (`eh_chat_pk_…`) y un token de Turnstile, y después usa el `access_token` de esa sesión. La configuración del widget está en [Live Chat](/live-chat).\n\nLas dos primeras rutas son para tu servidor, con llave de API. Las demás las llama el navegador.",
    "Live Chat is Easyhook's chat for your site or app. The browser never uses your API key: it creates a session with the widget's public key (`eh_chat_pk_…`) and a Turnstile token, then uses that session's `access_token`. Widget setup is in [Live Chat](/live-chat).\n\nThe first two routes are for your server, with an API key. The browser calls the rest.",
    "Live Chat é o chat do Easyhook para o seu site ou app. O navegador nunca usa sua chave de API: cria uma sessão com a chave pública do widget (`eh_chat_pk_…`) e um token do Turnstile, e depois usa o `access_token` dessa sessão. A configuração do widget está em [Live Chat](/live-chat).\n\nAs duas primeiras rotas são para o seu servidor, com chave de API. O navegador chama as demais.",
  ),
  endpoints: [
    {
      id: "create-identity-token", method: "POST", path: "/v1/live-chat/identity-tokens", scope: "messages:write",
      title: t("Crear un token de identidad", "Create an identity token", "Criar um token de identidade"),
      summary: t("Desde tu servidor, firma la identidad de un usuario que ya inició sesión en tu app. El token dura 5 minutos; pásalo a [Crear una sesión](#create-session) como `identity_token`.", "From your server, signs the identity of a user already signed in to your app. The token lasts 5 minutes; pass it to [Create a session](#create-session) as `identity_token`.", "No seu servidor, assina a identidade de um usuário já logado no seu app. O token dura 5 minutos; passe para [Criar uma sessão](#create-session) como `identity_token`."),
      body: [
        field("widget_id", "string", true, t("ID del widget en el portal.", "Widget ID from the portal.", "ID do widget no portal.")),
        field("external_user_id", "string", true, t("ID del usuario en tu sistema.", "User ID in your system.", "ID do usuário no seu sistema.")),
        field("display_name", "string", false, t("Nombre que ven los agentes.", "Name agents see.", "Nome que os agentes veem.")),
        field("email", "string", false, t("Correo del usuario.", "User email.", "E-mail do usuário.")),
        field("roles", "array", false, t("Etiquetas tuyas, por ejemplo `[\"comprador\"]`. Easyhook no las interpreta.", "Your labels, for example `[\"buyer\"]`. Easyhook does not interpret them.", "Rótulos seus, por exemplo `[\"comprador\"]`. O Easyhook não os interpreta.")),
        field("metadata", "object", false, t("Datos extra para el Inbox.", "Extra data for the Inbox.", "Dados extras para o Inbox.")),
      ],
      example: { body: { widget_id: "2d7e9f10-3a4b-4c5d-8e6f-7a8b9c0d1e2f", external_user_id: "usr_42", display_name: "Ada", roles: [t("comprador", "buyer", "comprador")] } },
      response: { status: 201, body: { identity_token: "eh_chat_id_eyJhbGciOi…", expires_in: 300 } },
      errors: ["live_chat_widget_not_found"],
    },
    {
      id: "create-app-conversation", method: "POST", path: "/v1/live-chat/app/conversations", scope: "messages:write",
      title: t("Crear una conversación de la app", "Create an app conversation", "Criar uma conversa do app"),
      summary: t("Desde tu servidor, crea una conversación directa o un grupo entre usuarios de tu app.", "From your server, creates a direct conversation or a group between your app's users.", "No seu servidor, cria uma conversa direta ou um grupo entre usuários do seu app."),
      body: [
        field("widget_id", "string", true, t("ID del widget.", "Widget ID.", "ID do widget.")),
        field("from", "string", true, t("`external_user_id` de quien la crea.", "`external_user_id` of the creator.", "`external_user_id` de quem cria.")),
        field("kind", "string", true, t("`direct` o `group`.", "`direct` or `group`.", "`direct` ou `group`.")),
        field("members", "array", true, t("`external_user_id` de los demás miembros.", "`external_user_id` of the other members.", "`external_user_id` dos outros membros.")),
        field("title", "string", false, t("Nombre del grupo.", "Group name.", "Nome do grupo.")),
      ],
      example: { body: { widget_id: "2d7e9f10-3a4b-4c5d-8e6f-7a8b9c0d1e2f", from: "usr_42", kind: "direct", members: ["usr_77"] } },
      response: { status: 201, body: { id: CONV, kind: "direct", title: null, members: ["usr_42", "usr_77"], updated_at: "2027-01-09T18:00:00.000Z" } },
      errors: ["live_chat_widget_not_found"],
    },
    {
      id: "create-session", method: "POST", path: "/v1/live-chat/sessions", auth: "none-session",
      title: t("Crear una sesión", "Create a session", "Criar uma sessão"),
      summary: t(
        "El navegador abre una sesión de visitante. Responde un `access_token` de 15 minutos, un `refresh_token` de un solo uso y el `conversation_id`. Sin `identity_token`, Easyhook crea un visitante anónimo nuevo.",
        "The browser opens a visitor session. It returns a 15-minute `access_token`, a single-use `refresh_token` and the `conversation_id`. Without `identity_token`, Easyhook creates a new anonymous visitor.",
        "O navegador abre uma sessão de visitante. Devolve um `access_token` de 15 minutos, um `refresh_token` de uso único e o `conversation_id`. Sem `identity_token`, o Easyhook cria um visitante anônimo novo.",
      ),
      notes: [t("El `Origin` debe estar en la lista de orígenes del widget.", "The `Origin` must be in the widget's origin list.", "O `Origin` deve estar na lista de origens do widget.")],
      body: [
        field("public_key", "string", true, t("Llave pública del widget (`eh_chat_pk_…`).", "Widget public key (`eh_chat_pk_…`).", "Chave pública do widget (`eh_chat_pk_…`).")),
        field("turnstile_token", "string", true, t("Respuesta de Cloudflare Turnstile.", "Cloudflare Turnstile response.", "Resposta do Cloudflare Turnstile.")),
        field("identity_token", "string", false, t("De [Crear un token de identidad](#create-identity-token), para usuarios con sesión.", "From [Create an identity token](#create-identity-token), for signed-in users.", "De [Criar um token de identidade](#create-identity-token), para usuários logados.")),
        field("display_name", "string", false, t("Nombre del visitante.", "Visitor name.", "Nome do visitante.")),
        field("email", "string", false, t("Correo del visitante.", "Visitor email.", "E-mail do visitante.")),
      ],
      example: { headers: ORIGIN, body: { public_key: "eh_chat_pk_Q2xpZW50ZTQy_vB3kR8mN1pX6sT9wY2zA5cD7", turnstile_token: "TURNSTILE_RESPONSE", display_name: "Ada" } },
      response: { status: 201, body: { access_token: "eh_chat_session_Tz8qW3nR6mK1vB4xP9sL2dF7gH5jC0aE", expires_in: 900, refresh_token: "eh_chat_refresh_Hq3nV8kP2xR7mT4wZ9bC6dF1gJ5sL0aE3uY8iO2", visitor_id: "ehusr_7h3k1m9q2w5x", user_id: "ehusr_7h3k1m9q2w5x", conversation_id: CONV, channel: { name: t("Soporte Tienda", "Store Support", "Suporte da Loja") } } },
      errors: ["invalid_live_chat_bootstrap", "live_chat_origin_not_allowed", "live_chat_rate_limit_exceeded"],
    },
    {
      id: "refresh-session", method: "POST", path: "/v1/live-chat/sessions/refresh", auth: "none-session",
      title: t("Renovar la sesión", "Refresh the session", "Renovar a sessão"),
      summary: t("Cambia el `refresh_token` por un par nuevo antes de que venza el `access_token`. Los dos tokens anteriores dejan de servir.", "Exchanges the `refresh_token` for a new pair before the `access_token` expires. Both previous tokens stop working.", "Troca o `refresh_token` por um par novo antes do `access_token` vencer. Os dois tokens anteriores param de funcionar."),
      body: [field("refresh_token", "string", true, t("El último `refresh_token` recibido.", "The latest `refresh_token` received.", "O último `refresh_token` recebido."))],
      example: { headers: ORIGIN, body: { refresh_token: "eh_chat_refresh_Hq3nV8kP2xR7mT4wZ9bC6dF1gJ5sL0aE3uY8iO2" } },
      response: { status: 200, body: { access_token: "eh_chat_session_Mv5cX2bN8qL4kR7tW1zH6jD9fS3gA0pE", expires_in: 900, refresh_token: "eh_chat_refresh_Pw4mB7nQ1xK8vR3tZ6cH9dJ2fS5gL0aE7uY3iO6" } },
      errors: ["invalid_live_chat_session", "live_chat_rate_limit_exceeded"],
    },
    {
      id: "session-send-message", method: "POST", path: "/v1/live-chat/sessions/current/messages", auth: "session",
      title: t("Enviar un mensaje (visitante)", "Send a message (visitor)", "Enviar uma mensagem (visitante)"),
      summary: t("El visitante escribe en su conversación con tu equipo. Llega al Inbox y a los webhooks del canal Live Chat.", "The visitor writes in their conversation with your team. It reaches the Inbox and the Live Chat channel webhooks.", "O visitante escreve na conversa com a sua equipe. Chega ao Inbox e aos webhooks do canal Live Chat."),
      notes: [sessionNote], body: messageBody,
      example: { headers: ORIGIN, body: { body: t("Necesito ayuda con mi pedido", "I need help with my order", "Preciso de ajuda com meu pedido"), client_message_id: "web_01JABCDEF" } },
      response: { status: 201, body: { id: "lc_9f3a2b7c1d4e5f60", status: "received" } },
      errors: sessionErrors,
    },
    {
      id: "session-list-messages", method: "GET", path: "/v1/live-chat/sessions/current/messages", auth: "session",
      title: t("Leer mensajes (visitante)", "Read messages (visitor)", "Ler mensagens (visitante)"),
      summary: t("Devuelve los mensajes de la conversación del visitante, con ediciones, borrados y reacciones.", "Returns the visitor's conversation messages, with edits, deletions and reactions.", "Devolve as mensagens da conversa do visitante, com edições, exclusões e reações."),
      notes: [sessionNote], query: listQuery,
      example: { headers: ORIGIN, query: { after: "2027-01-09T17:00:00.000Z", limit: "50" } },
      response: { status: 200, body: { messages: [msg], next_after: "2027-01-09T18:00:00.000Z" } },
      errors: [...sessionErrors, "invalid_after", "invalid_limit"],
    },
    {
      id: "session-action", method: "POST", path: "/v1/live-chat/sessions/current/actions", auth: "session",
      title: t("Editar, borrar, reaccionar, leer o escribir (visitante)", "Edit, delete, react, read or type (visitor)", "Editar, apagar, reagir, ler ou digitar (visitante)"),
      summary: t("Aplica una acción en la conversación del visitante. Repetir el mismo `client_action_id` no la duplica.", "Applies an action in the visitor's conversation. Repeating the same `client_action_id` does not duplicate it.", "Aplica uma ação na conversa do visitante. Repetir o mesmo `client_action_id` não duplica."),
      notes: [sessionNote], body: actionBody,
      example: { headers: ORIGIN, body: { action: "reaction", message_id: "lc_9f3a2b7c1d4e5f60", emoji: "❤️", client_action_id: "action_01JABCDEF" } },
      response: { status: 200, body: { ok: true, action: "reaction" } },
      errors: sessionErrors,
    },
    {
      id: "session-state", method: "GET", path: "/v1/live-chat/sessions/current/state", auth: "session",
      title: t("Leer el estado (visitante)", "Read the state (visitor)", "Ler o estado (visitante)"),
      summary: t("Dice si alguien está escribiendo y hasta dónde leyó cada lado.", "Tells whether someone is typing and how far each side has read.", "Diz se alguém está digitando e até onde cada lado leu."),
      notes: [sessionNote],
      example: { headers: ORIGIN },
      response: { status: 200, body: { agent_typing: true, visitor_typing: false, visitor_last_read_at: "2027-01-09T18:00:00.000Z", agent_last_read_at: "2027-01-09T18:00:05.000Z" } },
      errors: sessionErrors,
    },
    {
      id: "session-media", method: "GET", path: "/v1/live-chat/sessions/current/media/:mediaAssetId", auth: "session",
      title: t("Descargar un archivo (visitante)", "Download a file (visitor)", "Baixar um arquivo (visitante)"),
      summary: t("Devuelve un archivo de la conversación del visitante. No da acceso a archivos de otras conversaciones.", "Returns a file from the visitor's conversation. It gives no access to other conversations' files.", "Devolve um arquivo da conversa do visitante. Não dá acesso a arquivos de outras conversas."),
      notes: [sessionNote],
      params: [field("mediaAssetId", "string", true, t("ID del archivo en `media`.", "File ID in `media`.", "ID do arquivo em `media`."))],
      example: { headers: ORIGIN, path: "/v1/live-chat/sessions/current/media/0c2b6f9e-7a41-4d1e-9b35-8f2a6d4c1e90", output: "archivo" },
      response: { status: 200, note: t("El cuerpo es el archivo.", "The body is the file.", "O corpo é o arquivo.") },
      errors: [...sessionErrors, "media_asset_not_found"],
    },
    {
      id: "session-list-conversations", method: "GET", path: "/v1/live-chat/sessions/current/conversations", auth: "session",
      title: t("Listar conversaciones (usuario de la app)", "List conversations (app user)", "Listar conversas (usuário do app)"),
      summary: t("Devuelve las conversaciones directas y grupos del usuario de la sesión.", "Returns the session user's direct conversations and groups.", "Devolve as conversas diretas e grupos do usuário da sessão."),
      notes: [sessionNote],
      example: { headers: ORIGIN },
      response: { status: 200, body: { conversations: [{ id: CONV, kind: "direct", title: null, members: ["usr_42", "usr_77"], updated_at: "2027-01-09T18:00:00.000Z" }] } },
      errors: sessionErrors,
    },
    {
      id: "session-conversation-messages", method: "GET", path: "/v1/live-chat/sessions/current/conversations/:conversationId/messages", auth: "session",
      title: t("Leer mensajes de una conversación (usuario de la app)", "Read a conversation's messages (app user)", "Ler mensagens de uma conversa (usuário do app)"),
      summary: t("Devuelve los mensajes de una conversación de la que el usuario es miembro.", "Returns the messages of a conversation the user belongs to.", "Devolve as mensagens de uma conversa da qual o usuário é membro."),
      notes: [sessionNote], params: [convParam], query: listQuery,
      example: { headers: ORIGIN, path: `/v1/live-chat/sessions/current/conversations/${CONV}/messages`, query: { limit: "50" } },
      response: { status: 200, body: { messages: [{ ...msg, from: "usr_77" }], next_after: "2027-01-09T18:00:00.000Z" } },
      errors: [...sessionErrors, "live_chat_app_forbidden"],
    },
    {
      id: "session-conversation-send", method: "POST", path: "/v1/live-chat/sessions/current/conversations/:conversationId/messages", auth: "session",
      title: t("Enviar a una conversación (usuario de la app)", "Send to a conversation (app user)", "Enviar para uma conversa (usuário do app)"),
      summary: t("Envía un mensaje como el usuario de la sesión. El remitente siempre sale de la sesión; no se puede suplantar.", "Sends a message as the session user. The sender always comes from the session; it cannot be forged.", "Envia uma mensagem como o usuário da sessão. O remetente sempre vem da sessão; não dá para falsificar."),
      notes: [sessionNote], params: [convParam], body: messageBody,
      example: { headers: ORIGIN, path: `/v1/live-chat/sessions/current/conversations/${CONV}/messages`, body: { body: t("¿Lo vemos mañana?", "Shall we look at it tomorrow?", "Podemos ver isso amanhã?"), client_message_id: "web_01JABCDEG" } },
      response: { status: 201, body: { id: "lc_1a2b3c4d5e6f7a80", status: "received" } },
      errors: [...sessionErrors, "live_chat_app_forbidden"],
    },
    {
      id: "session-conversation-action", method: "POST", path: "/v1/live-chat/sessions/current/conversations/:conversationId/actions", auth: "session",
      title: t("Acciones en una conversación (usuario de la app)", "Actions in a conversation (app user)", "Ações em uma conversa (usuário do app)"),
      summary: t("Las mismas acciones del visitante, en una conversación de la app.", "The same actions as the visitor's, in an app conversation.", "As mesmas ações do visitante, em uma conversa do app."),
      notes: [sessionNote], params: [convParam], body: actionBody,
      example: { headers: ORIGIN, path: `/v1/live-chat/sessions/current/conversations/${CONV}/actions`, body: { action: "read", client_action_id: "action_01JABCDEH" } },
      response: { status: 200, body: { ok: true, action: "read" } },
      errors: [...sessionErrors, "live_chat_app_forbidden"],
    },
    {
      id: "session-conversation-state", method: "GET", path: "/v1/live-chat/sessions/current/conversations/:conversationId/state", auth: "session",
      title: t("Estado de una conversación (usuario de la app)", "Conversation state (app user)", "Estado de uma conversa (usuário do app)"),
      summary: t("Dice qué miembros están escribiendo.", "Tells which members are typing.", "Diz quais membros estão digitando."),
      notes: [sessionNote], params: [convParam],
      example: { headers: ORIGIN, path: `/v1/live-chat/sessions/current/conversations/${CONV}/state` },
      response: { status: 200, body: { typing: ["usr_77"] } },
      errors: [...sessionErrors, "live_chat_app_forbidden"],
    },
  ],
};

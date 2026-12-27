# Permisos de llaves {#permissions}

Cada llave tiene permisos por área y puede limitarse a ciertos remitentes. Se configuran en el portal, en **API**, al crear o editar la llave; editarla no cambia el secreto. Dale a cada integración solo lo que usa: una llave para leer conversaciones no necesita `messages:write`.

## Permisos {#scopes}

| Permiso | Permite |
| --- | --- |
| `messages:read` | Leer conversaciones, envíos programados y consentimiento. |
| `messages:write` | Enviar mensajes, plantillas, Flows y correo. Programar y cancelar envíos. Registrar consentimiento y contactos. |
| `templates:read` | Listar plantillas. |
| `templates:write` | Crear, sincronizar, revisar y borrar plantillas. |
| `media:read` | Listar y descargar archivos, incluidos los que mandan tus clientes. |
| `media:write` | Subir y borrar archivos de la biblioteca. |
| `flows:read` | Listar Flows y sus respuestas; leer la configuración de consentimiento. |
| `flows:write` | Crear, publicar y borrar Flows; activar y configurar el consentimiento. |
| `webhooks:read` | Listar suscripciones y sus opciones. |
| `webhooks:write` | Crear, cambiar, pausar, borrar y reenviar suscripciones. |
| `onboarding:write` | Crear sesiones de onboarding y desconectar remitentes. |
| `telephony:read` | Consultar números, llamadas y configuración de llamadas. |
| `telephony:write` | Comprar números, llamar, enviar SMS y configurar llamadas. |

Las llaves creadas antes de que existiera un permiso conservan su acceso anterior hasta que alguien las edite. Por ejemplo, una llave antigua con `messages:write` puede leer conversaciones de WhatsApp. Al editarla, marca todos los permisos que necesita.

## Limitar una llave a ciertos remitentes {#senders}

Al crear o editar la llave en **API**, en **Remitentes** pulsa **Elegir** y marca números de WhatsApp o canales. Una llave limitada:

- Solo envía, lee y recibe webhooks de esos remitentes. Cualquier otro responde `403 sender_not_allowed` antes de cobrar.
- No puede crear sesiones de onboarding.
- Puede usar plantillas y Flows compartidos de la cuenta de WhatsApp Business, pero para cambiarlos necesita todos los números activos de esa cuenta.

`GET /v1/me` muestra la restricción en `allowed_numbers` y `allowed_channel_ids`. Si las dos listas están vacías o no aparecen, la llave puede usar todos los remitentes, incluidos los que conectes después.

## Si falta un permiso {#missing}

La mayoría de las rutas responden `403 missing_required_scope` con `required_scopes`. Las de Telefonía responden `401 invalid_api_key_or_scope`, y onboarding y desconectar remitentes responden `401 missing_required_scope`.

## Permiso por ruta {#by-route}

| Permiso | Ruta | Operación |
| --- | --- | --- |
| `messages:write` | `POST /v1/messages/text` | [Enviar un texto](/reference/messages#send-text) |
| `messages:write` | `POST /v1/messages/media` | [Enviar un archivo](/reference/messages#send-media) |
| `messages:write` | `POST /v1/messages/template` | [Enviar una plantilla](/reference/messages#send-template) |
| `messages:write` | `POST /v1/messages/interactive` | [Enviar botones](/reference/messages#send-interactive) |
| `messages:write` | `POST /v1/messages/quick-replies` | [Enviar respuestas rápidas](/reference/messages#send-quick-replies) |
| `messages:write` | `POST /v1/messages/flow` | [Enviar un Flow](/reference/messages#send-flow) |
| `messages:write` | `POST /v1/messages/reply` | [Responder citando un mensaje](/reference/messages#reply) |
| `messages:write` | `POST /v1/messages/reaction` | [Reaccionar a un mensaje](/reference/messages#react) |
| `messages:write` | `POST /v1/messages/read` | [Marcar como leído](/reference/messages#mark-read) |
| `messages:write` | `POST /v1/messages/typing` | [Mostrar «escribiendo…»](/reference/messages#typing) |
| `messages:write` | `POST /v1/messages/humanized-text` | [Enviar un texto con pausa humana](/reference/messages#humanized-text) |
| `messages:write` | `POST /v1/messages/channel/media/upload` | [Subir y enviar un archivo (Messenger, Instagram)](/reference/messages#send-channel-file) |
| `messages:write` | `POST /v1/messages/channel/media` | [Enviar un archivo por enlace (Messenger, Instagram)](/reference/messages#send-channel-media) |
| `messages:write` | `POST /v1/messages/channel/text` | [Enviar texto por canal](/reference/messages#send-channel-text) |
| `messages:write` | `POST /v1/messages/send` | [Enviar (ruta antigua)](/reference/messages#send-legacy) |
| `telephony:write` o `messages:write` | `POST /v1/messages/sms` | [Enviar un SMS](/reference/messages#send-sms) |
| `messages:read` | `GET /v1/conversations` | [Listar conversaciones](/reference/conversations#list-conversations) |
| `messages:read` | `GET /v1/conversations/{contact}/messages` | [Leer los mensajes con un contacto](/reference/conversations#list-messages) |
| `messages:read` | `GET /v1/conversations/{contact}/messages/wait` | [Esperar el siguiente mensaje](/reference/conversations#wait-for-message) |
| `media:write` | `POST /v1/media` | [Subir un archivo a la biblioteca](/reference/media#upload-media) |
| `media:read` | `GET /v1/media` | [Listar la biblioteca](/reference/media#list-media) |
| `media:read` | `GET /v1/media/{mediaAssetId}/download` | [Descargar un archivo](/reference/media#download-media) |
| `media:write` | `DELETE /v1/media/{mediaAssetId}` | [Borrar un archivo](/reference/media#delete-media) |
| `templates:read` | `GET /v1/templates` | [Listar plantillas](/reference/templates#list-templates) |
| `templates:write` | `POST /v1/templates/sync` | [Sincronizar con Meta](/reference/templates#sync-templates) |
| `templates:write` | `POST /v1/templates/classify` | [Revisar la categoría](/reference/templates#classify-template) |
| `templates:write` | `POST /v1/templates` | [Crear una plantilla](/reference/templates#create-template) |
| `templates:write` | `POST /v1/templates/media` | [Subir el medio de un encabezado](/reference/templates#upload-template-media) |
| `templates:write` | `POST /v1/templates/delete` | [Borrar una plantilla](/reference/templates#delete-template) |
| `flows:read` | `GET /v1/flows` | [Listar Flows](/reference/flows#list-flows) |
| `flows:write` | `POST /v1/flows/sync` | [Sincronizar con Meta](/reference/flows#sync-flows) |
| `flows:write` | `POST /v1/flows` | [Crear un Flow](/reference/flows#create-flow) |
| `flows:write` | `POST /v1/flows/{flowId}/publish` | [Publicar un Flow](/reference/flows#publish-flow) |
| `flows:write` | `DELETE /v1/flows/{flowId}` | [Borrar un Flow](/reference/flows#delete-flow) |
| `flows:read` | `GET /v1/flows/{flowId}/submissions` | [Listar respuestas](/reference/flows#list-flow-submissions) |
| `messages:read` | `GET /v1/scheduled-messages/{scheduledMessageId}` | [Consultar un envío programado](/reference/scheduled-messages#get-scheduled-message) |
| `messages:write` | `DELETE /v1/scheduled-messages/{scheduledMessageId}` | [Cancelar un envío programado](/reference/scheduled-messages#cancel-scheduled-message) |
| `webhooks:read` | `GET /v1/webhooks/options` | [Consultar opciones](/reference/webhooks#webhook-options) |
| `webhooks:write` | `POST /v1/webhooks` | [Crear una suscripción](/reference/webhooks#create-webhook) |
| `webhooks:read` | `GET /v1/webhooks` | [Listar suscripciones](/reference/webhooks#list-webhooks) |
| `webhooks:read` | `GET /v1/webhooks/{hookId}` | [Consultar una suscripción](/reference/webhooks#get-webhook) |
| `webhooks:write` | `PATCH /v1/webhooks/{hookId}` | [Cambiar los eventos](/reference/webhooks#update-webhook) |
| `webhooks:write` | `POST /v1/webhooks/{hookId}/pause` | [Pausar una suscripción](/reference/webhooks#pause-webhook) |
| `webhooks:write` | `POST /v1/webhooks/{hookId}/resume` | [Reanudar una suscripción](/reference/webhooks#resume-webhook) |
| `webhooks:write` | `DELETE /v1/webhooks/{hookId}` | [Borrar una suscripción](/reference/webhooks#delete-webhook) |
| `webhooks:write` | `POST /v1/webhooks/{hookId}/replay` | [Reintentar entregas fallidas](/reference/webhooks#replay-webhook) |
| `webhooks:write` | `POST /v1/webhooks/{hookId}/history-replays` | [Reenviar el historial](/reference/webhooks#start-history-replay) |
| `webhooks:read` | `GET /v1/webhooks/{hookId}/history-replays/{replayId}` | [Consultar un reenvío de historial](/reference/webhooks#get-history-replay) |
| `messages:write` o `telephony:write` | `POST /v1/consent` | [Registrar consentimiento](/reference/consent#record-consent) |
| `messages:write` | `POST /v1/consent` | [Pedir consentimiento por WhatsApp](/reference/consent#send-consent-flow) |
| `messages:read` | `GET /v1/consent/status` | [Consultar el consentimiento de un contacto](/reference/consent#get-consent-status) |
| `flows:write` | `POST /v1/consent/enable` | [Activar los Flows de consentimiento](/reference/consent#enable-consent) |
| `flows:read` | `GET /v1/consent/config` | [Consultar la configuración](/reference/consent#get-consent-config) |
| `flows:write` | `PATCH /v1/consent/config` | [Cambiar la configuración](/reference/consent#update-consent-config) |
| cualquier llave válida | `GET /v1/me` | [Probar la llave](/reference/account#get-me) |
| cualquier llave válida | `GET /v1/senders` | [Listar remitentes](/reference/account#list-senders) |
| cualquier llave válida | `GET /v1/senders/{accountId}/health` | [Consultar la salud de un remitente](/reference/account#sender-health) |
| `onboarding:write` | `DELETE /v1/senders/{accountId}` | [Desconectar un remitente](/reference/account#disconnect-sender) |
| `messages:write` | `PUT /v1/contacts` | [Guardar el nombre de un contacto](/reference/account#upsert-contact) |
| `messages:write` | `POST /v1/messages/email` | [Enviar o responder un correo](/reference/email#send-email) |
| `messages:write` | `POST /v1/messages/email/forward` | [Reenviar un correo](/reference/email#forward-email) |
| `messages:write` | `POST /v1/email/actions` | [Marcar o archivar un correo](/reference/email#email-action) |
| `messages:write` | `POST /v1/email/drafts` | [Crear un borrador](/reference/email#create-draft) |
| `messages:write` | `PUT /v1/email/drafts/{draftId}` | [Reemplazar un borrador](/reference/email#update-draft) |
| `messages:write` | `POST /v1/email/drafts/{draftId}/send` | [Enviar un borrador](/reference/email#send-draft) |
| `onboarding:write` | `POST /v1/onboarding/sessions` | [Crear una sesión](/reference/onboarding#create-onboarding-session) |
| `onboarding:write` | `POST /v1/onboarding/sessions/send` | [Crear una sesión y mandarla por WhatsApp](/reference/onboarding#send-onboarding-link) |
| token de la sesión en la URL | `GET /v1/onboarding/sessions/{token}` | [Abrir una sesión](/reference/onboarding#get-onboarding-session) |
| token de la sesión en la URL | `POST /v1/onboarding/sessions/{token}/complete` | [Completar el registro de WhatsApp](/reference/onboarding#complete-onboarding) |
| token de la sesión en la URL | `POST /v1/onboarding/sessions/{token}/connect` | [Conectar un canal directo](/reference/onboarding#connect-onboarding) |
| token de la sesión en la URL | `POST /v1/onboarding/sessions/{token}/oauth/start` | [Empezar la autorización](/reference/onboarding#start-onboarding-oauth) |
| `messages:write` | `POST /v1/live-chat/identity-tokens` | [Crear un token de identidad](/reference/live-chat#create-identity-token) |
| `messages:write` | `POST /v1/live-chat/app/conversations` | [Crear una conversación de la app](/reference/live-chat#create-app-conversation) |
| llave pública del widget y `Origin` | `POST /v1/live-chat/sessions` | [Crear una sesión](/reference/live-chat#create-session) |
| llave pública del widget y `Origin` | `POST /v1/live-chat/sessions/refresh` | [Renovar la sesión](/reference/live-chat#refresh-session) |
| sesión del visitante | `POST /v1/live-chat/sessions/current/messages` | [Enviar un mensaje (visitante)](/reference/live-chat#session-send-message) |
| sesión del visitante | `GET /v1/live-chat/sessions/current/messages` | [Leer mensajes (visitante)](/reference/live-chat#session-list-messages) |
| sesión del visitante | `POST /v1/live-chat/sessions/current/actions` | [Editar, borrar, reaccionar, leer o escribir (visitante)](/reference/live-chat#session-action) |
| sesión del visitante | `GET /v1/live-chat/sessions/current/state` | [Leer el estado (visitante)](/reference/live-chat#session-state) |
| sesión del visitante | `GET /v1/live-chat/sessions/current/media/{mediaAssetId}` | [Descargar un archivo (visitante)](/reference/live-chat#session-media) |
| sesión del visitante | `GET /v1/live-chat/sessions/current/conversations` | [Listar conversaciones (usuario de la app)](/reference/live-chat#session-list-conversations) |
| sesión del visitante | `GET /v1/live-chat/sessions/current/conversations/{conversationId}/messages` | [Leer mensajes de una conversación (usuario de la app)](/reference/live-chat#session-conversation-messages) |
| sesión del visitante | `POST /v1/live-chat/sessions/current/conversations/{conversationId}/messages` | [Enviar a una conversación (usuario de la app)](/reference/live-chat#session-conversation-send) |
| sesión del visitante | `POST /v1/live-chat/sessions/current/conversations/{conversationId}/actions` | [Acciones en una conversación (usuario de la app)](/reference/live-chat#session-conversation-action) |
| sesión del visitante | `GET /v1/live-chat/sessions/current/conversations/{conversationId}/state` | [Estado de una conversación (usuario de la app)](/reference/live-chat#session-conversation-state) |
| `telephony:read` | `GET /v1/telecom/capabilities` | [Consultar capacidades](/reference/telephony#telecom-capabilities) |
| `telephony:read` | `GET /v1/telecom/numbers` | [Listar tus números](/reference/telephony#list-numbers) |
| `telephony:read` | `GET /v1/telecom/numbers/available` | [Buscar números disponibles](/reference/telephony#search-numbers) |
| `telephony:write` | `POST /v1/telecom/numbers/orders` | [Comprar un número](/reference/telephony#order-number) |
| `telephony:read` | `GET /v1/call-routing` | [Consultar el reparto de llamadas](/reference/telephony#get-call-routing) |
| `telephony:write` | `PATCH /v1/call-routing` | [Cambiar el reparto de llamadas](/reference/telephony#update-call-routing) |
| `telephony:read` | `GET /v1/whatsapp/calling/settings` | [Consultar las llamadas de WhatsApp](/reference/telephony#get-whatsapp-calling-settings) |
| `telephony:write` | `PATCH /v1/whatsapp/calling/settings` | [Activar o apagar las llamadas de WhatsApp](/reference/telephony#update-whatsapp-calling-settings) |
| `telephony:read` | `GET /v1/whatsapp/calling/permissions` | [Consultar el permiso para llamar](/reference/telephony#get-whatsapp-calling-permission) |
| `telephony:write` | `POST /v1/whatsapp/calling/permissions` | [Pedir permiso para llamar](/reference/telephony#request-whatsapp-calling-permission) |
| `telephony:write` | `POST /v1/call-endpoints` | [Registrar un punto de atención](/reference/telephony#register-call-endpoint) |
| `telephony:write` | `POST /v1/call-endpoints/{endpointId}/token` | [Renovar el token WebRTC](/reference/telephony#issue-call-endpoint-token) |
| `telephony:write` | `POST /v1/calls` | [Iniciar una llamada](/reference/telephony#start-call) |
| `telephony:read` | `GET /v1/calls/{callId}` | [Consultar una llamada](/reference/telephony#get-call) |
| `telephony:read` | `GET /v1/calls/{callId}/signaling` | [Leer la señalización de WhatsApp](/reference/telephony#get-call-signaling) |
| `telephony:write` | `POST /v1/calls/{callId}/actions/claim` | [Tomar una llamada](/reference/telephony#claim-call) |
| `telephony:write` | `POST /v1/calls/{callId}/actions/pre-accept` | [Preaceptar una llamada de WhatsApp](/reference/telephony#pre-accept-call) |
| `telephony:write` | `POST /v1/calls/{callId}/actions/accept` | [Aceptar una llamada de WhatsApp](/reference/telephony#accept-call) |
| `telephony:write` | `POST /v1/calls/{callId}/actions/decline` | [Rechazar una llamada](/reference/telephony#decline-call) |
| `telephony:write` | `POST /v1/calls/{callId}/actions/hangup` | [Colgar una llamada](/reference/telephony#hangup-call) |

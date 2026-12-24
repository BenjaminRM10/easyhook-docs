# Rutas públicas y dónde están documentadas

Generado con `node scripts/inventory.mjs --write` desde `src/app.ts` de la API.
No lo edites a mano.

- es: 104 de 104
- en: 104 de 104
- pt-BR: 104 de 104

| Ruta | Autenticación | es | en | pt-BR |
| --- | --- | --- | --- | --- |
| `POST /v1/live-chat/identity-tokens` | llave | ai-agents, live-chat, permissions | ai-agents, live-chat, permissions | ai-agents, live-chat, permissions |
| `POST /v1/live-chat/app/conversations` | llave | permissions | permissions | permissions |
| `POST /v1/live-chat/sessions` | sesión | permissions | permissions | permissions |
| `POST /v1/live-chat/sessions/current/messages` | sesión | permissions | permissions | permissions |
| `POST /v1/live-chat/sessions/current/actions` | sesión | permissions | permissions | permissions |
| `GET /v1/live-chat/sessions/current/media/:mediaAssetId` | sesión | permissions | permissions | permissions |
| `POST /v1/live-chat/sessions/refresh` | sesión | permissions | permissions | permissions |
| `GET /v1/live-chat/sessions/current/messages` | sesión | permissions | permissions | permissions |
| `GET /v1/live-chat/sessions/current/state` | sesión | permissions | permissions | permissions |
| `GET /v1/live-chat/sessions/current/conversations` | sesión | permissions | permissions | permissions |
| `GET /v1/live-chat/sessions/current/conversations/:conversationId/messages` | sesión | permissions | permissions | permissions |
| `POST /v1/live-chat/sessions/current/conversations/:conversationId/messages` | sesión | permissions | permissions | permissions |
| `POST /v1/live-chat/sessions/current/conversations/:conversationId/actions` | sesión | permissions | permissions | permissions |
| `GET /v1/live-chat/sessions/current/conversations/:conversationId/state` | sesión | permissions | permissions | permissions |
| `GET /v1/me` | llave | ai-agents, n8n, permissions, reference | ai-agents, n8n, permissions, reference | ai-agents, n8n, permissions, reference |
| `GET /v1/senders` | llave | ai-agents, channels, concepts, errors, mailboxes, permissions, quickstart, account, consent, conversations, email, flows, messages, onboarding, templates, webhooks | ai-agents, concepts, errors, connect-whatsapp, mailboxes, permissions, quickstart, account, consent, conversations, email, flows, messages, onboarding, templates, webhooks | ai-agents, concepts, errors, connect-whatsapp, mailboxes, permissions, quickstart, account, consent, conversations, email, flows, messages, onboarding, templates, webhooks |
| `GET /v1/senders/:accountId/health` | llave | errors, connect-whatsapp, permissions, email, webhooks | errors, permissions, email, webhooks | errors, permissions, email, webhooks |
| `GET /v1/conversations` | llave | ai-agents, permissions | ai-agents, permissions | ai-agents, permissions |
| `GET /v1/conversations/:contact/messages` | llave | mailboxes, permissions | mailboxes, permissions | mailboxes, permissions |
| `GET /v1/conversations/:contact/messages/wait` | llave | ai-agents, permissions | ai-agents, permissions | ai-agents, permissions |
| `POST /v1/onboarding/sessions` | llave | ai-agents, permissions | ai-agents, permissions | ai-agents, permissions |
| `POST /v1/onboarding/sessions/send` | llave | connect-whatsapp, permissions | permissions | permissions |
| `GET /v1/onboarding/sessions/:token` | sesión | permissions | permissions | permissions |
| `POST /v1/onboarding/sessions/:token/complete` | sesión | permissions | permissions | permissions |
| `POST /v1/onboarding/sessions/:token/connect` | sesión | permissions | permissions | permissions |
| `POST /v1/onboarding/sessions/:token/oauth/start` | sesión | permissions | permissions | permissions |
| `DELETE /v1/senders/:accountId` | llave | ai-agents, connect-whatsapp, permissions | ai-agents, permissions | ai-agents, permissions |
| `POST /v1/messages/email` | llave | permissions, webhooks | channels, permissions, webhooks | channels, permissions, webhooks |
| `POST /v1/messages/email/forward` | llave | mailboxes, permissions | mailboxes, permissions | mailboxes, permissions |
| `POST /v1/email/actions` | llave | mailboxes, permissions | mailboxes, permissions | mailboxes, permissions |
| `POST /v1/email/drafts` | llave | mailboxes, permissions | mailboxes, permissions | mailboxes, permissions |
| `PUT /v1/email/drafts/:draftId` | llave | permissions | permissions | permissions |
| `POST /v1/email/drafts/:draftId/send` | llave | mailboxes, permissions | mailboxes, permissions | mailboxes, permissions |
| `GET /v1/webhooks` | llave | permissions, webhooks | permissions, webhooks | permissions, webhooks |
| `GET /v1/webhooks/options` | llave | errors, permissions, webhooks | errors, permissions, webhooks | errors, permissions, webhooks |
| `GET /v1/webhooks/:hookId` | llave | permissions, webhooks | permissions, webhooks | permissions, webhooks |
| `POST /v1/webhooks` | llave | permissions, webhooks | permissions, webhooks | permissions, webhooks |
| `PATCH /v1/webhooks/:hookId` | llave | ai-agents, permissions, webhooks | ai-agents, permissions, webhooks | ai-agents, permissions, webhooks |
| `DELETE /v1/webhooks/:hookId` | llave | permissions, webhooks | permissions, webhooks | permissions, webhooks |
| `POST /v1/webhooks/:hookId/pause` | llave | webhooks, permissions | webhooks, permissions | webhooks, permissions |
| `POST /v1/webhooks/:hookId/resume` | llave | webhooks, permissions | webhooks, permissions | webhooks, permissions |
| `POST /v1/webhooks/:hookId/replay` | llave | webhooks, permissions | webhooks, permissions | webhooks, permissions |
| `POST /v1/webhooks/:hookId/history-replays` | llave | permissions, webhooks | permissions, webhooks | permissions, webhooks |
| `GET /v1/webhooks/:hookId/history-replays/:replayId` | llave | permissions, webhooks | permissions, webhooks | permissions, webhooks |
| `POST /v1/consent` | llave | ai-agents, errors, permissions, messages, telephony, telecom | ai-agents, errors, permissions, messages, telephony, telecom | ai-agents, errors, permissions, messages, telephony, telecom |
| `PUT /v1/contacts` | llave | permissions, webhooks | permissions, webhooks | permissions, webhooks |
| `GET /v1/consent/status` | llave | permissions, webhooks | permissions, webhooks | permissions, webhooks |
| `GET /v1/consent/config` | llave | permissions | permissions | permissions |
| `PATCH /v1/consent/config` | llave | ai-agents, permissions | ai-agents, permissions | ai-agents, permissions |
| `POST /v1/consent/enable` | llave | ai-agents, errors, permissions, consent, messages | ai-agents, errors, permissions, consent, messages | ai-agents, errors, permissions, consent, messages |
| `GET /v1/telecom/capabilities` | llave | permissions | permissions | permissions |
| `GET /v1/call-routing` | llave | permissions | permissions | permissions |
| `PATCH /v1/call-routing` | llave | permissions | permissions | permissions |
| `GET /v1/whatsapp/calling/settings` | llave | permissions | permissions | permissions |
| `PATCH /v1/whatsapp/calling/settings` | llave | permissions | permissions | permissions |
| `POST /v1/whatsapp/calling/permissions` | llave | permissions | permissions | permissions |
| `GET /v1/whatsapp/calling/permissions` | llave | permissions | permissions | permissions |
| `POST /v1/call-endpoints` | llave | permissions | permissions | permissions |
| `POST /v1/call-endpoints/:endpointId/token` | llave | permissions | permissions | permissions |
| `GET /v1/telecom/numbers` | llave | permissions | permissions | permissions |
| `GET /v1/telecom/numbers/available` | llave | permissions, telecom | permissions, telecom | permissions, telecom |
| `POST /v1/telecom/numbers/orders` | llave | permissions, telecom | permissions, telecom | permissions, telecom |
| `POST /v1/messages/sms` | llave | permissions | permissions | permissions |
| `POST /v1/calls` | llave | ai-agents, permissions, telecom | ai-agents, permissions, telecom | ai-agents, permissions, telecom |
| `GET /v1/calls/:callId` | llave | permissions | permissions | permissions |
| `GET /v1/calls/:callId/signaling` | llave | permissions | permissions | permissions |
| `POST /v1/calls/:callId/actions/claim` | llave | permissions, webhooks | permissions, webhooks | permissions, webhooks |
| `POST /v1/calls/:callId/actions/pre-accept` | llave | permissions | permissions | permissions |
| `POST /v1/calls/:callId/actions/accept` | llave | permissions | permissions | permissions |
| `POST /v1/calls/:callId/actions/decline` | llave | permissions | permissions | permissions |
| `POST /v1/calls/:callId/actions/hangup` | llave | permissions | permissions | permissions |
| `POST /v1/messages/send` | llave | permissions | permissions | permissions |
| `POST /v1/messages/text` | llave | ai-agents, permissions | ai-agents, permissions | ai-agents, permissions |
| `POST /v1/messages/quick-replies` | llave | ai-agents, permissions | ai-agents, permissions | ai-agents, permissions |
| `POST /v1/messages/interactive` | llave | ai-agents, permissions | ai-agents, permissions | ai-agents, permissions |
| `POST /v1/messages/read` | llave | ai-agents, permissions | ai-agents, permissions | ai-agents, permissions |
| `POST /v1/messages/typing` | llave | permissions | permissions | permissions |
| `POST /v1/messages/reaction` | llave | permissions | permissions | permissions |
| `POST /v1/messages/reply` | llave | permissions | permissions | permissions |
| `POST /v1/messages/humanized-text` | llave | ai-agents, permissions | ai-agents, permissions | ai-agents, permissions |
| `POST /v1/messages/channel/text` | llave | permissions | permissions | permissions |
| `GET /v1/media/:mediaAssetId/download` | llave | permissions | permissions | permissions |
| `GET /v1/media` | llave | ai-agents, permissions | ai-agents, permissions | ai-agents, permissions |
| `POST /v1/media` | llave | ai-agents, permissions | ai-agents, permissions | ai-agents, permissions |
| `DELETE /v1/media/:mediaAssetId` | llave | permissions | permissions | permissions |
| `POST /v1/messages/channel/media` | llave | permissions | permissions | permissions |
| `POST /v1/messages/channel/media/upload` | llave | permissions | permissions | permissions |
| `POST /v1/messages/media` | llave | ai-agents, permissions | ai-agents, channels, permissions | ai-agents, channels, permissions |
| `POST /v1/messages/template` | llave | ai-agents, permissions | ai-agents, permissions | ai-agents, permissions |
| `GET /v1/templates` | llave | ai-agents, permissions | ai-agents, permissions | ai-agents, permissions |
| `POST /v1/templates/sync` | llave | ai-agents, errors, permissions, messages, templates | ai-agents, errors, permissions, messages, templates | ai-agents, errors, permissions, messages, templates |
| `POST /v1/templates/classify` | llave | permissions | permissions | permissions |
| `POST /v1/templates` | llave | permissions | permissions | permissions |
| `POST /v1/templates/media` | llave | ai-agents, permissions | ai-agents, permissions | ai-agents, permissions |
| `POST /v1/templates/delete` | llave | permissions | permissions | permissions |
| `GET /v1/flows` | llave | permissions, messages | permissions, messages | permissions, messages |
| `POST /v1/flows/sync` | llave | permissions | permissions | permissions |
| `POST /v1/flows` | llave | permissions | permissions | permissions |
| `POST /v1/flows/:flowId/publish` | llave | permissions | permissions | permissions |
| `DELETE /v1/flows/:flowId` | llave | permissions | permissions | permissions |
| `GET /v1/flows/:flowId/submissions` | llave | permissions | permissions | permissions |
| `POST /v1/messages/flow` | llave | ai-agents, permissions | ai-agents, permissions | ai-agents, permissions |
| `GET /v1/scheduled-messages/:scheduledMessageId` | llave | ai-agents, permissions, webhooks | ai-agents, permissions, webhooks | ai-agents, permissions, webhooks |
| `DELETE /v1/scheduled-messages/:scheduledMessageId` | llave | ai-agents, permissions | ai-agents, permissions | ai-agents, permissions |

## Rutas citadas que no existen en la API

| Ruta | es | en | pt-BR |
| --- | --- | --- | --- |
| — | — | — | — |

## Rutas que no son de clientes y aparecen en la doc

| Ruta | Tipo | es | en | pt-BR |
| --- | --- | --- | --- | --- |
| `GET /v1/meta/messaging/webhook` | provider | sí | sí | sí |
| `GET /v1/meta/whatsapp/webhook` | provider | sí | sí | sí |
| `POST /v1/meta/messaging/webhook` | provider | sí | sí | sí |
| `POST /v1/meta/whatsapp/webhook` | provider | sí | sí | sí |

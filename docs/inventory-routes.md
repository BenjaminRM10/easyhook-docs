# Rutas públicas y dónde están documentadas

Generado con `node scripts/inventory.mjs --write` desde `src/app.ts` de la API.
No lo edites a mano.

- es: 104 de 104
- en: 104 de 104
- pt-BR: 104 de 104

| Ruta | Autenticación | es | en | pt-BR |
| --- | --- | --- | --- | --- |
| `POST /v1/live-chat/identity-tokens` | llave | ai-agents, live-chat, permissions | ai-agents, live-chat, permissions | ai-agents, live-chat, permissions |
| `POST /v1/live-chat/app/conversations` | llave | api-reference, permissions | api-reference, permissions | api-reference, permissions |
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
| `GET /v1/me` | llave | ai-agents, api-reference, n8n, permissions | ai-agents, api-reference, n8n, permissions | ai-agents, api-reference, n8n, permissions |
| `GET /v1/senders` | llave | ai-agents, api-reference, connect-whatsapp, permissions, account, consent, conversations, email, flows, messages, onboarding, templates, webhooks | ai-agents, api-reference, connect-whatsapp, permissions, account, consent, conversations, email, flows, messages, onboarding, templates, webhooks | ai-agents, api-reference, connect-whatsapp, permissions, account, consent, conversations, email, flows, messages, onboarding, templates, webhooks |
| `GET /v1/senders/:accountId/health` | llave | api-reference, permissions, email, webhooks | api-reference, permissions, email, webhooks | api-reference, permissions, email, webhooks |
| `GET /v1/conversations` | llave | ai-agents, api-reference, permissions | ai-agents, api-reference, permissions | ai-agents, api-reference, permissions |
| `GET /v1/conversations/:contact/messages` | llave | api-reference, permissions | api-reference, permissions | api-reference, permissions |
| `GET /v1/conversations/:contact/messages/wait` | llave | ai-agents, api-reference, permissions | ai-agents, api-reference, permissions | ai-agents, api-reference, permissions |
| `POST /v1/onboarding/sessions` | llave | ai-agents, api-reference, permissions | ai-agents, api-reference, permissions | ai-agents, api-reference, permissions |
| `POST /v1/onboarding/sessions/send` | llave | api-reference, permissions | api-reference, permissions | api-reference, permissions |
| `GET /v1/onboarding/sessions/:token` | sesión | api-reference, permissions | api-reference, permissions | api-reference, permissions |
| `POST /v1/onboarding/sessions/:token/complete` | sesión | api-reference, permissions | api-reference, permissions | api-reference, permissions |
| `POST /v1/onboarding/sessions/:token/connect` | sesión | api-reference, permissions | api-reference, permissions | api-reference, permissions |
| `POST /v1/onboarding/sessions/:token/oauth/start` | sesión | api-reference, permissions | api-reference, permissions | api-reference, permissions |
| `DELETE /v1/senders/:accountId` | llave | ai-agents, api-reference, permissions | ai-agents, api-reference, permissions | ai-agents, api-reference, permissions |
| `POST /v1/messages/email` | llave | api-reference, channels, n8n, permissions, webhooks | api-reference, channels, n8n, permissions, webhooks | api-reference, channels, n8n, permissions, webhooks |
| `POST /v1/messages/email/forward` | llave | api-reference, permissions | api-reference, permissions | api-reference, permissions |
| `POST /v1/email/actions` | llave | api-reference, permissions | api-reference, permissions | api-reference, permissions |
| `POST /v1/email/drafts` | llave | api-reference, permissions | api-reference, permissions | api-reference, permissions |
| `PUT /v1/email/drafts/:draftId` | llave | api-reference, permissions | api-reference, permissions | api-reference, permissions |
| `POST /v1/email/drafts/:draftId/send` | llave | api-reference, permissions | api-reference, permissions | api-reference, permissions |
| `GET /v1/webhooks` | llave | api-reference, permissions, webhooks | api-reference, permissions, webhooks | api-reference, permissions, webhooks |
| `GET /v1/webhooks/options` | llave | api-reference, n8n, permissions, webhooks | api-reference, n8n, permissions, webhooks | api-reference, n8n, permissions, webhooks |
| `GET /v1/webhooks/:hookId` | llave | api-reference, permissions, webhooks | api-reference, permissions, webhooks | api-reference, permissions, webhooks |
| `POST /v1/webhooks` | llave | api-reference, permissions, webhooks | api-reference, permissions, webhooks | api-reference, permissions, webhooks |
| `PATCH /v1/webhooks/:hookId` | llave | ai-agents, api-reference, permissions, webhooks | ai-agents, api-reference, permissions, webhooks | ai-agents, api-reference, permissions, webhooks |
| `DELETE /v1/webhooks/:hookId` | llave | api-reference, permissions, webhooks | api-reference, permissions, webhooks | api-reference, permissions, webhooks |
| `POST /v1/webhooks/:hookId/pause` | llave | permissions | permissions | permissions |
| `POST /v1/webhooks/:hookId/resume` | llave | permissions | permissions | permissions |
| `POST /v1/webhooks/:hookId/replay` | llave | api-reference, permissions, webhooks | api-reference, permissions, webhooks | api-reference, permissions, webhooks |
| `POST /v1/webhooks/:hookId/history-replays` | llave | api-reference, permissions, webhooks | api-reference, permissions, webhooks | api-reference, permissions, webhooks |
| `GET /v1/webhooks/:hookId/history-replays/:replayId` | llave | api-reference, permissions, webhooks | api-reference, permissions, webhooks | api-reference, permissions, webhooks |
| `POST /v1/consent` | llave | ai-agents, api-reference, permissions, messages, telephony, telecom | ai-agents, api-reference, permissions, messages, telephony, telecom | ai-agents, api-reference, permissions, messages, telephony, telecom |
| `PUT /v1/contacts` | llave | api-reference, permissions, webhooks | api-reference, permissions, webhooks | api-reference, permissions, webhooks |
| `GET /v1/consent/status` | llave | api-reference, permissions, webhooks | api-reference, permissions, webhooks | api-reference, permissions, webhooks |
| `GET /v1/consent/config` | llave | api-reference, permissions | api-reference, permissions | api-reference, permissions |
| `PATCH /v1/consent/config` | llave | ai-agents, api-reference, permissions | ai-agents, api-reference, permissions | ai-agents, api-reference, permissions |
| `POST /v1/consent/enable` | llave | ai-agents, api-reference, permissions, consent, messages | ai-agents, api-reference, permissions, consent, messages | ai-agents, api-reference, permissions, consent, messages |
| `GET /v1/telecom/capabilities` | llave | api-reference, permissions, telecom | api-reference, permissions, telecom | api-reference, permissions, telecom |
| `GET /v1/call-routing` | llave | api-reference, permissions, telecom | api-reference, permissions, telecom | api-reference, permissions, telecom |
| `PATCH /v1/call-routing` | llave | api-reference, permissions, telecom | api-reference, permissions, telecom | api-reference, permissions, telecom |
| `GET /v1/whatsapp/calling/settings` | llave | permissions | permissions | permissions |
| `PATCH /v1/whatsapp/calling/settings` | llave | permissions | permissions | permissions |
| `POST /v1/whatsapp/calling/permissions` | llave | api-reference, permissions, telecom | api-reference, permissions, telecom | api-reference, permissions, telecom |
| `GET /v1/whatsapp/calling/permissions` | llave | permissions, telecom | permissions, telecom | permissions, telecom |
| `POST /v1/call-endpoints` | llave | api-reference, permissions, telecom | api-reference, permissions, telecom | api-reference, permissions, telecom |
| `POST /v1/call-endpoints/:endpointId/token` | llave | api-reference, permissions, telecom | api-reference, permissions, telecom | api-reference, permissions, telecom |
| `GET /v1/telecom/numbers` | llave | api-reference, permissions, telecom | api-reference, permissions, telecom | api-reference, permissions, telecom |
| `GET /v1/telecom/numbers/available` | llave | api-reference, permissions, telecom | api-reference, permissions, telecom | api-reference, permissions, telecom |
| `POST /v1/telecom/numbers/orders` | llave | api-reference, permissions, telecom | api-reference, permissions, telecom | api-reference, permissions, telecom |
| `POST /v1/messages/sms` | llave | api-reference, permissions, telecom | api-reference, permissions, telecom | api-reference, permissions, telecom |
| `POST /v1/calls` | llave | ai-agents, api-reference, permissions, telecom | ai-agents, api-reference, permissions, telecom | ai-agents, api-reference, permissions, telecom |
| `GET /v1/calls/:callId` | llave | api-reference, permissions, telecom | api-reference, permissions, telecom | api-reference, permissions, telecom |
| `GET /v1/calls/:callId/signaling` | llave | api-reference, permissions, telecom | api-reference, permissions, telecom | api-reference, permissions, telecom |
| `POST /v1/calls/:callId/actions/claim` | llave | api-reference, permissions, telecom, webhooks | api-reference, permissions, telecom, webhooks | api-reference, permissions, telecom, webhooks |
| `POST /v1/calls/:callId/actions/pre-accept` | llave | api-reference, permissions, telecom | api-reference, permissions, telecom | api-reference, permissions, telecom |
| `POST /v1/calls/:callId/actions/accept` | llave | api-reference, permissions, telecom | api-reference, permissions, telecom | api-reference, permissions, telecom |
| `POST /v1/calls/:callId/actions/decline` | llave | api-reference, permissions, telecom | api-reference, permissions, telecom | api-reference, permissions, telecom |
| `POST /v1/calls/:callId/actions/hangup` | llave | api-reference, permissions, telecom | api-reference, permissions, telecom | api-reference, permissions, telecom |
| `POST /v1/messages/send` | llave | api-reference, permissions | api-reference, permissions | api-reference, permissions |
| `POST /v1/messages/text` | llave | ai-agents, api-reference, permissions, telecom | ai-agents, api-reference, permissions, telecom | ai-agents, api-reference, permissions, telecom |
| `POST /v1/messages/quick-replies` | llave | ai-agents, api-reference, permissions | ai-agents, api-reference, permissions | ai-agents, api-reference, permissions |
| `POST /v1/messages/interactive` | llave | ai-agents, api-reference, permissions | ai-agents, api-reference, permissions | ai-agents, api-reference, permissions |
| `POST /v1/messages/read` | llave | ai-agents, api-reference, permissions | ai-agents, api-reference, permissions | ai-agents, api-reference, permissions |
| `POST /v1/messages/typing` | llave | api-reference, permissions | api-reference, permissions | api-reference, permissions |
| `POST /v1/messages/reaction` | llave | api-reference, permissions | api-reference, permissions | api-reference, permissions |
| `POST /v1/messages/reply` | llave | api-reference, permissions | api-reference, permissions | api-reference, permissions |
| `POST /v1/messages/humanized-text` | llave | ai-agents, api-reference, permissions | ai-agents, api-reference, permissions | ai-agents, api-reference, permissions |
| `POST /v1/messages/channel/text` | llave | api-reference, permissions | api-reference, permissions | api-reference, permissions |
| `GET /v1/media/:mediaAssetId/download` | llave | api-reference, permissions | api-reference, permissions | api-reference, permissions |
| `GET /v1/media` | llave | ai-agents, api-reference, permissions | ai-agents, api-reference, permissions | ai-agents, api-reference, permissions |
| `POST /v1/media` | llave | ai-agents, api-reference, permissions | ai-agents, api-reference, permissions | ai-agents, api-reference, permissions |
| `DELETE /v1/media/:mediaAssetId` | llave | api-reference, permissions | api-reference, permissions | api-reference, permissions |
| `POST /v1/messages/channel/media` | llave | api-reference, permissions | api-reference, permissions | api-reference, permissions |
| `POST /v1/messages/channel/media/upload` | llave | api-reference, permissions | api-reference, permissions | api-reference, permissions |
| `POST /v1/messages/media` | llave | ai-agents, api-reference, channels, permissions | ai-agents, api-reference, channels, permissions | ai-agents, api-reference, channels, permissions |
| `POST /v1/messages/template` | llave | ai-agents, api-reference, permissions | ai-agents, api-reference, permissions | ai-agents, api-reference, permissions |
| `GET /v1/templates` | llave | ai-agents, api-reference, permissions | ai-agents, api-reference, permissions | ai-agents, api-reference, permissions |
| `POST /v1/templates/sync` | llave | ai-agents, api-reference, permissions, messages, templates | ai-agents, api-reference, permissions, messages, templates | ai-agents, api-reference, permissions, messages, templates |
| `POST /v1/templates/classify` | llave | api-reference, permissions | api-reference, permissions | api-reference, permissions |
| `POST /v1/templates` | llave | api-reference, permissions | api-reference, permissions | api-reference, permissions |
| `POST /v1/templates/media` | llave | ai-agents, api-reference, permissions | ai-agents, api-reference, permissions | ai-agents, api-reference, permissions |
| `POST /v1/templates/delete` | llave | api-reference, permissions | api-reference, permissions | api-reference, permissions |
| `GET /v1/flows` | llave | api-reference, permissions, messages | api-reference, permissions, messages | api-reference, permissions, messages |
| `POST /v1/flows/sync` | llave | api-reference, permissions | api-reference, permissions | api-reference, permissions |
| `POST /v1/flows` | llave | api-reference, permissions | api-reference, permissions | api-reference, permissions |
| `POST /v1/flows/:flowId/publish` | llave | api-reference, permissions | api-reference, permissions | api-reference, permissions |
| `DELETE /v1/flows/:flowId` | llave | api-reference, permissions | api-reference, permissions | api-reference, permissions |
| `GET /v1/flows/:flowId/submissions` | llave | api-reference, permissions | api-reference, permissions | api-reference, permissions |
| `POST /v1/messages/flow` | llave | ai-agents, api-reference, permissions | ai-agents, api-reference, permissions | ai-agents, api-reference, permissions |
| `GET /v1/scheduled-messages/:scheduledMessageId` | llave | ai-agents, api-reference, permissions, webhooks | ai-agents, api-reference, permissions, webhooks | ai-agents, api-reference, permissions, webhooks |
| `DELETE /v1/scheduled-messages/:scheduledMessageId` | llave | ai-agents, api-reference, permissions | ai-agents, api-reference, permissions | ai-agents, api-reference, permissions |

## Rutas citadas que no existen en la API

| Ruta | es | en | pt-BR |
| --- | --- | --- | --- |
| — | — | — | — |

## Rutas que no son de clientes y aparecen en la doc

| Ruta | Tipo | es | en | pt-BR |
| --- | --- | --- | --- | --- |
| `DELETE /admin/telecom/numbers/:numberId/voice-ai` | internal | sí | sí | sí |
| `DELETE /v1/hooks/:hookId` | portal | sí | sí | sí |
| `DELETE /v1/integrations/chatwoot/:integrationId` | portal | sí | sí | sí |
| `GET /admin/integrations/elevenlabs` | internal | sí | sí | sí |
| `GET /admin/integrations/elevenlabs/agents` | internal | sí | sí | sí |
| `GET /admin/telecom/voice-ai` | internal | sí | sí | sí |
| `GET /v1/api-keys` | portal | sí | sí | sí |
| `GET /v1/hooks` | portal | sí | sí | sí |
| `GET /v1/hooks/:hookId/history-replays/:replayId` | portal | sí | sí | sí |
| `GET /v1/integrations/chatwoot` | portal | sí | sí | sí |
| `GET /v1/integrations/chatwoot/:integrationId/imports` | portal | sí | sí | sí |
| `GET /v1/meta/messaging/webhook` | provider | sí | sí | sí |
| `GET /v1/meta/whatsapp/phones/coexistence-sync/status` | portal | sí | sí | sí |
| `GET /v1/meta/whatsapp/webhook` | provider | sí | sí | sí |
| `PATCH /v1/api-keys/:keyId` | portal | sí | sí | sí |
| `POST /admin/integrations/elevenlabs` | internal | sí | sí | sí |
| `POST /internal/telecom/messages/reconcile` | internal | sí | sí | sí |
| `POST /internal/telecom/pricing/benchmarks/sync` | internal | sí | sí | sí |
| `POST /internal/telecom/pricing/fx/sync` | internal | sí | sí | sí |
| `POST /internal/telecom/renewals/process` | internal | sí | sí | sí |
| `POST /v1/api-keys` | portal | sí | sí | sí |
| `POST /v1/api-keys/:keyId/revoke` | portal | sí | sí | sí |
| `POST /v1/billing/stripe/webhook` | provider | sí | sí | sí |
| `POST /v1/channels/gmail/watch/renew-all` | portal | sí | sí | sí |
| `POST /v1/channels/messenger/connect` | portal | sí | sí | sí |
| `POST /v1/hooks` | portal | sí | sí | sí |
| `POST /v1/hooks/:hookId/history-replays` | portal | sí | sí | sí |
| `POST /v1/hooks/:hookId/pause` | portal | sí | sí | sí |
| `POST /v1/integrations/chatwoot` | portal | sí | sí | sí |
| `POST /v1/integrations/chatwoot/:integrationId/imports` | portal | sí | sí | sí |
| `POST /v1/meta/messaging/webhook` | provider | sí | sí | sí |
| `POST /v1/meta/whatsapp/connections/adopt` | portal | sí | sí | sí |
| `POST /v1/meta/whatsapp/flows/data` | provider | sí | sí | sí |
| `POST /v1/meta/whatsapp/phones/coexistence-sync` | portal | sí | sí | sí |
| `POST /v1/meta/whatsapp/phones/coexistence-sync/resume` | portal | sí | sí | sí |
| `POST /v1/meta/whatsapp/phones/register` | portal | sí | sí | sí |
| `POST /v1/meta/whatsapp/phones/sync` | portal | sí | sí | sí |
| `POST /v1/meta/whatsapp/signup/complete` | portal | sí | sí | sí |
| `POST /v1/meta/whatsapp/webhook` | provider | sí | sí | sí |
| `POST /v1/wallet/topups/stripe/checkout` | portal | sí | sí | sí |
| `PUT /admin/telecom/numbers/:numberId/voice-ai` | internal | sí | sí | sí |

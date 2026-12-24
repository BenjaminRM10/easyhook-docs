# Rutas públicas y dónde están documentadas

Generado con `node scripts/inventory.mjs --write` desde `src/app.ts` de la API.
No lo edites a mano.

- es: 88 de 104
- en: 88 de 104
- pt-BR: 88 de 104

| Ruta | Autenticación | es | en | pt-BR |
| --- | --- | --- | --- | --- |
| `POST /v1/live-chat/identity-tokens` | llave | ai-agents, live-chat | live-chat, ai-agents | ai-agents, live-chat |
| `POST /v1/live-chat/app/conversations` | llave | api-reference | api-reference | api-reference |
| `POST /v1/live-chat/sessions` | sesión | — | — | — |
| `POST /v1/live-chat/sessions/current/messages` | sesión | — | — | — |
| `POST /v1/live-chat/sessions/current/actions` | sesión | — | — | — |
| `GET /v1/live-chat/sessions/current/media/:mediaAssetId` | sesión | — | — | — |
| `POST /v1/live-chat/sessions/refresh` | sesión | — | — | — |
| `GET /v1/live-chat/sessions/current/messages` | sesión | — | — | — |
| `GET /v1/live-chat/sessions/current/state` | sesión | — | — | — |
| `GET /v1/live-chat/sessions/current/conversations` | sesión | — | — | — |
| `GET /v1/live-chat/sessions/current/conversations/:conversationId/messages` | sesión | — | — | — |
| `POST /v1/live-chat/sessions/current/conversations/:conversationId/messages` | sesión | — | — | — |
| `POST /v1/live-chat/sessions/current/conversations/:conversationId/actions` | sesión | — | — | — |
| `GET /v1/live-chat/sessions/current/conversations/:conversationId/state` | sesión | — | — | — |
| `GET /v1/me` | llave | ai-agents, api-reference, n8n | ai-agents, api-reference, n8n | ai-agents, api-reference, n8n |
| `GET /v1/senders` | llave | ai-agents, api-reference, webhooks, onboarding | onboarding, ai-agents, api-reference, webhooks | ai-agents, api-reference, onboarding, webhooks |
| `GET /v1/senders/:accountId/health` | llave | api-reference, webhooks | api-reference, webhooks | api-reference, webhooks |
| `GET /v1/conversations` | llave | ai-agents, api-reference | ai-agents, api-reference | ai-agents, api-reference |
| `GET /v1/conversations/:contact/messages` | llave | api-reference | api-reference | api-reference |
| `GET /v1/conversations/:contact/messages/wait` | llave | ai-agents, api-reference | ai-agents, api-reference | ai-agents, api-reference |
| `POST /v1/onboarding/sessions` | llave | ai-agents, api-reference | ai-agents, api-reference | ai-agents, api-reference |
| `POST /v1/onboarding/sessions/send` | llave | api-reference | api-reference | api-reference |
| `GET /v1/onboarding/sessions/:token` | sesión | api-reference | api-reference | api-reference |
| `POST /v1/onboarding/sessions/:token/complete` | sesión | api-reference | api-reference | api-reference |
| `POST /v1/onboarding/sessions/:token/connect` | sesión | api-reference | api-reference | api-reference |
| `POST /v1/onboarding/sessions/:token/oauth/start` | sesión | api-reference | api-reference | api-reference |
| `DELETE /v1/senders/:accountId` | llave | ai-agents, api-reference | ai-agents, api-reference | ai-agents, api-reference |
| `POST /v1/messages/email` | llave | api-reference, n8n, webhooks, channels | channels, api-reference, n8n, webhooks | api-reference, channels, n8n, webhooks |
| `POST /v1/messages/email/forward` | llave | api-reference | api-reference | api-reference |
| `POST /v1/email/actions` | llave | api-reference | api-reference | api-reference |
| `POST /v1/email/drafts` | llave | api-reference | api-reference | api-reference |
| `PUT /v1/email/drafts/:draftId` | llave | api-reference | api-reference | api-reference |
| `POST /v1/email/drafts/:draftId/send` | llave | api-reference | api-reference | api-reference |
| `GET /v1/webhooks` | llave | api-reference, webhooks | api-reference, webhooks | api-reference, webhooks |
| `GET /v1/webhooks/options` | llave | api-reference, n8n, webhooks | api-reference, n8n, webhooks | api-reference, n8n, webhooks |
| `GET /v1/webhooks/:hookId` | llave | api-reference, webhooks | api-reference, webhooks | api-reference, webhooks |
| `POST /v1/webhooks` | llave | api-reference, webhooks | api-reference, webhooks | api-reference, webhooks |
| `PATCH /v1/webhooks/:hookId` | llave | ai-agents, api-reference, webhooks | ai-agents, api-reference, webhooks | ai-agents, api-reference, webhooks |
| `DELETE /v1/webhooks/:hookId` | llave | api-reference, webhooks | api-reference, webhooks | api-reference, webhooks |
| `POST /v1/webhooks/:hookId/pause` | llave | — | — | — |
| `POST /v1/webhooks/:hookId/resume` | llave | — | — | — |
| `POST /v1/webhooks/:hookId/replay` | llave | api-reference, webhooks | api-reference, webhooks | api-reference, webhooks |
| `POST /v1/webhooks/:hookId/history-replays` | llave | api-reference, webhooks | api-reference, webhooks | api-reference, webhooks |
| `GET /v1/webhooks/:hookId/history-replays/:replayId` | llave | api-reference, webhooks | api-reference, webhooks | api-reference, webhooks |
| `POST /v1/consent` | llave | ai-agents, api-reference, telecom | ai-agents, api-reference, telecom | ai-agents, api-reference, telecom |
| `PUT /v1/contacts` | llave | api-reference, webhooks | api-reference, webhooks | api-reference, webhooks |
| `GET /v1/consent/status` | llave | api-reference, webhooks | api-reference, webhooks | api-reference, webhooks |
| `GET /v1/consent/config` | llave | api-reference | api-reference | api-reference |
| `PATCH /v1/consent/config` | llave | ai-agents, api-reference | ai-agents, api-reference | ai-agents, api-reference |
| `POST /v1/consent/enable` | llave | ai-agents, api-reference | ai-agents, api-reference | ai-agents, api-reference |
| `GET /v1/telecom/capabilities` | llave | api-reference, telecom | api-reference, telecom | api-reference, telecom |
| `GET /v1/call-routing` | llave | api-reference, telecom | api-reference, telecom | api-reference, telecom |
| `PATCH /v1/call-routing` | llave | api-reference, telecom | api-reference, telecom | api-reference, telecom |
| `GET /v1/whatsapp/calling/settings` | llave | — | — | — |
| `PATCH /v1/whatsapp/calling/settings` | llave | — | — | — |
| `POST /v1/whatsapp/calling/permissions` | llave | api-reference, telecom | api-reference, telecom | api-reference, telecom |
| `GET /v1/whatsapp/calling/permissions` | llave | telecom | telecom | telecom |
| `POST /v1/call-endpoints` | llave | api-reference, telecom | api-reference, telecom | api-reference, telecom |
| `POST /v1/call-endpoints/:endpointId/token` | llave | api-reference, telecom | api-reference, telecom | api-reference, telecom |
| `GET /v1/telecom/numbers` | llave | api-reference, telecom | api-reference, telecom | api-reference, telecom |
| `GET /v1/telecom/numbers/available` | llave | api-reference, telecom | api-reference, telecom | api-reference, telecom |
| `POST /v1/telecom/numbers/orders` | llave | api-reference, telecom | api-reference, telecom | api-reference, telecom |
| `POST /v1/messages/sms` | llave | api-reference, telecom | api-reference, telecom | api-reference, telecom |
| `POST /v1/calls` | llave | ai-agents, api-reference, telecom | ai-agents, api-reference, telecom | ai-agents, api-reference, telecom |
| `GET /v1/calls/:callId` | llave | api-reference, telecom | api-reference, telecom | api-reference, telecom |
| `GET /v1/calls/:callId/signaling` | llave | api-reference, telecom | api-reference, telecom | api-reference, telecom |
| `POST /v1/calls/:callId/actions/claim` | llave | api-reference, telecom, webhooks | api-reference, telecom, webhooks | api-reference, telecom, webhooks |
| `POST /v1/calls/:callId/actions/pre-accept` | llave | api-reference, telecom | api-reference, telecom | api-reference, telecom |
| `POST /v1/calls/:callId/actions/accept` | llave | api-reference, telecom | api-reference, telecom | api-reference, telecom |
| `POST /v1/calls/:callId/actions/decline` | llave | api-reference, telecom | api-reference, telecom | api-reference, telecom |
| `POST /v1/calls/:callId/actions/hangup` | llave | api-reference, telecom | api-reference, telecom | api-reference, telecom |
| `POST /v1/messages/send` | llave | api-reference | api-reference | api-reference |
| `POST /v1/messages/text` | llave | ai-agents, api-reference, telecom | ai-agents, api-reference, telecom | ai-agents, api-reference, telecom |
| `POST /v1/messages/quick-replies` | llave | ai-agents, api-reference | ai-agents, api-reference | ai-agents, api-reference |
| `POST /v1/messages/interactive` | llave | ai-agents, api-reference | ai-agents, api-reference | ai-agents, api-reference |
| `POST /v1/messages/read` | llave | ai-agents, api-reference | ai-agents, api-reference | ai-agents, api-reference |
| `POST /v1/messages/typing` | llave | api-reference | api-reference | api-reference |
| `POST /v1/messages/reaction` | llave | api-reference | api-reference | api-reference |
| `POST /v1/messages/reply` | llave | api-reference | api-reference | api-reference |
| `POST /v1/messages/humanized-text` | llave | ai-agents, api-reference | ai-agents, api-reference | ai-agents, api-reference |
| `POST /v1/messages/channel/text` | llave | api-reference | api-reference | api-reference |
| `GET /v1/media/:mediaAssetId/download` | llave | api-reference | api-reference | api-reference |
| `GET /v1/media` | llave | ai-agents, api-reference | ai-agents, api-reference | ai-agents, api-reference |
| `POST /v1/media` | llave | ai-agents, api-reference | ai-agents, api-reference | ai-agents, api-reference |
| `DELETE /v1/media/:mediaAssetId` | llave | api-reference | api-reference | api-reference |
| `POST /v1/messages/channel/media` | llave | api-reference | api-reference | api-reference |
| `POST /v1/messages/channel/media/upload` | llave | api-reference | api-reference | api-reference |
| `POST /v1/messages/media` | llave | ai-agents, api-reference, channels | channels, ai-agents, api-reference | ai-agents, api-reference, channels |
| `POST /v1/messages/template` | llave | ai-agents, api-reference | ai-agents, api-reference | ai-agents, api-reference |
| `GET /v1/templates` | llave | ai-agents, api-reference | ai-agents, api-reference | ai-agents, api-reference |
| `POST /v1/templates/sync` | llave | ai-agents, api-reference | ai-agents, api-reference | ai-agents, api-reference |
| `POST /v1/templates/classify` | llave | api-reference | api-reference | api-reference |
| `POST /v1/templates` | llave | api-reference | api-reference | api-reference |
| `POST /v1/templates/media` | llave | ai-agents, api-reference | ai-agents, api-reference | ai-agents, api-reference |
| `POST /v1/templates/delete` | llave | api-reference | api-reference | api-reference |
| `GET /v1/flows` | llave | api-reference | api-reference | api-reference |
| `POST /v1/flows/sync` | llave | api-reference | api-reference | api-reference |
| `POST /v1/flows` | llave | api-reference | api-reference | api-reference |
| `POST /v1/flows/:flowId/publish` | llave | api-reference | api-reference | api-reference |
| `DELETE /v1/flows/:flowId` | llave | api-reference | api-reference | api-reference |
| `GET /v1/flows/:flowId/submissions` | llave | api-reference | api-reference | api-reference |
| `POST /v1/messages/flow` | llave | ai-agents, api-reference | ai-agents, api-reference | ai-agents, api-reference |
| `GET /v1/scheduled-messages/:scheduledMessageId` | llave | ai-agents, api-reference, webhooks | ai-agents, api-reference, webhooks | ai-agents, api-reference, webhooks |
| `DELETE /v1/scheduled-messages/:scheduledMessageId` | llave | ai-agents, api-reference | ai-agents, api-reference | ai-agents, api-reference |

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

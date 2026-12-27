# Key permissions {#permissions}

Each key has per-area permissions and can be limited to some senders. Set them in the portal under **API** when creating or editing the key; editing does not change the secret. Give each integration only what it uses: a key that reads conversations does not need `messages:write`.

## Permissions {#scopes}

| Permission | Allows |
| --- | --- |
| `messages:read` | Read conversations, scheduled messages and consent. |
| `messages:write` | Send messages, templates, Flows and email. Schedule and cancel messages. Record consent and contacts. |
| `templates:read` | List templates. |
| `templates:write` | Create, sync, check and delete templates. |
| `media:read` | List and download files, including those your customers send. |
| `media:write` | Upload and delete library files. |
| `flows:read` | List Flows and their answers; read the consent configuration. |
| `flows:write` | Create, publish and delete Flows; enable and configure consent. |
| `webhooks:read` | List subscriptions and their options. |
| `webhooks:write` | Create, change, pause, delete and replay subscriptions. |
| `onboarding:write` | Create onboarding sessions and disconnect senders. |
| `telephony:read` | Read numbers, calls and calling settings. |
| `telephony:write` | Buy numbers, call, send SMS and configure calling. |

Keys created before a permission existed keep their previous access until someone edits them. For example, an older key with `messages:write` can read WhatsApp conversations. When editing, select every permission it needs.

## Limit a key to some senders {#senders}

When creating or editing the key under **API**, click **Select** in **Senders** and check WhatsApp numbers or channels. A limited key:

- Only sends, reads and receives webhooks for those senders. Anything else answers `403 sender_not_allowed` before charging.
- Cannot create onboarding sessions.
- Can use the WhatsApp Business account's shared templates and Flows, but changing them requires every active number of that account.

`GET /v1/me` shows the restriction in `allowed_numbers` and `allowed_channel_ids`. If both lists are empty or absent, the key can use every sender, including ones you connect later.

## When a permission is missing {#missing}

Most routes answer `403 missing_required_scope` with `required_scopes`. Telephony routes answer `401 invalid_api_key_or_scope`, and onboarding and sender disconnection answer `401 missing_required_scope`.

## Permission by route {#by-route}

| Permission | Route | Operation |
| --- | --- | --- |
| `messages:write` | `POST /v1/messages/text` | [Send a text](/reference/messages#send-text) |
| `messages:write` | `POST /v1/messages/media` | [Send media](/reference/messages#send-media) |
| `messages:write` | `POST /v1/messages/template` | [Send a template](/reference/messages#send-template) |
| `messages:write` | `POST /v1/messages/interactive` | [Send buttons](/reference/messages#send-interactive) |
| `messages:write` | `POST /v1/messages/quick-replies` | [Send quick replies](/reference/messages#send-quick-replies) |
| `messages:write` | `POST /v1/messages/flow` | [Send a Flow](/reference/messages#send-flow) |
| `messages:write` | `POST /v1/messages/reply` | [Reply quoting a message](/reference/messages#reply) |
| `messages:write` | `POST /v1/messages/reaction` | [React to a message](/reference/messages#react) |
| `messages:write` | `POST /v1/messages/read` | [Mark as read](/reference/messages#mark-read) |
| `messages:write` | `POST /v1/messages/typing` | [Show typing](/reference/messages#typing) |
| `messages:write` | `POST /v1/messages/humanized-text` | [Send a humanized text](/reference/messages#humanized-text) |
| `messages:write` | `POST /v1/messages/channel/media/upload` | [Upload and send a file (Messenger, Instagram)](/reference/messages#send-channel-file) |
| `messages:write` | `POST /v1/messages/channel/media` | [Send a file by link (Messenger, Instagram)](/reference/messages#send-channel-media) |
| `messages:write` | `POST /v1/messages/channel/text` | [Send channel text](/reference/messages#send-channel-text) |
| `messages:write` | `POST /v1/messages/send` | [Send (legacy route)](/reference/messages#send-legacy) |
| `telephony:write` or `messages:write` | `POST /v1/messages/sms` | [Send an SMS](/reference/messages#send-sms) |
| `messages:read` | `GET /v1/conversations` | [List conversations](/reference/conversations#list-conversations) |
| `messages:read` | `GET /v1/conversations/{contact}/messages` | [Read messages with a contact](/reference/conversations#list-messages) |
| `messages:read` | `GET /v1/conversations/{contact}/messages/wait` | [Wait for the next message](/reference/conversations#wait-for-message) |
| `media:write` | `POST /v1/media` | [Upload a file to the library](/reference/media#upload-media) |
| `media:read` | `GET /v1/media` | [List the library](/reference/media#list-media) |
| `media:read` | `GET /v1/media/{mediaAssetId}/download` | [Download a file](/reference/media#download-media) |
| `media:write` | `DELETE /v1/media/{mediaAssetId}` | [Delete a file](/reference/media#delete-media) |
| `templates:read` | `GET /v1/templates` | [List templates](/reference/templates#list-templates) |
| `templates:write` | `POST /v1/templates/sync` | [Sync with Meta](/reference/templates#sync-templates) |
| `templates:write` | `POST /v1/templates/classify` | [Check the category](/reference/templates#classify-template) |
| `templates:write` | `POST /v1/templates` | [Create a template](/reference/templates#create-template) |
| `templates:write` | `POST /v1/templates/media` | [Upload header media](/reference/templates#upload-template-media) |
| `templates:write` | `POST /v1/templates/delete` | [Delete a template](/reference/templates#delete-template) |
| `flows:read` | `GET /v1/flows` | [List Flows](/reference/flows#list-flows) |
| `flows:write` | `POST /v1/flows/sync` | [Sync with Meta](/reference/flows#sync-flows) |
| `flows:write` | `POST /v1/flows` | [Create a Flow](/reference/flows#create-flow) |
| `flows:write` | `POST /v1/flows/{flowId}/publish` | [Publish a Flow](/reference/flows#publish-flow) |
| `flows:write` | `DELETE /v1/flows/{flowId}` | [Delete a Flow](/reference/flows#delete-flow) |
| `flows:read` | `GET /v1/flows/{flowId}/submissions` | [List submissions](/reference/flows#list-flow-submissions) |
| `messages:read` | `GET /v1/scheduled-messages/{scheduledMessageId}` | [Get a scheduled message](/reference/scheduled-messages#get-scheduled-message) |
| `messages:write` | `DELETE /v1/scheduled-messages/{scheduledMessageId}` | [Cancel a scheduled message](/reference/scheduled-messages#cancel-scheduled-message) |
| `webhooks:read` | `GET /v1/webhooks/options` | [Get options](/reference/webhooks#webhook-options) |
| `webhooks:write` | `POST /v1/webhooks` | [Create a subscription](/reference/webhooks#create-webhook) |
| `webhooks:read` | `GET /v1/webhooks` | [List subscriptions](/reference/webhooks#list-webhooks) |
| `webhooks:read` | `GET /v1/webhooks/{hookId}` | [Get a subscription](/reference/webhooks#get-webhook) |
| `webhooks:write` | `PATCH /v1/webhooks/{hookId}` | [Change the events](/reference/webhooks#update-webhook) |
| `webhooks:write` | `POST /v1/webhooks/{hookId}/pause` | [Pause a subscription](/reference/webhooks#pause-webhook) |
| `webhooks:write` | `POST /v1/webhooks/{hookId}/resume` | [Resume a subscription](/reference/webhooks#resume-webhook) |
| `webhooks:write` | `DELETE /v1/webhooks/{hookId}` | [Delete a subscription](/reference/webhooks#delete-webhook) |
| `webhooks:write` | `POST /v1/webhooks/{hookId}/replay` | [Retry failed deliveries](/reference/webhooks#replay-webhook) |
| `webhooks:write` | `POST /v1/webhooks/{hookId}/history-replays` | [Replay history](/reference/webhooks#start-history-replay) |
| `webhooks:read` | `GET /v1/webhooks/{hookId}/history-replays/{replayId}` | [Get a history replay](/reference/webhooks#get-history-replay) |
| `messages:write` or `telephony:write` | `POST /v1/consent` | [Record consent](/reference/consent#record-consent) |
| `messages:write` | `POST /v1/consent` | [Ask for consent on WhatsApp](/reference/consent#send-consent-flow) |
| `messages:read` | `GET /v1/consent/status` | [Get a contact's consent](/reference/consent#get-consent-status) |
| `flows:write` | `POST /v1/consent/enable` | [Enable consent Flows](/reference/consent#enable-consent) |
| `flows:read` | `GET /v1/consent/config` | [Get the configuration](/reference/consent#get-consent-config) |
| `flows:write` | `PATCH /v1/consent/config` | [Update the configuration](/reference/consent#update-consent-config) |
| any valid key | `GET /v1/me` | [Check the key](/reference/account#get-me) |
| any valid key | `GET /v1/senders` | [List senders](/reference/account#list-senders) |
| any valid key | `GET /v1/senders/{accountId}/health` | [Get a sender's health](/reference/account#sender-health) |
| `onboarding:write` | `DELETE /v1/senders/{accountId}` | [Disconnect a sender](/reference/account#disconnect-sender) |
| `messages:write` | `PUT /v1/contacts` | [Save a contact's name](/reference/account#upsert-contact) |
| `messages:write` | `POST /v1/messages/email` | [Send or reply to an email](/reference/email#send-email) |
| `messages:write` | `POST /v1/messages/email/forward` | [Forward an email](/reference/email#forward-email) |
| `messages:write` | `POST /v1/email/actions` | [Mark or archive an email](/reference/email#email-action) |
| `messages:write` | `POST /v1/email/drafts` | [Create a draft](/reference/email#create-draft) |
| `messages:write` | `PUT /v1/email/drafts/{draftId}` | [Replace a draft](/reference/email#update-draft) |
| `messages:write` | `POST /v1/email/drafts/{draftId}/send` | [Send a draft](/reference/email#send-draft) |
| `onboarding:write` | `POST /v1/onboarding/sessions` | [Create a session](/reference/onboarding#create-onboarding-session) |
| `onboarding:write` | `POST /v1/onboarding/sessions/send` | [Create a session and send it on WhatsApp](/reference/onboarding#send-onboarding-link) |
| session token in the URL | `GET /v1/onboarding/sessions/{token}` | [Open a session](/reference/onboarding#get-onboarding-session) |
| session token in the URL | `POST /v1/onboarding/sessions/{token}/complete` | [Complete WhatsApp signup](/reference/onboarding#complete-onboarding) |
| session token in the URL | `POST /v1/onboarding/sessions/{token}/connect` | [Connect a direct channel](/reference/onboarding#connect-onboarding) |
| session token in the URL | `POST /v1/onboarding/sessions/{token}/oauth/start` | [Start authorization](/reference/onboarding#start-onboarding-oauth) |
| `messages:write` | `POST /v1/live-chat/identity-tokens` | [Create an identity token](/reference/live-chat#create-identity-token) |
| `messages:write` | `POST /v1/live-chat/app/conversations` | [Create an app conversation](/reference/live-chat#create-app-conversation) |
| widget public key and `Origin` | `POST /v1/live-chat/sessions` | [Create a session](/reference/live-chat#create-session) |
| widget public key and `Origin` | `POST /v1/live-chat/sessions/refresh` | [Refresh the session](/reference/live-chat#refresh-session) |
| visitor session | `POST /v1/live-chat/sessions/current/messages` | [Send a message (visitor)](/reference/live-chat#session-send-message) |
| visitor session | `GET /v1/live-chat/sessions/current/messages` | [Read messages (visitor)](/reference/live-chat#session-list-messages) |
| visitor session | `POST /v1/live-chat/sessions/current/actions` | [Edit, delete, react, read or type (visitor)](/reference/live-chat#session-action) |
| visitor session | `GET /v1/live-chat/sessions/current/state` | [Read the state (visitor)](/reference/live-chat#session-state) |
| visitor session | `GET /v1/live-chat/sessions/current/media/{mediaAssetId}` | [Download a file (visitor)](/reference/live-chat#session-media) |
| visitor session | `GET /v1/live-chat/sessions/current/conversations` | [List conversations (app user)](/reference/live-chat#session-list-conversations) |
| visitor session | `GET /v1/live-chat/sessions/current/conversations/{conversationId}/messages` | [Read a conversation's messages (app user)](/reference/live-chat#session-conversation-messages) |
| visitor session | `POST /v1/live-chat/sessions/current/conversations/{conversationId}/messages` | [Send to a conversation (app user)](/reference/live-chat#session-conversation-send) |
| visitor session | `POST /v1/live-chat/sessions/current/conversations/{conversationId}/actions` | [Actions in a conversation (app user)](/reference/live-chat#session-conversation-action) |
| visitor session | `GET /v1/live-chat/sessions/current/conversations/{conversationId}/state` | [Conversation state (app user)](/reference/live-chat#session-conversation-state) |
| `telephony:read` | `GET /v1/telecom/capabilities` | [Get capabilities](/reference/telephony#telecom-capabilities) |
| `telephony:read` | `GET /v1/telecom/numbers` | [List your numbers](/reference/telephony#list-numbers) |
| `telephony:read` | `GET /v1/telecom/numbers/available` | [Search available numbers](/reference/telephony#search-numbers) |
| `telephony:write` | `POST /v1/telecom/numbers/orders` | [Buy a number](/reference/telephony#order-number) |
| `telephony:read` | `GET /v1/call-routing` | [Get call routing](/reference/telephony#get-call-routing) |
| `telephony:write` | `PATCH /v1/call-routing` | [Update call routing](/reference/telephony#update-call-routing) |
| `telephony:read` | `GET /v1/whatsapp/calling/settings` | [Get WhatsApp calling settings](/reference/telephony#get-whatsapp-calling-settings) |
| `telephony:write` | `PATCH /v1/whatsapp/calling/settings` | [Turn WhatsApp calling on or off](/reference/telephony#update-whatsapp-calling-settings) |
| `telephony:read` | `GET /v1/whatsapp/calling/permissions` | [Get calling permission](/reference/telephony#get-whatsapp-calling-permission) |
| `telephony:write` | `POST /v1/whatsapp/calling/permissions` | [Request calling permission](/reference/telephony#request-whatsapp-calling-permission) |
| `telephony:write` | `POST /v1/call-endpoints` | [Register an answering endpoint](/reference/telephony#register-call-endpoint) |
| `telephony:write` | `POST /v1/call-endpoints/{endpointId}/token` | [Refresh the WebRTC token](/reference/telephony#issue-call-endpoint-token) |
| `telephony:write` | `POST /v1/calls` | [Start a call](/reference/telephony#start-call) |
| `telephony:read` | `GET /v1/calls/{callId}` | [Get a call](/reference/telephony#get-call) |
| `telephony:read` | `GET /v1/calls/{callId}/signaling` | [Read WhatsApp signaling](/reference/telephony#get-call-signaling) |
| `telephony:write` | `POST /v1/calls/{callId}/actions/claim` | [Claim a call](/reference/telephony#claim-call) |
| `telephony:write` | `POST /v1/calls/{callId}/actions/pre-accept` | [Pre-accept a WhatsApp call](/reference/telephony#pre-accept-call) |
| `telephony:write` | `POST /v1/calls/{callId}/actions/accept` | [Accept a WhatsApp call](/reference/telephony#accept-call) |
| `telephony:write` | `POST /v1/calls/{callId}/actions/decline` | [Decline a call](/reference/telephony#decline-call) |
| `telephony:write` | `POST /v1/calls/{callId}/actions/hangup` | [Hang up a call](/reference/telephony#hangup-call) |

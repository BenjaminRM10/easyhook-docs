# API reference {#reference}

The Easyhook API is REST with JSON. This section documents the 104 public routes, each with its fields, an example in curl, Node.js and Python, the response and its errors.

## Base URL {#base-url}

```text
https://api.easyhook.dev
```

Every route starts with `/v1`. There is no separate test environment: use a test organization and number.

## Authentication {#authentication}

Send your key with every request:

```http
Authorization: Bearer eh_live_your_key
```

The key determines the organization and the permissions. Create it in the portal, under **API**, and keep it on your server: never in the browser, a mobile app or a repository. Test a key with [`GET /v1/me`](/reference/account#get-me).

Two groups of routes use different authentication:

- The visitor routes of [Live Chat](/reference/live-chat) use a browser session token.
- The routes of an [onboarding](/reference/onboarding) session use the token in the session URL.

## Requests {#requests}

- Send the body as JSON with `Content-Type: application/json`.
- Phone numbers use international digits with the country code (`15550100002`); Telephony numbers use E.164 (`+13125550100`).
- Dates are ISO 8601. Without a time zone they are read as UTC.
- Don't send `tenant_id`.

## Responses {#responses}

A successful operation responds with `200`, `201` (created) or `202` (accepted to run later, such as a scheduled message). An error responds with `4xx` or `5xx` and a JSON body that always includes `error`:

```json
{ "error": "customer_service_window_closed", "allowed_message_type": "template" }
```

Every code, when to retry and the Meta codes are in [Errors](/errors).

## Idempotency {#idempotency}

Send `Idempotency-Key` on operations that charge or send, with a unique value per operation (up to 255 characters):

```http
Idempotency-Key: order-A-1024-confirmation
```

If you repeat the request with the same key, Easyhook does not charge again. For templates, scheduled messages, template creation and number purchases it does not repeat the operation either: it returns the original result. A key reused with a different body responds with `409 idempotency_key_reused_with_different_request`.

## Pagination {#pagination}

Long lists return `pagination.next_cursor`. For the next page, copy it as is into `before`. When `has_more` is `false`, there is nothing more.

```json
{ "pagination": { "next_cursor": "2027-01-08T15:59:58.000Z", "has_more": true } }
```

## Limits {#limits}

- Each key can have two [message waits](/reference/conversations#wait-for-message) open at a time.
- Live Chat limits requests per session and per widget.
- Meta limits how many messages each number can send per second and per day. If you exceed it, the API responds with `429` and `retry_after_seconds`.

A `429` can always be retried after waiting.

## Compatibility {#compatibility}

Easyhook does not break integrations that already work. New fields are added without removing existing ones, so ignore any you don't recognize. Old routes keep responding and are marked as deprecated with the `Deprecation: true` header and a link to the new route.

## Per-operation billing {#billing}

Sends, conversation reads and some other operations are charged to the organization's balance. Receiving messages, webhooks, testing the key and waiting for messages are free. Prices are listed in the portal. If the balance is not enough, the API responds with `402 insufficient_balance` and runs nothing.

## Routes by topic {#routes}

| Topic | What it covers |
| --- | --- |
| [Messages](/reference/messages) | Text, files, templates, buttons, Flows, replies, reactions, read receipts and typing |
| [Conversations](/reference/conversations) | WhatsApp and email history, and waiting for the next message |
| [Media](/reference/media) | File library and downloads |
| [Templates](/reference/templates) | Create, sync, review and delete templates |
| [Flows](/reference/flows) | WhatsApp forms and their responses |
| [Scheduled messages](/reference/scheduled-messages) | Get and cancel |
| [Webhooks](/reference/webhooks) | Subscriptions, pausing and redeliveries |
| [Consent](/reference/consent) | Opt-in, opt-out and consent Flows |
| [Account and senders](/reference/account) | Key, senders, health and contacts |
| [Email](/reference/email) | Send, reply, forward, actions and drafts |
| [Onboarding](/reference/onboarding) | Channel connection for your customers |
| [Live Chat](/reference/live-chat) | Chat for your website or app |
| [Telephony](/reference/telephony) | Numbers, calls and WhatsApp calls |

A table with the permission for each route is in [Key permissions](/permissions#by-route).

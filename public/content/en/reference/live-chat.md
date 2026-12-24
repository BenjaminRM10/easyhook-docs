# Live Chat

Live Chat is Easyhook's chat for your site or app. The browser never uses your API key: it creates a session with the widget's public key (`eh_chat_pk_…`) and a Turnstile token, then uses that session's `access_token`. Widget setup is in [Live Chat](/live-chat).

The first two routes are for your server, with an API key. The browser calls the rest.

## Create an identity token {#create-identity-token}

<p class="endpoint"><span class="method post">POST</span><code>/v1/live-chat/identity-tokens</code><span class="scope">Permission: <code>messages:write</code></span></p>

From your server, signs the identity of a user already signed in to your app. The token lasts 5 minutes; pass it to [Create a session](#create-session) as `identity_token`.

### Body

| Field | Type | Description |
| --- | --- | --- |
| `widget_id` | string · **required** | Widget ID from the portal. |
| `external_user_id` | string · **required** | User ID in your system. |
| `display_name` | string · optional | Name agents see. |
| `email` | string · optional | User email. |
| `roles` | array · optional | Your labels, for example `["comprador"]`. Easyhook does not interpret them. |
| `metadata` | object · optional | Extra data for the Inbox. |

### Example

```bash
curl -X POST "https://api.easyhook.dev/v1/live-chat/identity-tokens" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "widget_id": "2d7e9f10-3a4b-4c5d-8e6f-7a8b9c0d1e2f",
    "external_user_id": "usr_42",
    "display_name": "Ada",
    "roles": [
      "comprador"
    ]
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/live-chat/identity-tokens", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "widget_id": "2d7e9f10-3a4b-4c5d-8e6f-7a8b9c0d1e2f",
    "external_user_id": "usr_42",
    "display_name": "Ada",
    "roles": [
      "comprador"
    ]
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/live-chat/identity-tokens",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "widget_id": "2d7e9f10-3a4b-4c5d-8e6f-7a8b9c0d1e2f",
        "external_user_id": "usr_42",
        "display_name": "Ada",
        "roles": [
            "comprador"
        ]
    },
)
print(response.status_code, response.json())
```

### Response `201`

```json
{
  "identity_token": "eh_chat_id_eyJhbGciOi…",
  "expires_in": 300
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `404` | [`live_chat_widget_not_found`](/errors#live_chat_widget_not_found) | No active widget with that `widget_id` exists in your organization. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Create an app conversation {#create-app-conversation}

<p class="endpoint"><span class="method post">POST</span><code>/v1/live-chat/app/conversations</code><span class="scope">Permission: <code>messages:write</code></span></p>

From your server, creates a direct conversation or a group between your app's users.

### Body

| Field | Type | Description |
| --- | --- | --- |
| `widget_id` | string · **required** | Widget ID. |
| `from` | string · **required** | `external_user_id` of the creator. |
| `kind` | string · **required** | `direct` or `group`. |
| `members` | array · **required** | `external_user_id` of the other members. |
| `title` | string · optional | Group name. |

### Example

```bash
curl -X POST "https://api.easyhook.dev/v1/live-chat/app/conversations" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "widget_id": "2d7e9f10-3a4b-4c5d-8e6f-7a8b9c0d1e2f",
    "from": "usr_42",
    "kind": "direct",
    "members": [
      "usr_77"
    ]
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/live-chat/app/conversations", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "widget_id": "2d7e9f10-3a4b-4c5d-8e6f-7a8b9c0d1e2f",
    "from": "usr_42",
    "kind": "direct",
    "members": [
      "usr_77"
    ]
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/live-chat/app/conversations",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "widget_id": "2d7e9f10-3a4b-4c5d-8e6f-7a8b9c0d1e2f",
        "from": "usr_42",
        "kind": "direct",
        "members": [
            "usr_77"
        ]
    },
)
print(response.status_code, response.json())
```

### Response `201`

```json
{
  "id": "ehconv_4k2m9q7x1p3v8w5z",
  "kind": "direct",
  "title": null,
  "members": [
    "usr_42",
    "usr_77"
  ],
  "updated_at": "2027-01-09T18:00:00.000Z"
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `404` | [`live_chat_widget_not_found`](/errors#live_chat_widget_not_found) | No active widget with that `widget_id` exists in your organization. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Create a session {#create-session}

<p class="endpoint"><span class="method post">POST</span><code>/v1/live-chat/sessions</code><span class="scope">Permission: widget public key and <code>Origin</code></span></p>

The browser opens a visitor session. It returns a 15-minute `access_token`, a single-use `refresh_token` and the `conversation_id`. Without `identity_token`, Easyhook creates a new anonymous visitor.

- The `Origin` must be in the widget's origin list.

### Body

| Field | Type | Description |
| --- | --- | --- |
| `public_key` | string · **required** | Widget public key (`eh_chat_pk_…`). |
| `turnstile_token` | string · **required** | Cloudflare Turnstile response. |
| `identity_token` | string · optional | From [Create an identity token](#create-identity-token), for signed-in users. |
| `display_name` | string · optional | Visitor name. |
| `email` | string · optional | Visitor email. |

### Example

```bash
curl -X POST "https://api.easyhook.dev/v1/live-chat/sessions" \
  -H "Origin: https://tienda.example.com" \
  -H "Content-Type: application/json" \
  -d '{
    "public_key": "eh_chat_pk_Q2xpZW50ZTQy_vB3kR8mN1pX6sT9wY2zA5cD7",
    "turnstile_token": "TURNSTILE_RESPONSE",
    "display_name": "Ada"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/live-chat/sessions", {
  method: "POST",
  headers: {
    "Origin": "https://tienda.example.com",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "public_key": "eh_chat_pk_Q2xpZW50ZTQy_vB3kR8mN1pX6sT9wY2zA5cD7",
    "turnstile_token": "TURNSTILE_RESPONSE",
    "display_name": "Ada"
  }),
});
console.log(response.status, await response.json());
```

```python
import requests

response = requests.post(
    "https://api.easyhook.dev/v1/live-chat/sessions",
    headers={"Origin": "https://tienda.example.com"},
    json={
        "public_key": "eh_chat_pk_Q2xpZW50ZTQy_vB3kR8mN1pX6sT9wY2zA5cD7",
        "turnstile_token": "TURNSTILE_RESPONSE",
        "display_name": "Ada"
    },
)
print(response.status_code, response.json())
```

### Response `201`

```json
{
  "access_token": "eh_chat_session_Tz8qW3nR6mK1vB4xP9sL2dF7gH5jC0aE",
  "expires_in": 900,
  "refresh_token": "eh_chat_refresh_Hq3nV8kP2xR7mT4wZ9bC6dF1gJ5sL0aE3uY8iO2",
  "visitor_id": "ehusr_7h3k1m9q2w5x",
  "user_id": "ehusr_7h3k1m9q2w5x",
  "conversation_id": "ehconv_4k2m9q7x1p3v8w5z",
  "channel": {
    "name": "Soporte Tienda"
  }
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `400` | [`invalid_live_chat_bootstrap`](/errors#invalid_live_chat_bootstrap) | `Origin` or `public_key` is missing, or the public key is invalid. |
| `403` | [`live_chat_origin_not_allowed`](/errors#live_chat_origin_not_allowed) | The `Origin` is not in the widget list or does not match the session. |
| `429` | [`live_chat_rate_limit_exceeded`](/errors#live_chat_rate_limit_exceeded) | Too many requests. Wait `Retry-After` seconds. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Refresh the session {#refresh-session}

<p class="endpoint"><span class="method post">POST</span><code>/v1/live-chat/sessions/refresh</code><span class="scope">Permission: widget public key and <code>Origin</code></span></p>

Exchanges the `refresh_token` for a new pair before the `access_token` expires. Both previous tokens stop working.

### Body

| Field | Type | Description |
| --- | --- | --- |
| `refresh_token` | string · **required** | The latest `refresh_token` received. |

### Example

```bash
curl -X POST "https://api.easyhook.dev/v1/live-chat/sessions/refresh" \
  -H "Origin: https://tienda.example.com" \
  -H "Content-Type: application/json" \
  -d '{
    "refresh_token": "eh_chat_refresh_Hq3nV8kP2xR7mT4wZ9bC6dF1gJ5sL0aE3uY8iO2"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/live-chat/sessions/refresh", {
  method: "POST",
  headers: {
    "Origin": "https://tienda.example.com",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "refresh_token": "eh_chat_refresh_Hq3nV8kP2xR7mT4wZ9bC6dF1gJ5sL0aE3uY8iO2"
  }),
});
console.log(response.status, await response.json());
```

```python
import requests

response = requests.post(
    "https://api.easyhook.dev/v1/live-chat/sessions/refresh",
    headers={"Origin": "https://tienda.example.com"},
    json={
        "refresh_token": "eh_chat_refresh_Hq3nV8kP2xR7mT4wZ9bC6dF1gJ5sL0aE3uY8iO2"
    },
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "access_token": "eh_chat_session_Mv5cX2bN8qL4kR7tW1zH6jD9fS3gA0pE",
  "expires_in": 900,
  "refresh_token": "eh_chat_refresh_Pw4mB7nQ1xK8vR3tZ6cH9dJ2fS5gL0aE7uY3iO6"
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `401` | [`invalid_live_chat_session`](/errors#invalid_live_chat_session) | The session token is missing, expired or replaced. [Refresh the session](/reference/live-chat#refresh-session). |
| `429` | [`live_chat_rate_limit_exceeded`](/errors#live_chat_rate_limit_exceeded) | Too many requests. Wait `Retry-After` seconds. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Send a message (visitor) {#session-send-message}

<p class="endpoint"><span class="method post">POST</span><code>/v1/live-chat/sessions/current/messages</code><span class="scope">Permission: visitor session</span></p>

The visitor writes in their conversation with your team. It reaches the Inbox and the Live Chat channel webhooks.

- Send `Authorization: Bearer` with the session `access_token` and the same `Origin` used to create it. A different origin answers `403 live_chat_origin_not_allowed`.

### Body

| Field | Type | Description |
| --- | --- | --- |
| `body` | string · optional | Text. Required when `type` is `text` (default). |
| `client_message_id` | string · **required** | Your unique message ID (8 to 128 characters). Repeating it does not duplicate the send. |
| `type` | string · optional | `text`, `image`, `video`, `audio`, `document` or `sticker`. Files carry `file_name`, `file_type` and `file_base64`. |
| `reply_to` | string · optional | ID of the message you quote. |
| `forwarded_from` | string · optional | Original message ID when forwarding. |

### Example

```bash
curl -X POST "https://api.easyhook.dev/v1/live-chat/sessions/current/messages" \
  -H "Authorization: Bearer $LIVE_CHAT_ACCESS_TOKEN" \
  -H "Origin: https://tienda.example.com" \
  -H "Content-Type: application/json" \
  -d '{
    "body": "Necesito ayuda con mi pedido",
    "client_message_id": "web_01JABCDEF"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/live-chat/sessions/current/messages", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.LIVE_CHAT_ACCESS_TOKEN}`,
    "Origin": "https://tienda.example.com",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "body": "Necesito ayuda con mi pedido",
    "client_message_id": "web_01JABCDEF"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/live-chat/sessions/current/messages",
    headers={"Authorization": f"Bearer {os.environ['LIVE_CHAT_ACCESS_TOKEN']}", "Origin": "https://tienda.example.com"},
    json={
        "body": "Necesito ayuda con mi pedido",
        "client_message_id": "web_01JABCDEF"
    },
)
print(response.status_code, response.json())
```

### Response `201`

```json
{
  "id": "lc_9f3a2b7c1d4e5f60",
  "status": "received"
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `401` | [`invalid_live_chat_session`](/errors#invalid_live_chat_session) | The session token is missing, expired or replaced. [Refresh the session](/reference/live-chat#refresh-session). |
| `403` | [`live_chat_origin_not_allowed`](/errors#live_chat_origin_not_allowed) | The `Origin` is not in the widget list or does not match the session. |
| `429` | [`live_chat_rate_limit_exceeded`](/errors#live_chat_rate_limit_exceeded) | Too many requests. Wait `Retry-After` seconds. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Read messages (visitor) {#session-list-messages}

<p class="endpoint"><span class="method get">GET</span><code>/v1/live-chat/sessions/current/messages</code><span class="scope">Permission: visitor session</span></p>

Returns the visitor's conversation messages, with edits, deletions and reactions.

- Send `Authorization: Bearer` with the session `access_token` and the same `Origin` used to create it. A different origin answers `403 live_chat_origin_not_allowed`.

### Query parameters

| Field | Type | Description |
| --- | --- | --- |
| `after` | string · optional | ISO 8601 date; copy `next_after` from the previous response. |
| `limit` | integer · optional | 1 to 100. Default 50. |

### Example

```bash
curl "https://api.easyhook.dev/v1/live-chat/sessions/current/messages?after=2027-01-09T17%3A00%3A00.000Z&limit=50" \
  -H "Authorization: Bearer $LIVE_CHAT_ACCESS_TOKEN" \
  -H "Origin: https://tienda.example.com"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/live-chat/sessions/current/messages?after=2027-01-09T17%3A00%3A00.000Z&limit=50", {
  headers: {
    Authorization: `Bearer ${process.env.LIVE_CHAT_ACCESS_TOKEN}`,
    "Origin": "https://tienda.example.com",
  },
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.get(
    "https://api.easyhook.dev/v1/live-chat/sessions/current/messages?after=2027-01-09T17%3A00%3A00.000Z&limit=50",
    headers={"Authorization": f"Bearer {os.environ['LIVE_CHAT_ACCESS_TOKEN']}", "Origin": "https://tienda.example.com"},
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "messages": [
    {
      "id": "lc_9f3a2b7c1d4e5f60",
      "from": "ehusr_7h3k1m9q2w5x",
      "to": "ehconv_4k2m9q7x1p3v8w5z",
      "direction": "in",
      "type": "text",
      "status": "received",
      "body": "Necesito ayuda con mi pedido",
      "media": null,
      "sent_at": "2027-01-09T18:00:00.000Z",
      "edited": false,
      "deleted": false,
      "reply_to": null,
      "forwarded_from": null,
      "reactions": []
    }
  ],
  "next_after": "2027-01-09T18:00:00.000Z"
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `401` | [`invalid_live_chat_session`](/errors#invalid_live_chat_session) | The session token is missing, expired or replaced. [Refresh the session](/reference/live-chat#refresh-session). |
| `403` | [`live_chat_origin_not_allowed`](/errors#live_chat_origin_not_allowed) | The `Origin` is not in the widget list or does not match the session. |
| `429` | [`live_chat_rate_limit_exceeded`](/errors#live_chat_rate_limit_exceeded) | Too many requests. Wait `Retry-After` seconds. |
| `400` | [`invalid_after`](/errors#invalid_after) | `after` is not an ISO 8601 date. |
| `400` | [`invalid_limit`](/errors#invalid_limit) | `limit` is outside the allowed range (`range`). |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Edit, delete, react, read or type (visitor) {#session-action}

<p class="endpoint"><span class="method post">POST</span><code>/v1/live-chat/sessions/current/actions</code><span class="scope">Permission: visitor session</span></p>

Applies an action in the visitor's conversation. Repeating the same `client_action_id` does not duplicate it.

- Send `Authorization: Bearer` with the session `access_token` and the same `Origin` used to create it. A different origin answers `403 live_chat_origin_not_allowed`.

### Body

| Field | Type | Description |
| --- | --- | --- |
| `action` | string · **required** | `edit`, `delete`, `reaction`, `read` or `typing`. |
| `client_action_id` | string · **required** | Your unique action ID (8 to 128 characters). |
| `message_id` | string · optional | Required for `edit`, `delete` and `reaction`. |
| `body` | string · optional | New text for `edit`, up to 4,000 characters. |
| `emoji` | string · optional | For `reaction`; empty removes it. |
| `active` | boolean · optional | For `typing`: `true` when starting, `false` when stopping. |

### Example

```bash
curl -X POST "https://api.easyhook.dev/v1/live-chat/sessions/current/actions" \
  -H "Authorization: Bearer $LIVE_CHAT_ACCESS_TOKEN" \
  -H "Origin: https://tienda.example.com" \
  -H "Content-Type: application/json" \
  -d '{
    "action": "reaction",
    "message_id": "lc_9f3a2b7c1d4e5f60",
    "emoji": "❤️",
    "client_action_id": "action_01JABCDEF"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/live-chat/sessions/current/actions", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.LIVE_CHAT_ACCESS_TOKEN}`,
    "Origin": "https://tienda.example.com",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "action": "reaction",
    "message_id": "lc_9f3a2b7c1d4e5f60",
    "emoji": "❤️",
    "client_action_id": "action_01JABCDEF"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/live-chat/sessions/current/actions",
    headers={"Authorization": f"Bearer {os.environ['LIVE_CHAT_ACCESS_TOKEN']}", "Origin": "https://tienda.example.com"},
    json={
        "action": "reaction",
        "message_id": "lc_9f3a2b7c1d4e5f60",
        "emoji": "❤️",
        "client_action_id": "action_01JABCDEF"
    },
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "ok": true,
  "action": "reaction"
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `401` | [`invalid_live_chat_session`](/errors#invalid_live_chat_session) | The session token is missing, expired or replaced. [Refresh the session](/reference/live-chat#refresh-session). |
| `403` | [`live_chat_origin_not_allowed`](/errors#live_chat_origin_not_allowed) | The `Origin` is not in the widget list or does not match the session. |
| `429` | [`live_chat_rate_limit_exceeded`](/errors#live_chat_rate_limit_exceeded) | Too many requests. Wait `Retry-After` seconds. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Read the state (visitor) {#session-state}

<p class="endpoint"><span class="method get">GET</span><code>/v1/live-chat/sessions/current/state</code><span class="scope">Permission: visitor session</span></p>

Tells whether someone is typing and how far each side has read.

- Send `Authorization: Bearer` with the session `access_token` and the same `Origin` used to create it. A different origin answers `403 live_chat_origin_not_allowed`.

### Example

```bash
curl "https://api.easyhook.dev/v1/live-chat/sessions/current/state" \
  -H "Authorization: Bearer $LIVE_CHAT_ACCESS_TOKEN" \
  -H "Origin: https://tienda.example.com"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/live-chat/sessions/current/state", {
  headers: {
    Authorization: `Bearer ${process.env.LIVE_CHAT_ACCESS_TOKEN}`,
    "Origin": "https://tienda.example.com",
  },
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.get(
    "https://api.easyhook.dev/v1/live-chat/sessions/current/state",
    headers={"Authorization": f"Bearer {os.environ['LIVE_CHAT_ACCESS_TOKEN']}", "Origin": "https://tienda.example.com"},
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "agent_typing": true,
  "visitor_typing": false,
  "visitor_last_read_at": "2027-01-09T18:00:00.000Z",
  "agent_last_read_at": "2027-01-09T18:00:05.000Z"
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `401` | [`invalid_live_chat_session`](/errors#invalid_live_chat_session) | The session token is missing, expired or replaced. [Refresh the session](/reference/live-chat#refresh-session). |
| `403` | [`live_chat_origin_not_allowed`](/errors#live_chat_origin_not_allowed) | The `Origin` is not in the widget list or does not match the session. |
| `429` | [`live_chat_rate_limit_exceeded`](/errors#live_chat_rate_limit_exceeded) | Too many requests. Wait `Retry-After` seconds. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Download a file (visitor) {#session-media}

<p class="endpoint"><span class="method get">GET</span><code>/v1/live-chat/sessions/current/media/{mediaAssetId}</code><span class="scope">Permission: visitor session</span></p>

Returns a file from the visitor's conversation. It gives no access to other conversations' files.

- Send `Authorization: Bearer` with the session `access_token` and the same `Origin` used to create it. A different origin answers `403 live_chat_origin_not_allowed`.

### Path parameters

| Field | Type | Description |
| --- | --- | --- |
| `mediaAssetId` | string · **required** | File ID in `media`. |

### Example

```bash
curl "https://api.easyhook.dev/v1/live-chat/sessions/current/media/0c2b6f9e-7a41-4d1e-9b35-8f2a6d4c1e90" \
  -H "Authorization: Bearer $LIVE_CHAT_ACCESS_TOKEN" \
  -H "Origin: https://tienda.example.com" \
  -L -o archivo
```

```javascript
import { writeFile } from "node:fs/promises";

const response = await fetch("https://api.easyhook.dev/v1/live-chat/sessions/current/media/0c2b6f9e-7a41-4d1e-9b35-8f2a6d4c1e90", {
  headers: {
    Authorization: `Bearer ${process.env.LIVE_CHAT_ACCESS_TOKEN}`,
    "Origin": "https://tienda.example.com",
  },
});
if (!response.ok) throw new Error(JSON.stringify(await response.json()));
await writeFile("archivo", Buffer.from(await response.arrayBuffer()));
```

```python
import os

import requests

response = requests.get(
    "https://api.easyhook.dev/v1/live-chat/sessions/current/media/0c2b6f9e-7a41-4d1e-9b35-8f2a6d4c1e90",
    headers={"Authorization": f"Bearer {os.environ['LIVE_CHAT_ACCESS_TOKEN']}", "Origin": "https://tienda.example.com"},
)
response.raise_for_status()
with open("archivo", "wb") as file:
    file.write(response.content)
```

### Response `200`

The body is the file.

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `401` | [`invalid_live_chat_session`](/errors#invalid_live_chat_session) | The session token is missing, expired or replaced. [Refresh the session](/reference/live-chat#refresh-session). |
| `403` | [`live_chat_origin_not_allowed`](/errors#live_chat_origin_not_allowed) | The `Origin` is not in the widget list or does not match the session. |
| `429` | [`live_chat_rate_limit_exceeded`](/errors#live_chat_rate_limit_exceeded) | Too many requests. Wait `Retry-After` seconds. |
| `404` | [`media_asset_not_found`](/errors#media_asset_not_found) | No file with that name or ID exists in your library. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## List conversations (app user) {#session-list-conversations}

<p class="endpoint"><span class="method get">GET</span><code>/v1/live-chat/sessions/current/conversations</code><span class="scope">Permission: visitor session</span></p>

Returns the session user's direct conversations and groups.

- Send `Authorization: Bearer` with the session `access_token` and the same `Origin` used to create it. A different origin answers `403 live_chat_origin_not_allowed`.

### Example

```bash
curl "https://api.easyhook.dev/v1/live-chat/sessions/current/conversations" \
  -H "Authorization: Bearer $LIVE_CHAT_ACCESS_TOKEN" \
  -H "Origin: https://tienda.example.com"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/live-chat/sessions/current/conversations", {
  headers: {
    Authorization: `Bearer ${process.env.LIVE_CHAT_ACCESS_TOKEN}`,
    "Origin": "https://tienda.example.com",
  },
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.get(
    "https://api.easyhook.dev/v1/live-chat/sessions/current/conversations",
    headers={"Authorization": f"Bearer {os.environ['LIVE_CHAT_ACCESS_TOKEN']}", "Origin": "https://tienda.example.com"},
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "conversations": [
    {
      "id": "ehconv_4k2m9q7x1p3v8w5z",
      "kind": "direct",
      "title": null,
      "members": [
        "usr_42",
        "usr_77"
      ],
      "updated_at": "2027-01-09T18:00:00.000Z"
    }
  ]
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `401` | [`invalid_live_chat_session`](/errors#invalid_live_chat_session) | The session token is missing, expired or replaced. [Refresh the session](/reference/live-chat#refresh-session). |
| `403` | [`live_chat_origin_not_allowed`](/errors#live_chat_origin_not_allowed) | The `Origin` is not in the widget list or does not match the session. |
| `429` | [`live_chat_rate_limit_exceeded`](/errors#live_chat_rate_limit_exceeded) | Too many requests. Wait `Retry-After` seconds. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Read a conversation's messages (app user) {#session-conversation-messages}

<p class="endpoint"><span class="method get">GET</span><code>/v1/live-chat/sessions/current/conversations/{conversationId}/messages</code><span class="scope">Permission: visitor session</span></p>

Returns the messages of a conversation the user belongs to.

- Send `Authorization: Bearer` with the session `access_token` and the same `Origin` used to create it. A different origin answers `403 live_chat_origin_not_allowed`.

### Path parameters

| Field | Type | Description |
| --- | --- | --- |
| `conversationId` | string · **required** | Conversation `ehconv_…` ID. |

### Query parameters

| Field | Type | Description |
| --- | --- | --- |
| `after` | string · optional | ISO 8601 date; copy `next_after` from the previous response. |
| `limit` | integer · optional | 1 to 100. Default 50. |

### Example

```bash
curl "https://api.easyhook.dev/v1/live-chat/sessions/current/conversations/ehconv_4k2m9q7x1p3v8w5z/messages?limit=50" \
  -H "Authorization: Bearer $LIVE_CHAT_ACCESS_TOKEN" \
  -H "Origin: https://tienda.example.com"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/live-chat/sessions/current/conversations/ehconv_4k2m9q7x1p3v8w5z/messages?limit=50", {
  headers: {
    Authorization: `Bearer ${process.env.LIVE_CHAT_ACCESS_TOKEN}`,
    "Origin": "https://tienda.example.com",
  },
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.get(
    "https://api.easyhook.dev/v1/live-chat/sessions/current/conversations/ehconv_4k2m9q7x1p3v8w5z/messages?limit=50",
    headers={"Authorization": f"Bearer {os.environ['LIVE_CHAT_ACCESS_TOKEN']}", "Origin": "https://tienda.example.com"},
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "messages": [
    {
      "id": "lc_9f3a2b7c1d4e5f60",
      "from": "usr_77",
      "to": "ehconv_4k2m9q7x1p3v8w5z",
      "direction": "in",
      "type": "text",
      "status": "received",
      "body": "Necesito ayuda con mi pedido",
      "media": null,
      "sent_at": "2027-01-09T18:00:00.000Z",
      "edited": false,
      "deleted": false,
      "reply_to": null,
      "forwarded_from": null,
      "reactions": []
    }
  ],
  "next_after": "2027-01-09T18:00:00.000Z"
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `401` | [`invalid_live_chat_session`](/errors#invalid_live_chat_session) | The session token is missing, expired or replaced. [Refresh the session](/reference/live-chat#refresh-session). |
| `403` | [`live_chat_origin_not_allowed`](/errors#live_chat_origin_not_allowed) | The `Origin` is not in the widget list or does not match the session. |
| `429` | [`live_chat_rate_limit_exceeded`](/errors#live_chat_rate_limit_exceeded) | Too many requests. Wait `Retry-After` seconds. |
| `403` | [`live_chat_app_forbidden`](/errors#live_chat_app_forbidden) | The session user is not a member of that conversation. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Send to a conversation (app user) {#session-conversation-send}

<p class="endpoint"><span class="method post">POST</span><code>/v1/live-chat/sessions/current/conversations/{conversationId}/messages</code><span class="scope">Permission: visitor session</span></p>

Sends a message as the session user. The sender always comes from the session; it cannot be forged.

- Send `Authorization: Bearer` with the session `access_token` and the same `Origin` used to create it. A different origin answers `403 live_chat_origin_not_allowed`.

### Path parameters

| Field | Type | Description |
| --- | --- | --- |
| `conversationId` | string · **required** | Conversation `ehconv_…` ID. |

### Body

| Field | Type | Description |
| --- | --- | --- |
| `body` | string · optional | Text. Required when `type` is `text` (default). |
| `client_message_id` | string · **required** | Your unique message ID (8 to 128 characters). Repeating it does not duplicate the send. |
| `type` | string · optional | `text`, `image`, `video`, `audio`, `document` or `sticker`. Files carry `file_name`, `file_type` and `file_base64`. |
| `reply_to` | string · optional | ID of the message you quote. |
| `forwarded_from` | string · optional | Original message ID when forwarding. |

### Example

```bash
curl -X POST "https://api.easyhook.dev/v1/live-chat/sessions/current/conversations/ehconv_4k2m9q7x1p3v8w5z/messages" \
  -H "Authorization: Bearer $LIVE_CHAT_ACCESS_TOKEN" \
  -H "Origin: https://tienda.example.com" \
  -H "Content-Type: application/json" \
  -d '{
    "body": "¿Lo vemos mañana?",
    "client_message_id": "web_01JABCDEG"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/live-chat/sessions/current/conversations/ehconv_4k2m9q7x1p3v8w5z/messages", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.LIVE_CHAT_ACCESS_TOKEN}`,
    "Origin": "https://tienda.example.com",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "body": "¿Lo vemos mañana?",
    "client_message_id": "web_01JABCDEG"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/live-chat/sessions/current/conversations/ehconv_4k2m9q7x1p3v8w5z/messages",
    headers={"Authorization": f"Bearer {os.environ['LIVE_CHAT_ACCESS_TOKEN']}", "Origin": "https://tienda.example.com"},
    json={
        "body": "¿Lo vemos mañana?",
        "client_message_id": "web_01JABCDEG"
    },
)
print(response.status_code, response.json())
```

### Response `201`

```json
{
  "id": "lc_1a2b3c4d5e6f7a80",
  "status": "received"
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `401` | [`invalid_live_chat_session`](/errors#invalid_live_chat_session) | The session token is missing, expired or replaced. [Refresh the session](/reference/live-chat#refresh-session). |
| `403` | [`live_chat_origin_not_allowed`](/errors#live_chat_origin_not_allowed) | The `Origin` is not in the widget list or does not match the session. |
| `429` | [`live_chat_rate_limit_exceeded`](/errors#live_chat_rate_limit_exceeded) | Too many requests. Wait `Retry-After` seconds. |
| `403` | [`live_chat_app_forbidden`](/errors#live_chat_app_forbidden) | The session user is not a member of that conversation. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Actions in a conversation (app user) {#session-conversation-action}

<p class="endpoint"><span class="method post">POST</span><code>/v1/live-chat/sessions/current/conversations/{conversationId}/actions</code><span class="scope">Permission: visitor session</span></p>

The same actions as the visitor's, in an app conversation.

- Send `Authorization: Bearer` with the session `access_token` and the same `Origin` used to create it. A different origin answers `403 live_chat_origin_not_allowed`.

### Path parameters

| Field | Type | Description |
| --- | --- | --- |
| `conversationId` | string · **required** | Conversation `ehconv_…` ID. |

### Body

| Field | Type | Description |
| --- | --- | --- |
| `action` | string · **required** | `edit`, `delete`, `reaction`, `read` or `typing`. |
| `client_action_id` | string · **required** | Your unique action ID (8 to 128 characters). |
| `message_id` | string · optional | Required for `edit`, `delete` and `reaction`. |
| `body` | string · optional | New text for `edit`, up to 4,000 characters. |
| `emoji` | string · optional | For `reaction`; empty removes it. |
| `active` | boolean · optional | For `typing`: `true` when starting, `false` when stopping. |

### Example

```bash
curl -X POST "https://api.easyhook.dev/v1/live-chat/sessions/current/conversations/ehconv_4k2m9q7x1p3v8w5z/actions" \
  -H "Authorization: Bearer $LIVE_CHAT_ACCESS_TOKEN" \
  -H "Origin: https://tienda.example.com" \
  -H "Content-Type: application/json" \
  -d '{
    "action": "read",
    "client_action_id": "action_01JABCDEH"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/live-chat/sessions/current/conversations/ehconv_4k2m9q7x1p3v8w5z/actions", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.LIVE_CHAT_ACCESS_TOKEN}`,
    "Origin": "https://tienda.example.com",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "action": "read",
    "client_action_id": "action_01JABCDEH"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/live-chat/sessions/current/conversations/ehconv_4k2m9q7x1p3v8w5z/actions",
    headers={"Authorization": f"Bearer {os.environ['LIVE_CHAT_ACCESS_TOKEN']}", "Origin": "https://tienda.example.com"},
    json={
        "action": "read",
        "client_action_id": "action_01JABCDEH"
    },
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "ok": true,
  "action": "read"
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `401` | [`invalid_live_chat_session`](/errors#invalid_live_chat_session) | The session token is missing, expired or replaced. [Refresh the session](/reference/live-chat#refresh-session). |
| `403` | [`live_chat_origin_not_allowed`](/errors#live_chat_origin_not_allowed) | The `Origin` is not in the widget list or does not match the session. |
| `429` | [`live_chat_rate_limit_exceeded`](/errors#live_chat_rate_limit_exceeded) | Too many requests. Wait `Retry-After` seconds. |
| `403` | [`live_chat_app_forbidden`](/errors#live_chat_app_forbidden) | The session user is not a member of that conversation. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Conversation state (app user) {#session-conversation-state}

<p class="endpoint"><span class="method get">GET</span><code>/v1/live-chat/sessions/current/conversations/{conversationId}/state</code><span class="scope">Permission: visitor session</span></p>

Tells which members are typing.

- Send `Authorization: Bearer` with the session `access_token` and the same `Origin` used to create it. A different origin answers `403 live_chat_origin_not_allowed`.

### Path parameters

| Field | Type | Description |
| --- | --- | --- |
| `conversationId` | string · **required** | Conversation `ehconv_…` ID. |

### Example

```bash
curl "https://api.easyhook.dev/v1/live-chat/sessions/current/conversations/ehconv_4k2m9q7x1p3v8w5z/state" \
  -H "Authorization: Bearer $LIVE_CHAT_ACCESS_TOKEN" \
  -H "Origin: https://tienda.example.com"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/live-chat/sessions/current/conversations/ehconv_4k2m9q7x1p3v8w5z/state", {
  headers: {
    Authorization: `Bearer ${process.env.LIVE_CHAT_ACCESS_TOKEN}`,
    "Origin": "https://tienda.example.com",
  },
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.get(
    "https://api.easyhook.dev/v1/live-chat/sessions/current/conversations/ehconv_4k2m9q7x1p3v8w5z/state",
    headers={"Authorization": f"Bearer {os.environ['LIVE_CHAT_ACCESS_TOKEN']}", "Origin": "https://tienda.example.com"},
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "typing": [
    "usr_77"
  ]
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `401` | [`invalid_live_chat_session`](/errors#invalid_live_chat_session) | The session token is missing, expired or replaced. [Refresh the session](/reference/live-chat#refresh-session). |
| `403` | [`live_chat_origin_not_allowed`](/errors#live_chat_origin_not_allowed) | The `Origin` is not in the widget list or does not match the session. |
| `429` | [`live_chat_rate_limit_exceeded`](/errors#live_chat_rate_limit_exceeded) | Too many requests. Wait `Retry-After` seconds. |
| `403` | [`live_chat_app_forbidden`](/errors#live_chat_app_forbidden) | The session user is not a member of that conversation. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

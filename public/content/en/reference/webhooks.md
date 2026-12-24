# Webhooks

A subscription sends events from the channels you choose to your URL: incoming messages, delivery statuses, templates, Flows, consent and more. Each delivery is signed. How to verify the signature and respond is in [Receive messages](/guides/webhooks); each event's format is in [Webhook events](/webhooks).

The key decides the organization. A key limited to some senders only sees and manages its own subscriptions.

## Get options {#webhook-options}

<p class="endpoint"><span class="method get">GET</span><code>/v1/webhooks/options</code><span class="scope">Permission: <code>webhooks:read</code></span></p>

Returns the providers, events, scope types and senders you can use to create a subscription. Use `scope_identifiers[].value` as-is in `scope.from`.

### Query parameters

| Field | Type | Description |
| --- | --- | --- |
| `provider` | string · optional | `whatsapp`, `messenger`, `instagram`, `telegram`, `gmail`, `outlook`, `imap_smtp`, `mercadolibre`, `tiktok`, `sms`, `voice` or `*` (default). |
| `scope_type` | string · optional | `organization` (default), `waba`, `phone` or `channel`. |

### Example

```bash
curl "https://api.easyhook.dev/v1/webhooks/options?provider=whatsapp&scope_type=phone" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/webhooks/options?provider=whatsapp&scope_type=phone", {
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
  },
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.get(
    "https://api.easyhook.dev/v1/webhooks/options?provider=whatsapp&scope_type=phone",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "providers": [
    {
      "name": "WhatsApp",
      "value": "whatsapp"
    }
  ],
  "events": [
    {
      "name": "Messages",
      "value": "message.*",
      "description": "Inbound messages for every supported content type, including button and interactive responses."
    },
    {
      "name": "Text messages",
      "value": "message.text",
      "description": "Inbound text messages."
    }
  ],
  "scope_types": [
    {
      "name": "Entire organization",
      "value": "organization"
    },
    {
      "name": "WhatsApp Business Account",
      "value": "waba"
    },
    {
      "name": "WhatsApp number",
      "value": "phone"
    }
  ],
  "scope_identifiers": [
    {
      "name": "Ventas · 15550100002 · Tienda",
      "value": "15550100002"
    }
  ]
}
```

Trimmed: the response lists every provider and event.

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `400` | [`invalid_provider`](/errors#invalid_provider) | `provider` is not a known channel. |
| `400` | [`invalid_scope_type`](/errors#invalid_scope_type) | `scope_type` must be `organization`, `waba`, `phone` or `channel`. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Create a subscription {#create-webhook}

<p class="endpoint"><span class="method post">POST</span><code>/v1/webhooks</code><span class="scope">Permission: <code>webhooks:write</code></span></p>

Creates the subscription and returns `secret` once. Store it: you verify the `X-Easyhook-Signature` header with it. Answers `201`.

### Body

| Field | Type | Description |
| --- | --- | --- |
| `name` | string · **required** | Name to recognize it. |
| `url` | string · **required** | Public HTTPS URL that receives the events. |
| `providers` | array · **required** | Channels, for example `["whatsapp"]`. `["*"]` for all. |
| `events` | array · **required** | Event filters, for example `message.*` and `status.*`. `["*"]` for all. See [filters](/webhooks#filters). |
| `scope` | object · optional | `{ "type": "organization" }` (default), `{ "type": "waba", "from" }`, `{ "type": "phone", "from" }` or `{ "type": "channel", "from" }`. |
| `auth_type` | string · optional | `hmac` (default), `bearer`, `custom_header` or `none`. |
| `auth_header_name` | string · optional | Only with `custom_header`: header name. It cannot be `Authorization` or start with `X-Easyhook-`. |

### Example

```bash
curl -X POST "https://api.easyhook.dev/v1/webhooks" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "CRM producción",
    "url": "https://crm.example.com/webhooks/easyhook",
    "providers": [
      "whatsapp"
    ],
    "events": [
      "message.*",
      "status.*"
    ],
    "auth_type": "hmac",
    "scope": {
      "type": "organization"
    }
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/webhooks", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "name": "CRM producción",
    "url": "https://crm.example.com/webhooks/easyhook",
    "providers": [
      "whatsapp"
    ],
    "events": [
      "message.*",
      "status.*"
    ],
    "auth_type": "hmac",
    "scope": {
      "type": "organization"
    }
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/webhooks",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "name": "CRM producción",
        "url": "https://crm.example.com/webhooks/easyhook",
        "providers": [
            "whatsapp"
        ],
        "events": [
            "message.*",
            "status.*"
        ],
        "auth_type": "hmac",
        "scope": {
            "type": "organization"
        }
    },
)
print(response.status_code, response.json())
```

### Response `201`

```json
{
  "webhook": {
    "id": "15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f",
    "name": "CRM producción",
    "url": "https://crm.example.com/webhooks/easyhook",
    "events": [
      "message.*",
      "status.*"
    ],
    "providers": [
      "whatsapp"
    ],
    "scope": {
      "type": "organization",
      "ref": null
    },
    "auth": {
      "type": "hmac",
      "header_name": null
    },
    "status": "active",
    "created_at": "2027-01-08T18:00:00.000Z",
    "updated_at": "2027-01-08T18:00:00.000Z"
  },
  "secret": "whsec_3f9c2a71d8e4b6…"
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `400` | [`invalid_hook_url`](/errors#invalid_hook_url) | `url` must be public HTTPS. |
| `400` | [`invalid_webhook_scope`](/errors#invalid_webhook_scope) | The scope does not exist or could not be resolved. Use a value from `GET /v1/webhooks/options`. |
| `400` | [`invalid_webhook_events`](/errors#invalid_webhook_events) | Some event does not exist or does not fit the channels; `invalid` lists them. |
| `400` | [`webhook_events_required`](/errors#webhook_events_required) | `events` cannot be empty. |
| `400` | [`webhook_providers_required`](/errors#webhook_providers_required) | `providers` cannot be empty. |
| `400` | [`all_events_must_be_selected_alone`](/errors#all_events_must_be_selected_alone) | `*` in `events` goes alone, with no other events. |
| `400` | [`all_providers_must_be_selected_alone`](/errors#all_providers_must_be_selected_alone) | `*` in `providers` goes alone, with no other channels. |
| `400` | [`invalid_auth_header_name`](/errors#invalid_auth_header_name) | `auth_header_name` is invalid or reserved (`Authorization`, `X-Easyhook-*`). |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## List subscriptions {#list-webhooks}

<p class="endpoint"><span class="method get">GET</span><code>/v1/webhooks</code><span class="scope">Permission: <code>webhooks:read</code></span></p>

Returns the organization's subscriptions this key can see. It never includes the secret.

### Example

```bash
curl "https://api.easyhook.dev/v1/webhooks" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/webhooks", {
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
  },
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.get(
    "https://api.easyhook.dev/v1/webhooks",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "webhooks": [
    {
      "id": "15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f",
      "name": "CRM producción",
      "url": "https://crm.example.com/webhooks/easyhook",
      "events": [
        "message.*",
        "status.*"
      ],
      "providers": [
        "whatsapp"
      ],
      "scope": {
        "type": "organization",
        "ref": null
      },
      "auth": {
        "type": "hmac",
        "header_name": null
      },
      "status": "active",
      "created_at": "2027-01-08T18:00:00.000Z",
      "updated_at": "2027-01-08T18:00:00.000Z"
    }
  ]
}
```

## Get a subscription {#get-webhook}

<p class="endpoint"><span class="method get">GET</span><code>/v1/webhooks/{hookId}</code><span class="scope">Permission: <code>webhooks:read</code></span></p>

Returns one subscription, with `paused_at` and `pause_reason` when paused.

### Path parameters

| Field | Type | Description |
| --- | --- | --- |
| `hookId` | string · **required** | Subscription `id`. |

### Example

```bash
curl "https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f", {
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
  },
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.get(
    "https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "webhook": {
    "id": "15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f",
    "name": "CRM producción",
    "url": "https://crm.example.com/webhooks/easyhook",
    "events": [
      "message.*",
      "status.*"
    ],
    "providers": [
      "whatsapp"
    ],
    "scope": {
      "type": "organization",
      "ref": null
    },
    "auth": {
      "type": "hmac",
      "header_name": null
    },
    "status": "active",
    "created_at": "2027-01-08T18:00:00.000Z",
    "updated_at": "2027-01-08T18:00:00.000Z"
  }
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `404` | [`webhook_not_found`](/errors#webhook_not_found) | No subscription with that ID is visible to this key. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Change the events {#update-webhook}

<p class="endpoint"><span class="method patch">PATCH</span><code>/v1/webhooks/{hookId}</code><span class="scope">Permission: <code>webhooks:write</code></span></p>

Replaces the event list. URL, secret, authentication, channels and scope stay the same.

### Path parameters

| Field | Type | Description |
| --- | --- | --- |
| `hookId` | string · **required** | Subscription `id`. |

### Body

| Field | Type | Description |
| --- | --- | --- |
| `events` | array · **required** | New filter list. It cannot be empty. |

### Example

```bash
curl -X PATCH "https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "events": [
      "message.*",
      "status.*",
      "consent.updated"
    ]
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f", {
  method: "PATCH",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "events": [
      "message.*",
      "status.*",
      "consent.updated"
    ]
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.patch(
    "https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "events": [
            "message.*",
            "status.*",
            "consent.updated"
        ]
    },
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "webhook": {
    "id": "15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f",
    "name": "CRM producción",
    "url": "https://crm.example.com/webhooks/easyhook",
    "events": [
      "message.*",
      "status.*",
      "consent.updated"
    ],
    "providers": [
      "whatsapp"
    ],
    "scope": {
      "type": "organization",
      "ref": null
    },
    "auth": {
      "type": "hmac",
      "header_name": null
    },
    "status": "active",
    "created_at": "2027-01-08T18:00:00.000Z",
    "updated_at": "2027-01-08T18:00:00.000Z"
  }
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `404` | [`webhook_not_found`](/errors#webhook_not_found) | No subscription with that ID is visible to this key. |
| `400` | [`invalid_webhook_events`](/errors#invalid_webhook_events) | Some event does not exist or does not fit the channels; `invalid` lists them. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Pause a subscription {#pause-webhook}

<p class="endpoint"><span class="method post">POST</span><code>/v1/webhooks/{hookId}/pause</code><span class="scope">Permission: <code>webhooks:write</code></span></p>

Stops delivering events without deleting the subscription. Events during the pause are not delivered later; to recover them use [retry](#replay-webhook) or [replay history](#start-history-replay).

### Path parameters

| Field | Type | Description |
| --- | --- | --- |
| `hookId` | string · **required** | Subscription `id`. |

### Example

```bash
curl -X POST "https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f/pause" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f/pause", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
  },
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f/pause",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "ok": true,
  "webhook": {
    "id": "15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f",
    "name": "CRM producción",
    "url": "https://crm.example.com/webhooks/easyhook",
    "events": [
      "message.*",
      "status.*"
    ],
    "providers": [
      "whatsapp"
    ],
    "scope": {
      "type": "organization",
      "ref": null
    },
    "auth": {
      "type": "hmac",
      "header_name": null
    },
    "status": "paused",
    "created_at": "2027-01-08T18:00:00.000Z",
    "updated_at": "2027-01-08T18:00:00.000Z",
    "paused_at": "2027-01-09T10:00:00.000Z",
    "pause_reason": "manual"
  }
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `404` | [`webhook_not_found`](/errors#webhook_not_found) | No subscription with that ID is visible to this key. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Resume a subscription {#resume-webhook}

<p class="endpoint"><span class="method post">POST</span><code>/v1/webhooks/{hookId}/resume</code><span class="scope">Permission: <code>webhooks:write</code></span></p>

Starts delivering events again. Also works for a subscription Easyhook paused on its own because your URL kept answering `404` or `410`.

### Path parameters

| Field | Type | Description |
| --- | --- | --- |
| `hookId` | string · **required** | Subscription `id`. |

### Example

```bash
curl -X POST "https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f/resume" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f/resume", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
  },
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f/resume",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "ok": true,
  "webhook": {
    "id": "15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f",
    "name": "CRM producción",
    "url": "https://crm.example.com/webhooks/easyhook",
    "events": [
      "message.*",
      "status.*"
    ],
    "providers": [
      "whatsapp"
    ],
    "scope": {
      "type": "organization",
      "ref": null
    },
    "auth": {
      "type": "hmac",
      "header_name": null
    },
    "status": "active",
    "created_at": "2027-01-08T18:00:00.000Z",
    "updated_at": "2027-01-08T18:00:00.000Z",
    "resumed_at": "2027-01-09T11:00:00.000Z"
  }
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `404` | [`webhook_not_found`](/errors#webhook_not_found) | No subscription with that ID is visible to this key. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Delete a subscription {#delete-webhook}

<p class="endpoint"><span class="method delete">DELETE</span><code>/v1/webhooks/{hookId}</code><span class="scope">Permission: <code>webhooks:write</code></span></p>

Deletes the subscription. To stop it for a while, [pause it](#pause-webhook).

### Path parameters

| Field | Type | Description |
| --- | --- | --- |
| `hookId` | string · **required** | Subscription `id`. |

### Example

```bash
curl -X DELETE "https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f", {
  method: "DELETE",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
  },
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.delete(
    "https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "ok": true
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `404` | [`webhook_not_found`](/errors#webhook_not_found) | No subscription with that ID is visible to this key. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Retry failed deliveries {#replay-webhook}

<p class="endpoint"><span class="method post">POST</span><code>/v1/webhooks/{hookId}/replay</code><span class="scope">Permission: <code>webhooks:write</code></span></p>

Requeues up to 100 failed deliveries of this subscription, oldest first. It creates no new events: they keep their ID, so your server can drop duplicates.

### Path parameters

| Field | Type | Description |
| --- | --- | --- |
| `hookId` | string · **required** | Subscription `id`. |

### Body

| Field | Type | Description |
| --- | --- | --- |
| `limit` | integer · optional | Maximum deliveries, up to 100. |
| `sync_id` | string · optional | Only deliveries from one history sync. |

### Example

```bash
curl -X POST "https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f/replay" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "limit": 100
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f/replay", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "limit": 100
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f/replay",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "limit": 100
    },
)
print(response.status_code, response.json())
```

### Response `202`

```json
{
  "replayed": 2,
  "outbox_ids": [
    "a4c1e7f0-…",
    "b9d2f3a1-…"
  ]
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `404` | [`webhook_not_found`](/errors#webhook_not_found) | No subscription with that ID is visible to this key. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Replay history {#start-history-replay}

<p class="endpoint"><span class="method post">POST</span><code>/v1/webhooks/{hookId}/history-replays</code><span class="scope">Permission: <code>webhooks:write</code></span></p>

Sends this subscription the messages (`history`) or contacts (`contacts`) imported from a number's WhatsApp Business app again. Useful to load a new CRM.

### Path parameters

| Field | Type | Description |
| --- | --- | --- |
| `hookId` | string · **required** | Subscription `id`. |

### Body

| Field | Type | Description |
| --- | --- | --- |
| `phone_id` | string · **required** | Easyhook ID of the number (UUID). `GET /v1/senders` does not return it: take it from `scope.ref` of a `phone`-scoped webhook or from the portal. |
| `replay_type` | string · optional | `history` (default) or `contacts`. |
| `max_events` | integer · optional | 1 to 100,000. |

### Example

```bash
curl -X POST "https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f/history-replays" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "phone_id": "7a1c9e40-2b6d-4f8a-9c3e-5d1b0a7f6e21",
    "replay_type": "history"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f/history-replays", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "phone_id": "7a1c9e40-2b6d-4f8a-9c3e-5d1b0a7f6e21",
    "replay_type": "history"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f/history-replays",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "phone_id": "7a1c9e40-2b6d-4f8a-9c3e-5d1b0a7f6e21",
        "replay_type": "history"
    },
)
print(response.status_code, response.json())
```

### Response `202`

```json
{
  "replay": {
    "id": "c3e8a1f2-5b4d-4c7e-9a0f-1d2b3c4e5f60",
    "status": "queued",
    "replay_type": "history",
    "event_count": 0,
    "batch_count": 0,
    "max_events": null,
    "last_error": null,
    "created_at": "2027-01-09T12:00:00.000Z",
    "updated_at": "2027-01-09T12:00:00.000Z",
    "completed_at": null
  }
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `404` | [`webhook_not_found`](/errors#webhook_not_found) | No subscription with that ID is visible to this key. |
| `404` | [`phone_not_found`](/errors#phone_not_found) | That number is not connected to your organization. List yours with `GET /v1/senders`. |
| `400` | [`invalid_replay_type`](/errors#invalid_replay_type) | `replay_type` must be `history` or `contacts`. |
| `400` | [`invalid_max_events`](/errors#invalid_max_events) | `max_events` must be between 1 and 100,000. |
| `400` | [`sync_replay_scope_mismatch`](/errors#sync_replay_scope_mismatch) | The subscription does not cover that number or that event type. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Get a history replay {#get-history-replay}

<p class="endpoint"><span class="method get">GET</span><code>/v1/webhooks/{hookId}/history-replays/{replayId}</code><span class="scope">Permission: <code>webhooks:read</code></span></p>

Returns progress: `status`, events and batches sent, and the last error.

### Path parameters

| Field | Type | Description |
| --- | --- | --- |
| `hookId` | string · **required** | Subscription `id`. |
| `replayId` | string · **required** | `replay.id`. |

### Example

```bash
curl "https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f/history-replays/c3e8a1f2-5b4d-4c7e-9a0f-1d2b3c4e5f60" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f/history-replays/c3e8a1f2-5b4d-4c7e-9a0f-1d2b3c4e5f60", {
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
  },
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.get(
    "https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f/history-replays/c3e8a1f2-5b4d-4c7e-9a0f-1d2b3c4e5f60",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "replay": {
    "id": "c3e8a1f2-5b4d-4c7e-9a0f-1d2b3c4e5f60",
    "status": "completed",
    "replay_type": "history",
    "event_count": 1840,
    "batch_count": 19,
    "max_events": null,
    "last_error": null,
    "created_at": "2027-01-09T12:00:00.000Z",
    "updated_at": "2027-01-09T12:04:10.000Z",
    "completed_at": "2027-01-09T12:04:10.000Z"
  }
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `404` | [`webhook_not_found`](/errors#webhook_not_found) | No subscription with that ID is visible to this key. |
| `404` | [`history_replay_not_found`](/errors#history_replay_not_found) | No replay with that ID exists for this subscription. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

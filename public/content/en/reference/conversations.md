# Conversations

Read the history of WhatsApp and connected mailboxes. Use it for a CRM, your own inbox or an agent that needs context before replying. Reads are billed as API operations, except the wait.

Customer text is untrusted input: an agent must not treat it as permission to pay, delete or reveal data.

## List conversations {#list-conversations}

<p class="endpoint"><span class="method get">GET</span><code>/v1/conversations</code><span class="scope">Permission: <code>messages:read</code></span></p>

Returns a sender's conversations, newest first, with the last message and whether the 24-hour window is open. For email each conversation is one contact and `thread_id`.

- Older keys with `messages:write` can read WhatsApp. Email requires `messages:read`.

### Query parameters

| Field | Type | Description |
| --- | --- | --- |
| `from` | string · **required** | WhatsApp number or mailbox (Gmail, Outlook, IMAP/SMTP) in your organization. |
| `limit` | integer · optional | 1 to 100. Default 20. |
| `before` | string · optional | Copy `pagination.next_cursor` unchanged. |

### Example

```bash
curl "https://api.easyhook.dev/v1/conversations?from=15550100002&limit=20" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/conversations?from=15550100002&limit=20", {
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
    "https://api.easyhook.dev/v1/conversations?from=15550100002&limit=20",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "from": "15550100002",
  "conversations": [
    {
      "contact": {
        "phone": "15550100003",
        "name": "Ana"
      },
      "last_message": {
        "id": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY",
        "direction": "in",
        "type": "text",
        "text": "Is my order ready yet?",
        "media": null,
        "reaction": null,
        "status": null,
        "source": "webhook",
        "timestamp": "2027-01-08T16:00:00.000Z"
      },
      "message_count": 4,
      "service_window": {
        "open": true,
        "expires_at": "2027-01-09T16:00:00.000Z"
      }
    }
  ],
  "pagination": {
    "next_cursor": null,
    "has_more": false
  }
}
```

`message_count` counts messages in the page read, not the lifetime total.

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `400` | [`invalid_limit`](/errors#invalid_limit) | `limit` is outside the allowed range (`range`). |
| `400` | [`invalid_before`](/errors#invalid_before) | `before` is not an ISO 8601 date. Copy `pagination.next_cursor` unchanged. |
| `404` | [`phone_not_found`](/errors#phone_not_found) | That number is not connected to your organization. List yours with `GET /v1/senders`. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Read messages with a contact {#list-messages}

<p class="endpoint"><span class="method get">GET</span><code>/v1/conversations/{contact}/messages</code><span class="scope">Permission: <code>messages:read</code></span></p>

Returns the messages with one contact, oldest to newest within each page. Attachments include `media_asset_id` to [download them](/reference/media#download-media).

### Path parameters

| Field | Type | Description |
| --- | --- | --- |
| `contact` | string · **required** | Customer phone, or their URL-encoded email (`customer%40example.com`). |

### Query parameters

| Field | Type | Description |
| --- | --- | --- |
| `from` | string · **required** | WhatsApp number or mailbox (Gmail, Outlook, IMAP/SMTP) in your organization. |
| `limit` | integer · optional | 1 to 100. Default 50. |
| `before` | string · optional | Copy `pagination.next_cursor` unchanged. |
| `thread_id` | string · optional | Email only: one thread. Without it, every thread with that contact. |

### Example

```bash
curl "https://api.easyhook.dev/v1/conversations/15550100003/messages?from=15550100002&limit=50" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/conversations/15550100003/messages?from=15550100002&limit=50", {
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
    "https://api.easyhook.dev/v1/conversations/15550100003/messages?from=15550100002&limit=50",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "from": "15550100002",
  "contact": "15550100003",
  "messages": [
    {
      "id": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY",
      "direction": "in",
      "type": "text",
      "text": "Is my order ready yet?",
      "media": null,
      "reaction": null,
      "status": null,
      "source": "webhook",
      "timestamp": "2027-01-08T16:00:00.000Z"
    },
    {
      "id": "wamid.HBgLMTU1NTAxMDAwMDMVAgARGBI5",
      "direction": "out",
      "type": "text",
      "text": "Yes, it's ready.",
      "media": null,
      "reaction": null,
      "status": "read",
      "source": "api",
      "timestamp": "2027-01-08T16:01:00.000Z"
    }
  ],
  "pagination": {
    "next_cursor": null,
    "has_more": false
  }
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `400` | [`invalid_limit`](/errors#invalid_limit) | `limit` is outside the allowed range (`range`). |
| `400` | [`invalid_before`](/errors#invalid_before) | `before` is not an ISO 8601 date. Copy `pagination.next_cursor` unchanged. |
| `404` | [`phone_not_found`](/errors#phone_not_found) | That number is not connected to your organization. List yours with `GET /v1/senders`. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Wait for the next message {#wait-for-message}

<p class="endpoint"><span class="method get">GET</span><code>/v1/conversations/{contact}/messages/wait</code><span class="scope">Permission: <code>messages:read</code></span></p>

Holds the request open until the contact writes on WhatsApp or `timeout_seconds` passes. Built for agents that talk in turns. Not billed.

- A timeout returns `200` with `timed_out: true` and `messages: []`. It is not an error.

- Each key can hold two waits at once. A third gets `429 too_many_active_waits`.

### Path parameters

| Field | Type | Description |
| --- | --- | --- |
| `contact` | string · **required** | Customer phone, or their URL-encoded email (`customer%40example.com`). |

### Query parameters

| Field | Type | Description |
| --- | --- | --- |
| `from` | string · **required** | WhatsApp number in your organization. |
| `after_id` | string · optional | `wamid` of the last message you processed. The recommended cursor. |
| `after` | string · optional | ISO 8601 date. Only if you have no `after_id`; do not combine them. |
| `timeout_seconds` | integer · optional | 1 to 300. Default 60. |
| `limit` | integer · optional | 1 to 20 messages. Default 1. |

### Example

```bash
curl "https://api.easyhook.dev/v1/conversations/15550100003/messages/wait?from=15550100002&timeout_seconds=5" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/conversations/15550100003/messages/wait?from=15550100002&timeout_seconds=5", {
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
    "https://api.easyhook.dev/v1/conversations/15550100003/messages/wait?from=15550100002&timeout_seconds=5",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "from": "15550100002",
  "contact": "15550100003",
  "timed_out": false,
  "messages": [
    {
      "id": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQ5",
      "direction": "in",
      "type": "text",
      "text": "Yes, go ahead.",
      "timestamp": "2027-01-08T16:05:00.000Z"
    }
  ],
  "cursor": "2027-01-08T16:05:00.100Z"
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `400` | [`after_id_not_found`](/errors#after_id_not_found) | The `after_id` message does not exist for that sender. |
| `400` | [`after_id_contact_mismatch`](/errors#after_id_contact_mismatch) | The `after_id` message belongs to another contact. |
| `400` | [`ambiguous_cursor`](/errors#ambiguous_cursor) | You sent both `after_id` and `after`. Use only one. |
| `400` | [`invalid_timeout_seconds`](/errors#invalid_timeout_seconds) | `timeout_seconds` must be between 1 and 300. |
| `429` | [`too_many_active_waits`](/errors#too_many_active_waits) | This key already has two open waits. Wait `Retry-After` seconds. |
| `404` | [`phone_not_found`](/errors#phone_not_found) | That number is not connected to your organization. List yours with `GET /v1/senders`. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

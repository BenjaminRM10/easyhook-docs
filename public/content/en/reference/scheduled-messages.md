# Scheduled messages

To schedule, send `at` in [Send a text](/reference/messages#send-text), [media](/reference/messages#send-media) or [a template](/reference/messages#send-template). The API answers `202` with `scheduled_message.id`. Use that ID to check or cancel. The walkthrough is in [Schedule messages](/guides/scheduling).

## Get a scheduled message {#get-scheduled-message}

<p class="endpoint"><span class="method get">GET</span><code>/v1/scheduled-messages/{scheduledMessageId}</code><span class="scope">Permission: <code>messages:read</code></span></p>

Returns the send status: `scheduled`, `processing`, `sent`, `failed` or `cancelled`. An expired send ends `failed` with `error.code: "scheduled_message_expired"`. Once sent, `message_id` holds the `wamid` and `provider_status` follows delivery.

- If it failed, `error.fallback_allowed: true` means it is safe to send a template instead. With `delivery_state: "unknown"` do not: the message may have arrived.

- Older keys with `messages:write` can also read it.

### Path parameters

| Field | Type | Description |
| --- | --- | --- |
| `scheduledMessageId` | string · **required** | `scheduled_message.id` returned by the send. |

### Example

```bash
curl "https://api.easyhook.dev/v1/scheduled-messages/8d4f2b6a-3e1c-4a7d-9f50-6c2b8e1a0d37" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/scheduled-messages/8d4f2b6a-3e1c-4a7d-9f50-6c2b8e1a0d37", {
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
    "https://api.easyhook.dev/v1/scheduled-messages/8d4f2b6a-3e1c-4a7d-9f50-6c2b8e1a0d37",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "scheduled_message": {
    "id": "8d4f2b6a-3e1c-4a7d-9f50-6c2b8e1a0d37",
    "client_reference": "appointment-reminder-311",
    "kind": "whatsapp_template",
    "status": "sent",
    "scheduled_at": "2027-01-09T15:00:00.000Z",
    "expires_at": "2027-01-09T15:30:00.000Z",
    "attempt_count": 0,
    "message_id": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY",
    "provider_status": "delivered",
    "provider_status_at": "2027-01-09T15:00:03.000Z",
    "sent_at": "2027-01-09T15:00:01.000Z",
    "created_at": "2027-01-08T18:00:00.000Z",
    "updated_at": "2027-01-09T15:00:03.000Z"
  }
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `404` | [`scheduled_message_not_found`](/errors#scheduled_message_not_found) | No scheduled message with that ID exists in your organization. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Cancel a scheduled message {#cancel-scheduled-message}

<p class="endpoint"><span class="method delete">DELETE</span><code>/v1/scheduled-messages/{scheduledMessageId}</code><span class="scope">Permission: <code>messages:write</code></span></p>

Cancels a send still in `scheduled`. Once processing starts it can no longer be cancelled.

### Path parameters

| Field | Type | Description |
| --- | --- | --- |
| `scheduledMessageId` | string · **required** | `scheduled_message.id` returned by the send. |

### Example

```bash
curl -X DELETE "https://api.easyhook.dev/v1/scheduled-messages/8d4f2b6a-3e1c-4a7d-9f50-6c2b8e1a0d37" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/scheduled-messages/8d4f2b6a-3e1c-4a7d-9f50-6c2b8e1a0d37", {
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
    "https://api.easyhook.dev/v1/scheduled-messages/8d4f2b6a-3e1c-4a7d-9f50-6c2b8e1a0d37",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "ok": true,
  "scheduled_message": {
    "id": "8d4f2b6a-3e1c-4a7d-9f50-6c2b8e1a0d37",
    "status": "cancelled"
  }
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `404` | [`scheduled_message_not_found`](/errors#scheduled_message_not_found) | No scheduled message with that ID exists in your organization. |
| `409` | [`scheduled_message_not_cancellable`](/errors#scheduled_message_not_cancellable) | The send already started, was sent, failed or was cancelled. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

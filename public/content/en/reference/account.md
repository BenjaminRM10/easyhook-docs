# Account and senders

A sender is each number or channel connected to your organization: a WhatsApp number, a Messenger page, a Gmail mailbox. Its `account_id` or number is what you send in `from`.

## Check the key {#get-me}

<p class="endpoint"><span class="method get">GET</span><code>/v1/me</code><span class="scope">Permission: any valid key</span></p>

Returns the key's organization, ID and permissions. If the key is limited to some senders, it includes `allowed_numbers` and `allowed_channel_ids`. Not billed.

### Example

```bash
curl "https://api.easyhook.dev/v1/me" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/me", {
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
    "https://api.easyhook.dev/v1/me",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "ok": true,
  "tenant_id": "00000000-0000-4000-8000-000000000001",
  "api_key_id": "a1b2c3d4-0000-4000-8000-00000000000a",
  "scopes": [
    "messages:read",
    "messages:write",
    "webhooks:read",
    "webhooks:write"
  ]
}
```

## List senders {#list-senders}

<p class="endpoint"><span class="method get">GET</span><code>/v1/senders</code><span class="scope">Permission: any valid key</span></p>

Returns the numbers and channels this key can use, with their health. On WhatsApp, `account_id` is Meta's Phone Number ID and `address` is the number; both work as `from`.

### Example

```bash
curl "https://api.easyhook.dev/v1/senders" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/senders", {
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
    "https://api.easyhook.dev/v1/senders",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "senders": [
    {
      "provider": "whatsapp",
      "account_id": "109876543210987",
      "name": "Ventas",
      "address": "15550100002",
      "health": {
        "status": "connected",
        "action_required": false,
        "checked_at": "2027-01-09T09:00:00.000Z",
        "code": null,
        "message": null
      }
    },
    {
      "provider": "gmail",
      "account_id": "ventas@example.com",
      "name": "ventas@example.com",
      "address": null,
      "health": {
        "status": "connected",
        "action_required": false,
        "checked_at": "2027-01-09T09:00:00.000Z",
        "code": null,
        "message": null
      }
    }
  ]
}
```

## Get a sender's health {#sender-health}

<p class="endpoint"><span class="method get">GET</span><code>/v1/senders/{accountId}/health</code><span class="scope">Permission: any valid key</span></p>

Returns the last known state: `connected`, `unreachable`, `reauthorization_required` or `unknown`. With `reauthorization_required`, `action_required` is `true`: someone must reconnect in the portal. It is advisory: it does not confirm deliveries.

### Path parameters

| Field | Type | Description |
| --- | --- | --- |
| `accountId` | string · **required** | `account_id` from `GET /v1/senders`. On WhatsApp the number works too. |

### Example

```bash
curl "https://api.easyhook.dev/v1/senders/15550100002/health" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/senders/15550100002/health", {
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
    "https://api.easyhook.dev/v1/senders/15550100002/health",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "provider": "whatsapp",
  "account_id": "109876543210987",
  "name": "Ventas",
  "address": "15550100002",
  "health": {
    "status": "connected",
    "action_required": false,
    "checked_at": "2027-01-09T09:00:00.000Z",
    "code": null,
    "message": null
  }
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `404` | [`sender_not_found`](/errors#sender_not_found) | No sender with that `account_id` exists in your organization. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Disconnect a sender {#disconnect-sender}

<p class="endpoint"><span class="method delete">DELETE</span><code>/v1/senders/{accountId}</code><span class="scope">Permission: <code>onboarding:write</code></span></p>

Disconnects the number or channel from your organization. Stored messages are kept. If it was already disconnected it answers `already_disconnected: true`.

- Without `onboarding:write`, this route answers `401 missing_required_scope`. Older keys with `messages:write` still work.

### Path parameters

| Field | Type | Description |
| --- | --- | --- |
| `accountId` | string · **required** | `account_id` from `GET /v1/senders`. On WhatsApp the number works too. |

### Example

```bash
curl -X DELETE "https://api.easyhook.dev/v1/senders/1784140173180435" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/senders/1784140173180435", {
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
    "https://api.easyhook.dev/v1/senders/1784140173180435",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "ok": true,
  "provider": "messenger",
  "account_id": "1784140173180435",
  "disconnected": true,
  "secret_removed": true
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `409` | [`ambiguous_sender`](/errors#ambiguous_sender) | The same `from` exists on several channels. Retry with `channel` set to one of `available_channels`. |
| `502` | [`channel_disconnect_failed`](/errors#channel_disconnect_failed) | The channel could not be disconnected. Retry. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Save a contact's name {#upsert-contact}

<p class="endpoint"><span class="method put">PUT</span><code>/v1/contacts</code><span class="scope">Permission: <code>messages:write</code></span></p>

Creates or updates a WhatsApp contact's name in Easyhook. A change emits `contact.updated`; repeating the same value does nothing. Meta does not allow writing to the WhatsApp Business app address book: `target: "provider"` answers `422 provider_contact_write_unsupported`.

### Body

| Field | Type | Description |
| --- | --- | --- |
| `from` | string · **required** | WhatsApp number in your organization. |
| `contact` | string · **required** | Contact phone or BSUID. |
| `target` | string · **required** | `easyhook`. |
| `full_name` | string · optional | Full name, up to 200 characters. Send this, `preferred_name` or both. |
| `preferred_name` | string · optional | What they prefer to be called. |

### Example

```bash
curl -X PUT "https://api.easyhook.dev/v1/contacts" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Idempotency-Key: crm-contacto-15550100003-v2" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "contact": "15550100003",
    "target": "easyhook",
    "full_name": "Ana García",
    "preferred_name": "Ana"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/contacts", {
  method: "PUT",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Idempotency-Key": "crm-contacto-15550100003-v2",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "15550100002",
    "contact": "15550100003",
    "target": "easyhook",
    "full_name": "Ana García",
    "preferred_name": "Ana"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.put(
    "https://api.easyhook.dev/v1/contacts",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}", "Idempotency-Key": "crm-contacto-15550100003-v2"},
    json={
        "from": "15550100002",
        "contact": "15550100003",
        "target": "easyhook",
        "full_name": "Ana García",
        "preferred_name": "Ana"
    },
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "ok": true,
  "changed": true,
  "target": "easyhook",
  "provider_contact_book_updated": false,
  "account": {
    "id": "109876543210987",
    "phone": "15550100002"
  },
  "contact": {
    "id": "15550100003",
    "phone": "15550100003",
    "user_id": null,
    "full_name": "Ana García",
    "preferred_name": "Ana",
    "name": "Ana",
    "updated_at": "2027-01-09T18:30:00.000Z"
  }
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `400` | [`invalid_target`](/errors#invalid_target) | `target` must be `easyhook` or `provider`. |
| `400` | [`contact_name_too_long`](/errors#contact_name_too_long) | The name exceeds 200 characters. |
| `422` | [`provider_contact_write_unsupported`](/errors#provider_contact_write_unsupported) | Meta does not allow writing to the WhatsApp Business app address book. Use `target: "easyhook"`. |
| `404` | [`phone_not_found`](/errors#phone_not_found) | That number is not connected to your organization. List yours with `GET /v1/senders`. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

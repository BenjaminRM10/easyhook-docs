# Flows

A Flow is a multi-screen form inside WhatsApp: surveys, bookings, sign-ups. It lives in the WhatsApp Business account. To send one to a customer use [Send a Flow](/reference/messages#send-flow). Each answer is stored and delivered by webhook as `flow.submitted`.

## List Flows {#list-flows}

<p class="endpoint"><span class="method get">GET</span><code>/v1/flows</code><span class="scope">Permission: <code>flows:read</code></span></p>

Returns the Flows of `from`'s WhatsApp Business account.

### Query parameters

| Field | Type | Description |
| --- | --- | --- |
| `from` | string · **required** | WhatsApp number in your organization. `phone_id` or `waba_id` also work. |

### Example

```bash
curl "https://api.easyhook.dev/v1/flows?from=15550100002" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/flows?from=15550100002", {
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
    "https://api.easyhook.dev/v1/flows?from=15550100002",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "flows": [
    {
      "id": "9b7c2f0e-1d4a-4c55-8e2b-6a3f1c9d0e72",
      "flow_id": "1187654321098765",
      "name": "encuesta_servicio",
      "status": "PUBLISHED",
      "categories": [
        "SURVEY"
      ],
      "data": {},
      "synced_at": "2027-01-08T15:00:00.000Z",
      "created_at": "2027-01-02T18:00:00.000Z",
      "updated_at": "2027-01-08T15:00:00.000Z"
    }
  ]
}
```

`id` is local; `flow_id` is Meta's ID.

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `404` | [`phone_not_found`](/errors#phone_not_found) | That number is not connected to your organization. List yours with `GET /v1/senders`. |
| `404` | [`waba_not_found`](/errors#waba_not_found) | That WhatsApp Business account does not belong to your organization. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Sync with Meta {#sync-flows}

<p class="endpoint"><span class="method post">POST</span><code>/v1/flows/sync</code><span class="scope">Permission: <code>flows:write</code></span></p>

Pulls the account's Flows from Meta and refreshes the local copies.

### Body

| Field | Type | Description |
| --- | --- | --- |
| `from` | string · **required** | WhatsApp number in your organization. `phone_id` or `waba_id` also work. |

### Example

```bash
curl -X POST "https://api.easyhook.dev/v1/flows/sync" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/flows/sync", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "15550100002"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/flows/sync",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "15550100002"
    },
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "ok": true,
  "count": 2
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `404` | [`phone_not_found`](/errors#phone_not_found) | That number is not connected to your organization. List yours with `GET /v1/senders`. |
| `404` | [`waba_not_found`](/errors#waba_not_found) | That WhatsApp Business account does not belong to your organization. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Create a Flow {#create-flow}

<p class="endpoint"><span class="method post">POST</span><code>/v1/flows</code><span class="scope">Permission: <code>flows:write</code></span></p>

Creates the Flow in Meta as a draft (`DRAFT`). [Publish it](#publish-flow) before sending.

### Body

| Field | Type | Description |
| --- | --- | --- |
| `from` | string · **required** | WhatsApp number in your organization. `phone_id` or `waba_id` also work. |
| `name` | string · **required** | Flow name in Meta. |
| `categories` | array · **required** | Meta categories: `SIGN_UP`, `SIGN_IN`, `APPOINTMENT_BOOKING`, `LEAD_GENERATION`, `CONTACT_US`, `CUSTOMER_SUPPORT`, `SURVEY` or `OTHER`. |
| `flow_json` | object · optional | Flow definition (screens and fields) in Meta's format. |
| `endpoint_uri` | string · optional | Data-exchange URL, only if the Flow calls your server. |

### Example

```bash
curl -X POST "https://api.easyhook.dev/v1/flows" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "name": "encuesta_servicio",
    "categories": [
      "SURVEY"
    ]
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/flows", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "15550100002",
    "name": "encuesta_servicio",
    "categories": [
      "SURVEY"
    ]
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/flows",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "15550100002",
        "name": "encuesta_servicio",
        "categories": [
            "SURVEY"
        ]
    },
)
print(response.status_code, response.json())
```

### Response `201`

```json
{
  "ok": true,
  "flow_id": "1187654321098765",
  "status": "DRAFT"
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `404` | [`waba_not_found`](/errors#waba_not_found) | That WhatsApp Business account does not belong to your organization. |
| `502` | [`meta_flow_create_failed`](/errors#meta_flow_create_failed) | Meta rejected the Flow creation; `meta` has the details. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Publish a Flow {#publish-flow}

<p class="endpoint"><span class="method post">POST</span><code>/v1/flows/{flowId}/publish</code><span class="scope">Permission: <code>flows:write</code></span></p>

Publishes the Flow in Meta. A published Flow can no longer be edited or deleted.

### Path parameters

| Field | Type | Description |
| --- | --- | --- |
| `flowId` | string · **required** | Local `id` returned by [List Flows](#list-flows). |

### Body

| Field | Type | Description |
| --- | --- | --- |
| `from` | string · **required** | WhatsApp number in your organization. `phone_id` or `waba_id` also work. |

### Example

```bash
curl -X POST "https://api.easyhook.dev/v1/flows/9b7c2f0e-1d4a-4c55-8e2b-6a3f1c9d0e72/publish" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/flows/9b7c2f0e-1d4a-4c55-8e2b-6a3f1c9d0e72/publish", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "15550100002"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/flows/9b7c2f0e-1d4a-4c55-8e2b-6a3f1c9d0e72/publish",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "15550100002"
    },
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "ok": true,
  "flow_id": "1187654321098765",
  "published": true
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `404` | [`flow_not_found`](/errors#flow_not_found) | No Flow with that ID exists in the `from` account. |
| `502` | [`meta_flow_publish_failed`](/errors#meta_flow_publish_failed) | Meta rejected publishing; `meta` has the details (for example, JSON errors). |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Delete a Flow {#delete-flow}

<p class="endpoint"><span class="method delete">DELETE</span><code>/v1/flows/{flowId}</code><span class="scope">Permission: <code>flows:write</code></span></p>

Deletes a draft Flow in Meta and in Easyhook. Meta does not allow deleting published ones.

### Path parameters

| Field | Type | Description |
| --- | --- | --- |
| `flowId` | string · **required** | Local `id` returned by [List Flows](#list-flows). |

### Query parameters

| Field | Type | Description |
| --- | --- | --- |
| `from` | string · **required** | WhatsApp number in your organization. `phone_id` or `waba_id` also work. |

### Example

```bash
curl -X DELETE "https://api.easyhook.dev/v1/flows/9b7c2f0e-1d4a-4c55-8e2b-6a3f1c9d0e72?from=15550100002" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/flows/9b7c2f0e-1d4a-4c55-8e2b-6a3f1c9d0e72?from=15550100002", {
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
    "https://api.easyhook.dev/v1/flows/9b7c2f0e-1d4a-4c55-8e2b-6a3f1c9d0e72?from=15550100002",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "ok": true,
  "flow_id": "1187654321098765",
  "deleted": true,
  "local_deleted": true
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `404` | [`flow_not_found`](/errors#flow_not_found) | No Flow with that ID exists in the `from` account. |
| `409` | [`flow_delete_only_draft`](/errors#flow_delete_only_draft) | Meta only allows deleting draft Flows. |
| `502` | [`meta_flow_delete_failed`](/errors#meta_flow_delete_failed) | Meta rejected the deletion; `meta` has the details. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## List submissions {#list-flow-submissions}

<p class="endpoint"><span class="method get">GET</span><code>/v1/flows/{flowId}/submissions</code><span class="scope">Permission: <code>flows:read</code></span></p>

Returns the stored answers of a Flow. `flow_token` is the one you sent with it.

### Path parameters

| Field | Type | Description |
| --- | --- | --- |
| `flowId` | string · **required** | Local `id` returned by [List Flows](#list-flows). |

### Query parameters

| Field | Type | Description |
| --- | --- | --- |
| `from` | string · **required** | WhatsApp number in your organization. `phone_id` or `waba_id` also work. |

### Example

```bash
curl "https://api.easyhook.dev/v1/flows/9b7c2f0e-1d4a-4c55-8e2b-6a3f1c9d0e72/submissions?from=15550100002" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/flows/9b7c2f0e-1d4a-4c55-8e2b-6a3f1c9d0e72/submissions?from=15550100002", {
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
    "https://api.easyhook.dev/v1/flows/9b7c2f0e-1d4a-4c55-8e2b-6a3f1c9d0e72/submissions?from=15550100002",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "submissions": [
    {
      "id": "5d3e9a71-2c4b-4e8f-a1d6-7b0c9e2f4a13",
      "flow_token": "pedido-A-1024",
      "contact_wa_id": "15550100003",
      "action": "complete",
      "screen": "GRACIAS",
      "data": {
        "calificacion": "5"
      },
      "created_at": "2027-01-08T20:00:00.000Z"
    }
  ]
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `404` | [`phone_not_found`](/errors#phone_not_found) | That number is not connected to your organization. List yours with `GET /v1/senders`. |
| `404` | [`flow_not_found`](/errors#flow_not_found) | No Flow with that ID exists in the `from` account. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

# Consent

Easyhook stores whether each contact accepted (`opt_in`) or declined (`opt_out`) service and marketing messages. With an opt-out, templates are blocked with `recipient_opted_out`. You can record consent you already collected on your site or CRM, or use Easyhook's Flows to ask for it inside WhatsApp. The walkthrough is in [Consent](/guides/consent).

Easyhook's record is an operational safeguard. Collecting valid permission is still your organization's responsibility.

## Record consent {#record-consent}

<p class="endpoint"><span class="method post">POST</span><code>/v1/consent</code><span class="scope">Permission: <code>messages:write</code> or <code>telephony:write</code></span></p>

Stores an opt-in or opt-out you obtained outside Easyhook. An `opt_in` needs `evidence`: what the person accepted and when. For call consent use `channel: "voice"` and the `telephony:write` permission.

### Body

| Field | Type | Description |
| --- | --- | --- |
| `from` | string · **required** | WhatsApp number in your organization. Consent is stored per WhatsApp Business account and never shared across accounts. `phone_id` or `waba_id` also work. |
| `to` | string · **required** | Contact phone or BSUID. |
| `scope` | string · **required** | `service` or `marketing`. Any other value returns `missing_required_fields`. |
| `status` | string · **required** | `opt_in`, `opt_out` or `pending_opt_out`. |
| `evidence` | object · optional | Required with `opt_in`. For example, form version, URL and time. |
| `source` | string · optional | Where it came from, for example `customer_form`. |
| `captured_at` | string · optional | When you obtained it (ISO 8601). |
| `channel` | string · optional | `voice` for call consent. Defaults to WhatsApp. |

### Example

```bash
curl -X POST "https://api.easyhook.dev/v1/consent" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "to": "15550100003",
    "scope": "marketing",
    "status": "opt_in",
    "source": "customer_form",
    "evidence": {
      "form": "registro-tienda-v3",
      "url": "https://example.com/registro",
      "accepted_at": "2027-01-08T18:00:00.000Z"
    }
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/consent", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "15550100002",
    "to": "15550100003",
    "scope": "marketing",
    "status": "opt_in",
    "source": "customer_form",
    "evidence": {
      "form": "registro-tienda-v3",
      "url": "https://example.com/registro",
      "accepted_at": "2027-01-08T18:00:00.000Z"
    }
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/consent",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "15550100002",
        "to": "15550100003",
        "scope": "marketing",
        "status": "opt_in",
        "source": "customer_form",
        "evidence": {
            "form": "registro-tienda-v3",
            "url": "https://example.com/registro",
            "accepted_at": "2027-01-08T18:00:00.000Z"
        }
    },
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "ok": true,
  "consent": {
    "tenantId": "00000000-0000-4000-8000-000000000001",
    "wabaId": "3c8e1f20-6a4b-4d7e-8f19-2b5c0d9a7e43",
    "phoneId": "7a1c9e40-2b6d-4f8a-9c3e-5d1b0a7f6e21",
    "recipient": "15550100003",
    "scope": "marketing",
    "status": "opt_in",
    "contactId": "2f8e6d4c-1b3a-4c5e-9d7f-0a1b2c3d4e5f",
    "previousStatus": "unknown",
    "changed": true
  }
}
```

This response uses camelCase names, unlike the rest of the API. `changed: false` means the status was already that.

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `400` | [`consent_evidence_required`](/errors#consent_evidence_required) | An `opt_in` needs `evidence` with what the person accepted and when. |
| `404` | [`phone_not_found`](/errors#phone_not_found) | That number is not connected to your organization. List yours with `GET /v1/senders`. |
| `404` | [`voice_sender_not_found`](/errors#voice_sender_not_found) | The `from` number is not a Telephony number in your organization. |
| `400` | [`invalid_voice_consent_fields`](/errors#invalid_voice_consent_fields) | Voice consent is missing `to`, `status`, `source` or `captured_at`, or they are invalid. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Ask for consent on WhatsApp {#send-consent-flow}

<p class="endpoint"><span class="method post">POST</span><code>/v1/consent</code><span class="scope">Permission: <code>messages:write</code></span></p>

With `mode`, the same route sends Easyhook's Flow to accept (`opt_in`) or stop (`opt_out`) messages. It needs an open 24-hour window and consent [enabled](#enable-consent). The answer is stored automatically and arrives as `consent.updated`.

### Body

| Field | Type | Description |
| --- | --- | --- |
| `from` | string · **required** | WhatsApp number in your organization. Consent is stored per WhatsApp Business account and never shared across accounts. `phone_id` or `waba_id` also work. |
| `to` | string · **required** | Contact phone or BSUID. |
| `mode` | string · **required** | `opt_in` or `opt_out`. |
| `body` | string · optional | Message text for this send only. |
| `cta` | string · optional | Button text for this send only. |

### Example

```bash
curl -X POST "https://api.easyhook.dev/v1/consent" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "to": "15550100003",
    "mode": "opt_in"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/consent", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "15550100002",
    "to": "15550100003",
    "mode": "opt_in"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/consent",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "15550100002",
        "to": "15550100003",
        "mode": "opt_in"
    },
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "ok": true,
  "accepted": true,
  "delivery_status": "pending",
  "wamid": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY"
}
```

`accepted` means Meta took the send, not that the customer has seen it.

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `409` | [`consent_not_enabled`](/errors#consent_not_enabled) | Consent is not enabled for this account. Enable it with `POST /v1/consent/enable`. |
| `409` | [`customer_service_window_closed`](/errors#customer_service_window_closed) | More than 24 hours passed since the customer's last message, or there is none. Send an approved template. |
| `404` | [`phone_not_found`](/errors#phone_not_found) | That number is not connected to your organization. List yours with `GET /v1/senders`. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Get a contact's consent {#get-consent-status}

<p class="endpoint"><span class="method get">GET</span><code>/v1/consent/status</code><span class="scope">Permission: <code>messages:read</code></span></p>

Returns the `service` and `marketing` status: `opt_in`, `opt_out` or `unknown`. `unknown` means there is no record, not that they accepted. Evidence is not returned.

### Query parameters

| Field | Type | Description |
| --- | --- | --- |
| `from` | string · **required** | WhatsApp number in your organization. Consent is stored per WhatsApp Business account and never shared across accounts. `phone_id` or `waba_id` also work. |
| `contact` | string · **required** | Contact phone or BSUID. `to` also works. |

### Example

```bash
curl "https://api.easyhook.dev/v1/consent/status?from=15550100002&contact=15550100003" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/consent/status?from=15550100002&contact=15550100003", {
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
    "https://api.easyhook.dev/v1/consent/status?from=15550100002&contact=15550100003",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "consent": {
    "contact": "15550100003",
    "account": {
      "id": "109876543210987"
    },
    "service": {
      "status": "opt_in",
      "updated_at": "2027-01-08T18:00:00.000Z",
      "source": "whatsapp_flow",
      "pending_opt_out": false,
      "pending_opt_out_at": null,
      "pending_opt_out_expires_at": null
    },
    "marketing": {
      "status": "unknown",
      "updated_at": null,
      "source": null,
      "pending_opt_out": false,
      "pending_opt_out_at": null,
      "pending_opt_out_expires_at": null
    }
  }
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `404` | [`phone_not_found`](/errors#phone_not_found) | That number is not connected to your organization. List yours with `GET /v1/senders`. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Enable consent Flows {#enable-consent}

<p class="endpoint"><span class="method post">POST</span><code>/v1/consent/enable</code><span class="scope">Permission: <code>flows:write</code></span></p>

Creates and publishes two Flows in Meta (one to accept, one to opt out) and enables consent on the WhatsApp Business account. If you change the texts, call it again: Meta does not allow editing a published Flow, so a new version is created.

### Body

| Field | Type | Description |
| --- | --- | --- |
| `from` | string · **required** | WhatsApp number in your organization. Consent is stored per WhatsApp Business account and never shared across accounts. `phone_id` or `waba_id` also work. |
| `copy` | object · optional | Flow texts: `language` (`es`, `en`, `pt-BR`), `business_name`, `opt_in_message_body`, `opt_in_message_cta`, `opt_in_screen_title`, `opt_in_heading`, `opt_in_body`, the same with `opt_out_`, and `footer`. `{business_name}` is replaced. |
| `auto_opt_in_enabled` | boolean · optional | Sends the opt-in Flow 23 hours after each contact's first message, if the window is still open. |
| `custom_keywords` | array · optional | Extra phrases that start an opt-out, on top of Easyhook's fixed ones. |

### Example

```bash
curl -X POST "https://api.easyhook.dev/v1/consent/enable" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "copy": {
      "language": "es",
      "business_name": "Tienda Ejemplo"
    }
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/consent/enable", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "15550100002",
    "copy": {
      "language": "es",
      "business_name": "Tienda Ejemplo"
    }
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/consent/enable",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "15550100002",
        "copy": {
            "language": "es",
            "business_name": "Tienda Ejemplo"
        }
    },
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "ok": true,
  "config": {
    "id": "e1f2a3b4-c5d6-4e7f-8a9b-0c1d2e3f4a5b",
    "waba_id": "3c8e1f20-6a4b-4d7e-8f19-2b5c0d9a7e43",
    "enabled": true,
    "auto_opt_in_enabled": false,
    "flow_local_id": "9b7c2f0e-1d4a-4c55-8e2b-6a3f1c9d0e72",
    "flow_name": "easyhook_consent_preferences",
    "fixed_keywords": [
      "stop",
      "unsubscribe",
      "baja",
      "dame de baja",
      "no me contactes",
      "…"
    ],
    "custom_keywords": [
      "ya no me manden promociones"
    ],
    "copy": {
      "language": "es",
      "business_name": "Tienda Ejemplo"
    },
    "status": "active",
    "last_error": null
  }
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `404` | [`phone_not_found`](/errors#phone_not_found) | That number is not connected to your organization. List yours with `GET /v1/senders`. |
| `404` | [`waba_not_found`](/errors#waba_not_found) | That WhatsApp Business account does not belong to your organization. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Get the configuration {#get-consent-config}

<p class="endpoint"><span class="method get">GET</span><code>/v1/consent/config</code><span class="scope">Permission: <code>flows:read</code></span></p>

Returns whether consent is enabled, the texts and the opt-out keywords of the WhatsApp Business account.

### Query parameters

| Field | Type | Description |
| --- | --- | --- |
| `from` | string · **required** | WhatsApp number in your organization. Consent is stored per WhatsApp Business account and never shared across accounts. `phone_id` or `waba_id` also work. |

### Example

```bash
curl "https://api.easyhook.dev/v1/consent/config?from=15550100002" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/consent/config?from=15550100002", {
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
    "https://api.easyhook.dev/v1/consent/config?from=15550100002",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "config": {
    "id": "e1f2a3b4-c5d6-4e7f-8a9b-0c1d2e3f4a5b",
    "waba_id": "3c8e1f20-6a4b-4d7e-8f19-2b5c0d9a7e43",
    "enabled": true,
    "auto_opt_in_enabled": false,
    "flow_local_id": "9b7c2f0e-1d4a-4c55-8e2b-6a3f1c9d0e72",
    "flow_name": "easyhook_consent_preferences",
    "fixed_keywords": [
      "stop",
      "unsubscribe",
      "baja",
      "dame de baja",
      "no me contactes",
      "…"
    ],
    "custom_keywords": [
      "ya no me manden promociones"
    ],
    "copy": {
      "language": "es",
      "business_name": "Tienda Ejemplo"
    },
    "status": "active",
    "last_error": null
  }
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `404` | [`phone_not_found`](/errors#phone_not_found) | That number is not connected to your organization. List yours with `GET /v1/senders`. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Update the configuration {#update-consent-config}

<p class="endpoint"><span class="method patch">PATCH</span><code>/v1/consent/config</code><span class="scope">Permission: <code>flows:write</code></span></p>

Saves texts, opt-out keywords and automatic opt-in. Published Flows do not change until you call [Enable](#enable-consent) again.

### Body

| Field | Type | Description |
| --- | --- | --- |
| `from` | string · **required** | WhatsApp number in your organization. Consent is stored per WhatsApp Business account and never shared across accounts. `phone_id` or `waba_id` also work. |
| `copy` | object · optional | Flow texts: `language` (`es`, `en`, `pt-BR`), `business_name`, `opt_in_message_body`, `opt_in_message_cta`, `opt_in_screen_title`, `opt_in_heading`, `opt_in_body`, the same with `opt_out_`, and `footer`. `{business_name}` is replaced. |
| `auto_opt_in_enabled` | boolean · optional | Sends the opt-in Flow 23 hours after each contact's first message, if the window is still open. |
| `custom_keywords` | array · optional | Extra phrases that start an opt-out, on top of Easyhook's fixed ones. |

### Example

```bash
curl -X PATCH "https://api.easyhook.dev/v1/consent/config" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "custom_keywords": [
      "ya no me manden promociones"
    ]
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/consent/config", {
  method: "PATCH",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "15550100002",
    "custom_keywords": [
      "ya no me manden promociones"
    ]
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.patch(
    "https://api.easyhook.dev/v1/consent/config",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "15550100002",
        "custom_keywords": [
            "ya no me manden promociones"
        ]
    },
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "ok": true,
  "config": {
    "id": "e1f2a3b4-c5d6-4e7f-8a9b-0c1d2e3f4a5b",
    "waba_id": "3c8e1f20-6a4b-4d7e-8f19-2b5c0d9a7e43",
    "enabled": true,
    "auto_opt_in_enabled": false,
    "flow_local_id": "9b7c2f0e-1d4a-4c55-8e2b-6a3f1c9d0e72",
    "flow_name": "easyhook_consent_preferences",
    "fixed_keywords": [
      "stop",
      "unsubscribe",
      "baja",
      "dame de baja",
      "no me contactes",
      "…"
    ],
    "custom_keywords": [
      "ya no me manden promociones"
    ],
    "copy": {
      "language": "es",
      "business_name": "Tienda Ejemplo"
    },
    "status": "active",
    "last_error": null
  }
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `404` | [`phone_not_found`](/errors#phone_not_found) | That number is not connected to your organization. List yours with `GET /v1/senders`. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

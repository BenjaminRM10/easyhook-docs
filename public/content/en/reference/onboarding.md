# Onboarding

If your customers connect their own WhatsApp or another channel, do not give them portal access: create a session and send them to its `url`. There they authorize with Meta, Google or the right provider, and the channel lands in your organization. You learn about it from the `onboarding.completed` webhook. A session lasts up to one hour and works once.

A key limited to some senders cannot create sessions.

## Create a session {#create-onboarding-session}

<p class="endpoint"><span class="method post">POST</span><code>/v1/onboarding/sessions</code><span class="scope">Permission: <code>onboarding:write</code></span></p>

Returns the `url` of the page where your customer connects their channel. If you uploaded a logo in the portal, the page shows it.

- Without `onboarding:write` it answers `401 missing_required_scope`. Older keys with `messages:write` can also create sessions.

### Body

| Field | Type | Description |
| --- | --- | --- |
| `provider` | string · optional | `whatsapp` (default), `messenger`, `instagram`, `telegram`, `gmail`, `outlook`, `imap_smtp`, `mercadolibre` or `tiktok`. |
| `signup_mode` | string · optional | On WhatsApp: `cloud_api` (default) or `coexistence` to keep using the WhatsApp Business app. See [Connect a number](/guides/connect-whatsapp). |
| `return_url` | string · optional | HTTPS URL your customer returns to when done. |
| `language` | string · optional | `es` (default), `en` or `pt-BR`. |
| `metadata` | object · optional | Your data; returned in `onboarding.*` webhooks. |
| `expires_in_seconds` | integer · optional | 300 to 3600. Default 3600. |

### Example

```bash
curl -X POST "https://api.easyhook.dev/v1/onboarding/sessions" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "provider": "whatsapp",
    "signup_mode": "coexistence",
    "return_url": "https://app.example.com/settings/whatsapp",
    "metadata": {
      "customer_id": "cus_123"
    }
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/onboarding/sessions", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "provider": "whatsapp",
    "signup_mode": "coexistence",
    "return_url": "https://app.example.com/settings/whatsapp",
    "metadata": {
      "customer_id": "cus_123"
    }
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/onboarding/sessions",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "provider": "whatsapp",
        "signup_mode": "coexistence",
        "return_url": "https://app.example.com/settings/whatsapp",
        "metadata": {
            "customer_id": "cus_123"
        }
    },
)
print(response.status_code, response.json())
```

### Response `201`

```json
{
  "url": "https://www.easyhook.dev/connect/onboarding/onb_6Yq2m8Lk1Pz4Rt7v",
  "session": {
    "id": "5a9c3e1f-7b2d-4e8a-9f06-1c3d5e7a9b20",
    "status": "pending",
    "url": "https://www.easyhook.dev/connect/onboarding/onb_6Yq2m8Lk1Pz4Rt7v",
    "organization": {
      "name": "Example Store",
      "slug": "example-store",
      "logo_url": null
    },
    "provider": "whatsapp",
    "signup_mode": "coexistence",
    "language": "en",
    "return_url": "https://app.example.com/settings/whatsapp",
    "metadata": {
      "customer_id": "cus_123"
    },
    "expires_at": "2027-01-09T19:00:00.000Z",
    "opened_at": null,
    "completed_at": null
  }
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `400` | [`invalid_return_url`](/errors#invalid_return_url) | `return_url` must be HTTPS. |
| `400` | [`invalid_language`](/errors#invalid_language) | `language` must be `es`, `en` or `pt-BR`. |
| `400` | [`invalid_onboarding_provider`](/errors#invalid_onboarding_provider) | `provider` cannot be connected through a session. |
| `400` | [`invalid_signup_mode`](/errors#invalid_signup_mode) | `signup_mode` must be `cloud_api` or `coexistence`. |
| `400` | [`invalid_expires_in_seconds`](/errors#invalid_expires_in_seconds) | `expires_in_seconds` must be between 300 and 3600. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Create a session and send it on WhatsApp {#send-onboarding-link}

<p class="endpoint"><span class="method post">POST</span><code>/v1/onboarding/sessions/send</code><span class="scope">Permission: <code>onboarding:write</code></span></p>

Creates the session and sends the link from your number with a fixed text in the chosen language. A custom `body` is rejected so the message always carries the link.

### Body

| Field | Type | Description |
| --- | --- | --- |
| `from` | string · **required** | WhatsApp number in your organization that sends the link. |
| `to` | string · **required** | Your customer's phone. |
| `provider` | string · optional | `whatsapp` (default), `messenger`, `instagram`, `telegram`, `gmail`, `outlook`, `imap_smtp`, `mercadolibre` or `tiktok`. |
| `signup_mode` | string · optional | On WhatsApp: `cloud_api` (default) or `coexistence` to keep using the WhatsApp Business app. See [Connect a number](/guides/connect-whatsapp). |
| `return_url` | string · optional | HTTPS URL your customer returns to when done. |
| `language` | string · optional | `es` (default), `en` or `pt-BR`. |
| `metadata` | object · optional | Your data; returned in `onboarding.*` webhooks. |
| `expires_in_seconds` | integer · optional | 300 to 3600. Default 3600. |

### Example

```bash
curl -X POST "https://api.easyhook.dev/v1/onboarding/sessions/send" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "to": "15550100003",
    "provider": "whatsapp",
    "signup_mode": "coexistence",
    "language": "en"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/onboarding/sessions/send", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "15550100002",
    "to": "15550100003",
    "provider": "whatsapp",
    "signup_mode": "coexistence",
    "language": "en"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/onboarding/sessions/send",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "15550100002",
        "to": "15550100003",
        "provider": "whatsapp",
        "signup_mode": "coexistence",
        "language": "en"
    },
)
print(response.status_code, response.json())
```

### Response `201`

```json
{
  "session": {
    "id": "5a9c3e1f-7b2d-4e8a-9f06-1c3d5e7a9b20",
    "status": "pending",
    "url": "https://www.easyhook.dev/connect/onboarding/onb_6Yq2m8Lk1Pz4Rt7v",
    "organization": {
      "name": "Example Store",
      "slug": "example-store",
      "logo_url": null
    },
    "provider": "whatsapp",
    "signup_mode": "coexistence",
    "language": "en",
    "return_url": "https://app.example.com/settings/whatsapp",
    "metadata": {
      "customer_id": "cus_123"
    },
    "expires_at": "2027-01-09T19:00:00.000Z",
    "opened_at": null,
    "completed_at": null
  },
  "url": "https://www.easyhook.dev/connect/onboarding/onb_6Yq2m8Lk1Pz4Rt7v",
  "message": {
    "ok": true,
    "wamid": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY"
  }
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `400` | [`custom_onboarding_message_not_supported`](/errors#custom_onboarding_message_not_supported) | `body` is not accepted: Easyhook always sends its own text with the link. |
| `409` | [`customer_service_window_closed`](/errors#customer_service_window_closed) | More than 24 hours passed since the customer's last message, or there is none. Send an approved template. |
| `404` | [`phone_not_found`](/errors#phone_not_found) | That number is not connected to your organization. List yours with `GET /v1/senders`. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Open a session {#get-onboarding-session}

<p class="endpoint"><span class="method get">GET</span><code>/v1/onboarding/sessions/{token}</code><span class="scope">Permission: session token in the URL</span></p>

Returns the session and marks it as opened.

- Easyhook's hosted page calls this route. Your integration usually just [creates the session](#create-onboarding-session) and redirects to `url`.

### Path parameters

| Field | Type | Description |
| --- | --- | --- |
| `token` | string · **required** | Session token (`onb_…`), the end of the `url`. |

### Example

```bash
curl "https://api.easyhook.dev/v1/onboarding/sessions/onb_6Yq2m8Lk1Pz4Rt7v"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/onboarding/sessions/onb_6Yq2m8Lk1Pz4Rt7v");
console.log(response.status, await response.json());
```

```python
import requests

response = requests.get(
    "https://api.easyhook.dev/v1/onboarding/sessions/onb_6Yq2m8Lk1Pz4Rt7v",
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "session": {
    "id": "5a9c3e1f-7b2d-4e8a-9f06-1c3d5e7a9b20",
    "status": "opened",
    "url": "https://www.easyhook.dev/connect/onboarding/onb_6Yq2m8Lk1Pz4Rt7v",
    "organization": {
      "name": "Example Store",
      "slug": "example-store",
      "logo_url": null
    },
    "provider": "whatsapp",
    "signup_mode": "coexistence",
    "language": "en",
    "return_url": "https://app.example.com/settings/whatsapp",
    "metadata": {
      "customer_id": "cus_123"
    },
    "expires_at": "2027-01-09T19:00:00.000Z",
    "opened_at": "2027-01-09T18:05:00.000Z",
    "completed_at": null
  }
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `404` | [`onboarding_session_not_found`](/errors#onboarding_session_not_found) | The token matches no session. |
| `410` | [`onboarding_session_expired`](/errors#onboarding_session_expired) | The session expired. Create a new one. |
| `410` | [`onboarding_session_failed`](/errors#onboarding_session_failed) | The connection failed; `detail` says why. Create a new session. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Complete WhatsApp signup {#complete-onboarding}

<p class="endpoint"><span class="method post">POST</span><code>/v1/onboarding/sessions/{token}/complete</code><span class="scope">Permission: session token in the URL</span></p>

Exchanges Meta's Embedded Signup code for the number's connection.

- Easyhook's hosted page calls this route. Your integration usually just [creates the session](#create-onboarding-session) and redirects to `url`.

### Path parameters

| Field | Type | Description |
| --- | --- | --- |
| `token` | string · **required** | Session token (`onb_…`), the end of the `url`. |

### Body

| Field | Type | Description |
| --- | --- | --- |
| `code` | string · **required** | Code returned by Meta. |
| `redirect_uri` | string · **required** | The same URI used to request the code. |

### Example

```bash
curl -X POST "https://api.easyhook.dev/v1/onboarding/sessions/onb_6Yq2m8Lk1Pz4Rt7v/complete" \
  -H "Content-Type: application/json" \
  -d '{
    "code": "AQBx7…",
    "redirect_uri": "https://www.easyhook.dev/connect/onboarding"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/onboarding/sessions/onb_6Yq2m8Lk1Pz4Rt7v/complete", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "code": "AQBx7…",
    "redirect_uri": "https://www.easyhook.dev/connect/onboarding"
  }),
});
console.log(response.status, await response.json());
```

```python
import requests

response = requests.post(
    "https://api.easyhook.dev/v1/onboarding/sessions/onb_6Yq2m8Lk1Pz4Rt7v/complete",
    json={
        "code": "AQBx7…",
        "redirect_uri": "https://www.easyhook.dev/connect/onboarding"
    },
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "ok": true,
  "session": {
    "id": "5a9c3e1f-7b2d-4e8a-9f06-1c3d5e7a9b20",
    "status": "completed",
    "url": "https://www.easyhook.dev/connect/onboarding/onb_6Yq2m8Lk1Pz4Rt7v",
    "organization": {
      "name": "Example Store",
      "slug": "example-store",
      "logo_url": null
    },
    "provider": "whatsapp",
    "signup_mode": "coexistence",
    "language": "en",
    "return_url": "https://app.example.com/settings/whatsapp",
    "metadata": {
      "customer_id": "cus_123"
    },
    "expires_at": "2027-01-09T19:00:00.000Z",
    "opened_at": null,
    "completed_at": "2027-01-09T18:09:00.000Z"
  }
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `404` | [`onboarding_session_not_found`](/errors#onboarding_session_not_found) | The token matches no session. |
| `410` | [`onboarding_session_expired`](/errors#onboarding_session_expired) | The session expired. Create a new one. |
| `409` | [`onboarding_session_not_pending`](/errors#onboarding_session_not_pending) | The session is no longer pending; `status` tells its state. |
| `409` | [`onboarding_session_already_consumed`](/errors#onboarding_session_already_consumed) | Another request completed the session at the same time. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Connect a direct channel {#connect-onboarding}

<p class="endpoint"><span class="method post">POST</span><code>/v1/onboarding/sessions/{token}/connect</code><span class="scope">Permission: session token in the URL</span></p>

Connects Telegram (`bot_token`), IMAP/SMTP (`email`, `imap`, `smtp`), Messenger or Instagram (`code`, `redirect_uri`, `page_id`).

- Easyhook's hosted page calls this route. Your integration usually just [creates the session](#create-onboarding-session) and redirects to `url`.

- If Meta returns several pages, it answers `selection_required: true` with the list; retry with `page_id` and `selection_token`.

### Path parameters

| Field | Type | Description |
| --- | --- | --- |
| `token` | string · **required** | Session token (`onb_…`), the end of the `url`. |

### Body

| Field | Type | Description |
| --- | --- | --- |
| `bot_token` | string · optional | Telegram: token from @BotFather. |

### Example

```bash
curl -X POST "https://api.easyhook.dev/v1/onboarding/sessions/onb_6Yq2m8Lk1Pz4Rt7v/connect" \
  -H "Content-Type: application/json" \
  -d '{
    "bot_token": "7351234567:AAFz…"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/onboarding/sessions/onb_6Yq2m8Lk1Pz4Rt7v/connect", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "bot_token": "7351234567:AAFz…"
  }),
});
console.log(response.status, await response.json());
```

```python
import requests

response = requests.post(
    "https://api.easyhook.dev/v1/onboarding/sessions/onb_6Yq2m8Lk1Pz4Rt7v/connect",
    json={
        "bot_token": "7351234567:AAFz…"
    },
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "ok": true,
  "session": {
    "id": "5a9c3e1f-7b2d-4e8a-9f06-1c3d5e7a9b20",
    "status": "completed",
    "url": "https://www.easyhook.dev/connect/onboarding/onb_6Yq2m8Lk1Pz4Rt7v",
    "organization": {
      "name": "Example Store",
      "slug": "example-store",
      "logo_url": null
    },
    "provider": "telegram",
    "signup_mode": "coexistence",
    "language": "en",
    "return_url": "https://app.example.com/settings/whatsapp",
    "metadata": {
      "customer_id": "cus_123"
    },
    "expires_at": "2027-01-09T19:00:00.000Z",
    "opened_at": null,
    "completed_at": null
  }
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `404` | [`onboarding_session_not_found`](/errors#onboarding_session_not_found) | The token matches no session. |
| `410` | [`onboarding_session_expired`](/errors#onboarding_session_expired) | The session expired. Create a new one. |
| `409` | [`onboarding_session_not_pending`](/errors#onboarding_session_not_pending) | The session is no longer pending; `status` tells its state. |
| `409` | [`onboarding_session_consumed`](/errors#onboarding_session_consumed) | The session was already completed. Each session works once. |
| `400` | [`provider_requires_oauth_or_embedded_signup`](/errors#provider_requires_oauth_or_embedded_signup) | That channel does not connect with `connect`: use `oauth/start` or `complete`. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Start authorization {#start-onboarding-oauth}

<p class="endpoint"><span class="method post">POST</span><code>/v1/onboarding/sessions/{token}/oauth/start</code><span class="scope">Permission: session token in the URL</span></p>

Returns the authorization `url` for Gmail, Outlook, Mercado Libre or TikTok. Mercado Libre needs `site_id` (for example `MLM`).

- Easyhook's hosted page calls this route. Your integration usually just [creates the session](#create-onboarding-session) and redirects to `url`.

### Path parameters

| Field | Type | Description |
| --- | --- | --- |
| `token` | string · **required** | Session token (`onb_…`), the end of the `url`. |

### Body

| Field | Type | Description |
| --- | --- | --- |
| `site_id` | string · optional | Mercado Libre only: country (`MLM`, `MLA`, `MLB`…). |

### Example

```bash
curl -X POST "https://api.easyhook.dev/v1/onboarding/sessions/onb_6Yq2m8Lk1Pz4Rt7v/oauth/start" \
  -H "Content-Type: application/json" \
  -d '{}'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/onboarding/sessions/onb_6Yq2m8Lk1Pz4Rt7v/oauth/start", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({}),
});
console.log(response.status, await response.json());
```

```python
import requests

response = requests.post(
    "https://api.easyhook.dev/v1/onboarding/sessions/onb_6Yq2m8Lk1Pz4Rt7v/oauth/start",
    json={},
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "url": "https://accounts.google.com/o/oauth2/v2/auth?client_id=…"
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `404` | [`onboarding_session_not_found`](/errors#onboarding_session_not_found) | The token matches no session. |
| `410` | [`onboarding_session_expired`](/errors#onboarding_session_expired) | The session expired. Create a new one. |
| `409` | [`onboarding_session_not_pending`](/errors#onboarding_session_not_pending) | The session is no longer pending; `status` tells its state. |
| `503` | [`channel_oauth_not_configured`](/errors#channel_oauth_not_configured) | That provider's authorization is not available. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

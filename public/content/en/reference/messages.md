# Messages

Send text, media, buttons, templates and Flows on WhatsApp and the other channels with the same routes. `from` picks the channel: Easyhook looks for that sender inside the key's organization and never falls back to another.

WhatsApp accepts text, media, buttons and Flows only within 24 hours of the customer's last message. Outside that window, send a [template](/guides/templates).

## Send a text {#send-text}

<p class="endpoint"><span class="method post">POST</span><code>/v1/messages/text</code><span class="scope">Permission: <code>messages:write</code></span></p>

Sends a text message on WhatsApp, SMS, Messenger, Instagram, Telegram, Mercado Libre or TikTok. SMS does not support `at`.

- Send `Idempotency-Key` with a stable value per operation. Repeating the call with the same key is not charged twice, and scheduled sends return the original record.

### Body

| Field | Type | Description |
| --- | --- | --- |
| `from` | string · **required** | Your organization's sender: a WhatsApp number in international digits or another channel's `account_id`. Find it with `GET /v1/senders`. |
| `to` | string · **required** | Recipient. On WhatsApp, the phone in international digits or the BSUID from webhooks. On other channels, the contact ID from webhooks. |
| `body` | string · **required** | Message text. |
| `channel` | string · optional | Only when the same `from` exists on two channels (`whatsapp`, `messenger`, `instagram`, `telegram`, `sms`, `mercadolibre`, `tiktok`). Without it the API returns `409 ambiguous_sender`. |
| `at` | string · optional | ISO 8601 date and time at least 30 seconds in the future. If you omit the time zone, Easyhook assumes UTC. See [Schedule messages](/guides/scheduling#schedule). |
| `expires_at` | string · optional | Deadline for starting a send attempt. Use an ISO 8601 date and time with a time zone, later than `at`. Defaults to `at` + 15 minutes. |
| `client_reference` | string · optional | Your identifier, up to 200 characters. Returned in the scheduled send and delivery webhooks. |
| `phone_id` | string · optional | Easyhook ID of the number (UUID). Older alternative to `from`; if you send both they must match. |

### Example

```bash
curl -X POST "https://api.easyhook.dev/v1/messages/text" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "to": "15550100003",
    "body": "Hi, your order has shipped."
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/messages/text", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "15550100002",
    "to": "15550100003",
    "body": "Hi, your order has shipped."
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/messages/text",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "15550100002",
        "to": "15550100003",
        "body": "Hi, your order has shipped."
    },
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "ok": true,
  "wamid": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY"
}
```

Other channels return `provider`, `channel_id` and `message_id`. A scheduled send returns `202` with `scheduled_message.id`.

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `400` | [`invalid_scheduled_at`](/errors#invalid_scheduled_at) | Use an ISO 8601 date and time for `at`. |
| `400` | [`scheduled_at_too_soon`](/errors#scheduled_at_too_soon) | Choose a time at least 30 seconds after the API receives the request. |
| `400` | [`scheduled_at_required_for_expiry`](/errors#scheduled_at_required_for_expiry) | If you include `expires_at`, also provide `at`. |
| `400` | [`invalid_scheduled_expires_at`](/errors#invalid_scheduled_expires_at) | Set `expires_at` to an ISO 8601 date and time after `at` with an explicit time zone. |
| `409` | [`customer_service_window_closed`](/errors#customer_service_window_closed) | More than 24 hours passed since the customer's last message, or there is none. Send an approved template. |
| `400` | [`invalid_whatsapp_recipient`](/errors#invalid_whatsapp_recipient) | `to` is neither an international phone nor a WhatsApp BSUID. Include the country code. |
| `404` | [`phone_not_found`](/errors#phone_not_found) | That number is not connected to your organization. List yours with `GET /v1/senders`. |
| `409` | [`ambiguous_sender`](/errors#ambiguous_sender) | The same `from` exists on several channels. Retry with `channel` set to one of `available_channels`. |
| `409` | [`sender_identifier_mismatch`](/errors#sender_identifier_mismatch) | `phone_id` is a WhatsApp phone but `channel` asks for another channel. |
| `409` | [`scheduled_customer_service_window_closed`](/errors#scheduled_customer_service_window_closed) | At the `at` time the 24-hour window will be closed. Schedule a template instead. |
| `422` | [`scheduled_sms_not_supported`](/errors#scheduled_sms_not_supported) | SMS cannot be scheduled yet. |
| `422` | [`meta_send_failed`](/errors#meta_send_failed) | Meta rejected the send. `meta_code` has Meta's code. Do not retry a `422`; retry a `429` (honor `retry_after_seconds`); `502` is temporary. See [Meta codes](/errors#meta). |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Send media {#send-media}

<p class="endpoint"><span class="method post">POST</span><code>/v1/messages/media</code><span class="scope">Permission: <code>messages:write</code></span></p>

Sends an image, video, audio, document or sticker. The file can come from your [media library](/reference/media) (`media_name`), a public HTTPS link (`link`) or a provider ID (`id`). Use only one.

- TikTok accepts images only. Scheduled MMS is not available yet.

### Body

| Field | Type | Description |
| --- | --- | --- |
| `from` | string · **required** | Your organization's sender: a WhatsApp number in international digits or another channel's `account_id`. Find it with `GET /v1/senders`. |
| `to` | string · **required** | Recipient. On WhatsApp, the phone in international digits or the BSUID from webhooks. On other channels, the contact ID from webhooks. |
| `type` | string · **required** | `image`, `video`, `audio`, `document` or `sticker`. |
| `media_name` | string · optional | Name of a file in your library. |
| `link` | string · optional | Public HTTPS URL without credentials. |
| `id` | string · optional | ID of a file already uploaded to the provider. |
| `caption` | string · optional | Text under the image, video or document. |
| `filename` | string · optional | Name the customer sees on a document. |
| `channel` | string · optional | Only when the same `from` exists on two channels (`whatsapp`, `messenger`, `instagram`, `telegram`, `sms`, `mercadolibre`, `tiktok`). Without it the API returns `409 ambiguous_sender`. |
| `at` | string · optional | ISO 8601 date and time at least 30 seconds in the future. If you omit the time zone, Easyhook assumes UTC. See [Schedule messages](/guides/scheduling#schedule). |
| `expires_at` | string · optional | Deadline for starting a send attempt. Use an ISO 8601 date and time with a time zone, later than `at`. Defaults to `at` + 15 minutes. |
| `client_reference` | string · optional | Your identifier, up to 200 characters. Returned in the scheduled send and delivery webhooks. |

### Example

```bash
curl -X POST "https://api.easyhook.dev/v1/messages/media" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "to": "15550100003",
    "type": "document",
    "media_name": "catalogo-2027",
    "caption": "Here is the catalog."
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/messages/media", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "15550100002",
    "to": "15550100003",
    "type": "document",
    "media_name": "catalogo-2027",
    "caption": "Here is the catalog."
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/messages/media",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "15550100002",
        "to": "15550100003",
        "type": "document",
        "media_name": "catalogo-2027",
        "caption": "Here is the catalog."
    },
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "ok": true,
  "wamid": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY"
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `400` | [`invalid_scheduled_at`](/errors#invalid_scheduled_at) | Use an ISO 8601 date and time for `at`. |
| `400` | [`scheduled_at_too_soon`](/errors#scheduled_at_too_soon) | Choose a time at least 30 seconds after the API receives the request. |
| `400` | [`scheduled_at_required_for_expiry`](/errors#scheduled_at_required_for_expiry) | If you include `expires_at`, also provide `at`. |
| `400` | [`invalid_scheduled_expires_at`](/errors#invalid_scheduled_expires_at) | Set `expires_at` to an ISO 8601 date and time after `at` with an explicit time zone. |
| `409` | [`customer_service_window_closed`](/errors#customer_service_window_closed) | More than 24 hours passed since the customer's last message, or there is none. Send an approved template. |
| `400` | [`unsupported_media_type`](/errors#unsupported_media_type) | `type` must be `image`, `video`, `audio`, `document` or `sticker`. |
| `400` | [`ambiguous_media_reference`](/errors#ambiguous_media_reference) | You sent more than one file source. Use only one of `media_name`, `link` or `id`. |
| `400` | [`invalid_media_url`](/errors#invalid_media_url) | `link` must be a public HTTPS URL without credentials. |
| `404` | [`media_asset_not_found`](/errors#media_asset_not_found) | No file with that name or ID exists in your library. |
| `409` | [`media_type_mismatch`](/errors#media_type_mismatch) | The library file does not match `type` (for example, a PDF sent as `image`). |
| `400` | [`sms_media_link_required`](/errors#sms_media_link_required) | An MMS accepts files by `link` only. |
| `409` | [`scheduled_customer_service_window_closed`](/errors#scheduled_customer_service_window_closed) | At the `at` time the 24-hour window will be closed. Schedule a template instead. |
| `422` | [`scheduled_mms_not_supported`](/errors#scheduled_mms_not_supported) | MMS cannot be scheduled yet. |
| `422` | [`meta_send_failed`](/errors#meta_send_failed) | Meta rejected the send. `meta_code` has Meta's code. Do not retry a `422`; retry a `429` (honor `retry_after_seconds`); `502` is temporary. See [Meta codes](/errors#meta). |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Send a template {#send-template}

<p class="endpoint"><span class="method post">POST</span><code>/v1/messages/template</code><span class="scope">Permission: <code>messages:write</code></span></p>

Sends a WhatsApp template approved by Meta. It is the only way to message a customer outside the 24-hour window. See [Templates](/guides/templates).

- Without `at`, send `Idempotency-Key` (1 to 255 characters). A retry with the same key returns the same `wamid` for 25 hours and does not send twice.

- If the number has [consent](/guides/consent) enabled, the customer needs a recorded opt-in.

### Body

| Field | Type | Description |
| --- | --- | --- |
| `from` | string · **required** | Your organization's sender: a WhatsApp number in international digits or another channel's `account_id`. Find it with `GET /v1/senders`. |
| `to` | string · **required** | Recipient. On WhatsApp, the phone in international digits or the BSUID from webhooks. On other channels, the contact ID from webhooks. |
| `template` | object · **required** | `{ "name", "language" }`, or `{ "meta_template_id" }`. `name` alone works when that name exists in one language only. |
| `parameters` | object · optional | Variables: `{ "body": ["Ana", "A-1024"] }` or by name `{ "body": { "order_id": "A-1024" } }`. Also `header`. |
| `components` | array · optional | Meta components as-is. They replace `parameters`. |
| `media` | object · optional | Header media: exactly one of `name` (library), `link` or `id`. Documents accept `filename`. Without it, the approval sample is used. |
| `template_id` | string · optional | Older local template ID. Use `template`. |
| `at` | string · optional | ISO 8601 date and time at least 30 seconds in the future. If you omit the time zone, Easyhook assumes UTC. See [Schedule messages](/guides/scheduling#schedule). |
| `expires_at` | string · optional | Deadline for starting a send attempt. Use an ISO 8601 date and time with a time zone, later than `at`. Defaults to `at` + 15 minutes. |
| `client_reference` | string · optional | Your identifier, up to 200 characters. Returned in the scheduled send and delivery webhooks. |

### Example

```bash
curl -X POST "https://api.easyhook.dev/v1/messages/template" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Idempotency-Key: order-A-1024-ready" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "to": "15550100003",
    "template": {
      "name": "order_ready",
      "language": "en_US"
    },
    "parameters": {
      "body": [
        "Ana",
        "A-1024"
      ]
    }
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/messages/template", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Idempotency-Key": "order-A-1024-ready",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "15550100002",
    "to": "15550100003",
    "template": {
      "name": "order_ready",
      "language": "en_US"
    },
    "parameters": {
      "body": [
        "Ana",
        "A-1024"
      ]
    }
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/messages/template",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}", "Idempotency-Key": "order-A-1024-ready"},
    json={
        "from": "15550100002",
        "to": "15550100003",
        "template": {
            "name": "order_ready",
            "language": "en_US"
        },
        "parameters": {
            "body": [
                "Ana",
                "A-1024"
            ]
        }
    },
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "ok": true,
  "wamid": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY"
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `400` | [`invalid_scheduled_at`](/errors#invalid_scheduled_at) | Use an ISO 8601 date and time for `at`. |
| `400` | [`scheduled_at_too_soon`](/errors#scheduled_at_too_soon) | Choose a time at least 30 seconds after the API receives the request. |
| `400` | [`scheduled_at_required_for_expiry`](/errors#scheduled_at_required_for_expiry) | If you include `expires_at`, also provide `at`. |
| `400` | [`invalid_scheduled_expires_at`](/errors#invalid_scheduled_expires_at) | Set `expires_at` to an ISO 8601 date and time after `at` with an explicit time zone. |
| `404` | [`phone_or_template_not_found`](/errors#phone_or_template_not_found) | No template with that reference exists in the `from` account. Sync with `POST /v1/templates/sync`. |
| `409` | [`template_not_approved`](/errors#template_not_approved) | The template exists but Meta has not approved it. |
| `409` | [`opt_in_required`](/errors#opt_in_required) | The number requires opt-in and this contact has none. Record it with `POST /v1/consent`. |
| `409` | [`recipient_opted_out`](/errors#recipient_opted_out) | The contact opted out. Templates are not sent. |
| `400` | [`invalid_template_media_reference`](/errors#invalid_template_media_reference) | `media` must have exactly one of `name`, `link` or `id`, and `link` must be public HTTPS. |
| `409` | [`idempotency_request_in_progress`](/errors#idempotency_request_in_progress) | Another request with the same key is still running. Retry later with the same key. |
| `409` | [`idempotency_key_reused_with_different_request`](/errors#idempotency_key_reused_with_different_request) | The key was used with a different body. Use a new key for each operation. |
| `409` | [`idempotency_result_unknown`](/errors#idempotency_result_unknown) | It is unknown whether the earlier attempt reached Meta. Check delivery first; do not send a fallback automatically. |
| `409` | [`idempotency_key_expired`](/errors#idempotency_key_expired) | The receipt for that key expired (25 hours) and the key stays used. Check delivery before creating a new operation. |
| `422` | [`meta_send_failed`](/errors#meta_send_failed) | Meta rejected the send. `meta_code` has Meta's code. Do not retry a `422`; retry a `429` (honor `retry_after_seconds`); `502` is temporary. See [Meta codes](/errors#meta). |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Send buttons {#send-interactive}

<p class="endpoint"><span class="method post">POST</span><code>/v1/messages/interactive</code><span class="scope">Permission: <code>messages:write</code></span></p>

Sends a text with up to 3 buttons on WhatsApp, Messenger, Instagram, Telegram or TikTok. A `reply` button returns its `payload` in the `message.quick_reply` event; a `url` button opens a page.

- WhatsApp accepts up to three `reply` buttons or a single `url`, not both. TikTok accepts `reply` only.

### Body

| Field | Type | Description |
| --- | --- | --- |
| `from` | string · **required** | Your organization's sender: a WhatsApp number in international digits or another channel's `account_id`. Find it with `GET /v1/senders`. |
| `to` | string · **required** | Recipient. On WhatsApp, the phone in international digits or the BSUID from webhooks. On other channels, the contact ID from webhooks. |
| `body` | string · **required** | Text shown with the buttons. |
| `buttons` | array · **required** | 1 to 3. `{ "type": "reply", "title", "payload" }` or `{ "type": "url", "title", "url" }`. `title` up to 20 characters; `payload` up to 64 bytes. |
| `channel` | string · optional | Only when the same `from` exists on two channels (`whatsapp`, `messenger`, `instagram`, `telegram`, `sms`, `mercadolibre`, `tiktok`). Without it the API returns `409 ambiguous_sender`. |

### Example

```bash
curl -X POST "https://api.easyhook.dev/v1/messages/interactive" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "to": "15550100003",
    "body": "Can you confirm your appointment on Friday?",
    "buttons": [
      {
        "type": "reply",
        "title": "Confirm",
        "payload": "appointment_ok"
      },
      {
        "type": "reply",
        "title": "Reschedule",
        "payload": "appointment_change"
      }
    ]
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/messages/interactive", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "15550100002",
    "to": "15550100003",
    "body": "Can you confirm your appointment on Friday?",
    "buttons": [
      {
        "type": "reply",
        "title": "Confirm",
        "payload": "appointment_ok"
      },
      {
        "type": "reply",
        "title": "Reschedule",
        "payload": "appointment_change"
      }
    ]
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/messages/interactive",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "15550100002",
        "to": "15550100003",
        "body": "Can you confirm your appointment on Friday?",
        "buttons": [
            {
                "type": "reply",
                "title": "Confirm",
                "payload": "appointment_ok"
            },
            {
                "type": "reply",
                "title": "Reschedule",
                "payload": "appointment_change"
            }
        ]
    },
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "ok": true,
  "wamid": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY"
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `409` | [`customer_service_window_closed`](/errors#customer_service_window_closed) | More than 24 hours passed since the customer's last message, or there is none. Send an approved template. |
| `422` | [`interactive_buttons_not_compatible`](/errors#interactive_buttons_not_compatible) | WhatsApp does not mix `reply` and `url` buttons in one message. |
| `422` | [`operation_not_supported`](/errors#operation_not_supported) | That channel does not offer this operation (for example, reactions on Messenger). It is not charged. |
| `422` | [`meta_send_failed`](/errors#meta_send_failed) | Meta rejected the send. `meta_code` has Meta's code. Do not retry a `422`; retry a `429` (honor `retry_after_seconds`); `502` is temporary. See [Meta codes](/errors#meta). |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Send quick replies {#send-quick-replies}

<p class="endpoint"><span class="method post">POST</span><code>/v1/messages/quick-replies</code><span class="scope">Permission: <code>messages:write</code></span></p>

Sends a text with 1 to 13 options on Messenger or Instagram. The chosen option arrives as `message.quick_reply`. For WhatsApp use [buttons](#send-interactive).

### Body

| Field | Type | Description |
| --- | --- | --- |
| `from` | string · **required** | Your organization's sender: a WhatsApp number in international digits or another channel's `account_id`. Find it with `GET /v1/senders`. |
| `to` | string · **required** | Recipient. On WhatsApp, the phone in international digits or the BSUID from webhooks. On other channels, the contact ID from webhooks. |
| `body` | string · **required** | Prompt text. |
| `quick_replies` | array · **required** | `{ "title", "payload" }`. `title` up to 20 characters; `payload` up to 1,000. |

### Example

```bash
curl -X POST "https://api.easyhook.dev/v1/messages/quick-replies" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "1784140173180435",
    "to": "27481212444850810",
    "body": "Who would you like to talk to?",
    "quick_replies": [
      {
        "title": "Sales",
        "payload": "sales"
      },
      {
        "title": "Support",
        "payload": "support"
      }
    ]
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/messages/quick-replies", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "1784140173180435",
    "to": "27481212444850810",
    "body": "Who would you like to talk to?",
    "quick_replies": [
      {
        "title": "Sales",
        "payload": "sales"
      },
      {
        "title": "Support",
        "payload": "support"
      }
    ]
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/messages/quick-replies",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "1784140173180435",
        "to": "27481212444850810",
        "body": "Who would you like to talk to?",
        "quick_replies": [
            {
                "title": "Sales",
                "payload": "sales"
            },
            {
                "title": "Support",
                "payload": "support"
            }
        ]
    },
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "ok": true,
  "provider": "instagram",
  "channel_id": "6f1d7a52-0c4e-4f3b-9a51-2d7f0c3b8e11",
  "message_id": "aWdfZAG1faXRlbToxOklHTWVzc2FnZA"
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `422` | [`operation_not_supported`](/errors#operation_not_supported) | That channel does not offer this operation (for example, reactions on Messenger). It is not charged. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Send a Flow {#send-flow}

<p class="endpoint"><span class="method post">POST</span><code>/v1/messages/flow</code><span class="scope">Permission: <code>messages:write</code></span></p>

Sends a published WhatsApp [Flow](/reference/flows) within the 24-hour window. Answers arrive as `flow.submitted`.

### Body

| Field | Type | Description |
| --- | --- | --- |
| `from` | string · **required** | Your organization's sender: a WhatsApp number in international digits or another channel's `account_id`. Find it with `GET /v1/senders`. |
| `to` | string · **required** | Recipient. On WhatsApp, the phone in international digits or the BSUID from webhooks. On other channels, the contact ID from webhooks. |
| `flow_name` | string · optional | Flow name. Use one of `flow_name`, `flow_id` (Meta ID) or `flow_local_id` (ID from `GET /v1/flows`). |
| `body` | string · **required** | Text above the button. |
| `cta` | string · **required** | Text of the button that opens the Flow. |
| `flow_token` | string · optional | Your token to correlate the answer. Easyhook generates one if missing. |
| `footer` | string · optional | Message footer. |

### Example

```bash
curl -X POST "https://api.easyhook.dev/v1/messages/flow" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "to": "15550100003",
    "flow_name": "service_survey",
    "body": "Tell us how it went.",
    "cta": "Reply",
    "flow_token": "order-A-1024"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/messages/flow", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "15550100002",
    "to": "15550100003",
    "flow_name": "service_survey",
    "body": "Tell us how it went.",
    "cta": "Reply",
    "flow_token": "order-A-1024"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/messages/flow",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "15550100002",
        "to": "15550100003",
        "flow_name": "service_survey",
        "body": "Tell us how it went.",
        "cta": "Reply",
        "flow_token": "order-A-1024"
    },
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "ok": true,
  "wamid": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY"
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `409` | [`customer_service_window_closed`](/errors#customer_service_window_closed) | More than 24 hours passed since the customer's last message, or there is none. Send an approved template. |
| `404` | [`phone_or_flow_not_found`](/errors#phone_or_flow_not_found) | No Flow with that reference exists in the `from` account. |
| `409` | [`flow_not_published`](/errors#flow_not_published) | The Flow exists but is not published in Meta. |
| `409` | [`consent_not_enabled`](/errors#consent_not_enabled) | Consent is not enabled for this account. Enable it with `POST /v1/consent/enable`. |
| `422` | [`meta_send_failed`](/errors#meta_send_failed) | Meta rejected the send. `meta_code` has Meta's code. Do not retry a `422`; retry a `429` (honor `retry_after_seconds`); `502` is temporary. See [Meta codes](/errors#meta). |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Reply quoting a message {#reply}

<p class="endpoint"><span class="method post">POST</span><code>/v1/messages/reply</code><span class="scope">Permission: <code>messages:write</code></span></p>

Sends a text shown as a reply to an earlier message. Works on WhatsApp, Messenger, Instagram, Telegram and TikTok.

### Body

| Field | Type | Description |
| --- | --- | --- |
| `from` | string · **required** | Your organization's sender: a WhatsApp number in international digits or another channel's `account_id`. Find it with `GET /v1/senders`. |
| `to` | string · **required** | Recipient. On WhatsApp, the phone in international digits or the BSUID from webhooks. On other channels, the contact ID from webhooks. |
| `message_id` | string · **required** | ID of the message you quote. |
| `body` | string · **required** | Reply text. |
| `channel` | string · optional | Only when the same `from` exists on two channels (`whatsapp`, `messenger`, `instagram`, `telegram`, `sms`, `mercadolibre`, `tiktok`). Without it the API returns `409 ambiguous_sender`. |

### Example

```bash
curl -X POST "https://api.easyhook.dev/v1/messages/reply" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "to": "15550100003",
    "message_id": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY",
    "body": "Yes, we have it in size M."
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/messages/reply", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "15550100002",
    "to": "15550100003",
    "message_id": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY",
    "body": "Yes, we have it in size M."
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/messages/reply",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "15550100002",
        "to": "15550100003",
        "message_id": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY",
        "body": "Yes, we have it in size M."
    },
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "ok": true,
  "wamid": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY"
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `409` | [`customer_service_window_closed`](/errors#customer_service_window_closed) | More than 24 hours passed since the customer's last message, or there is none. Send an approved template. |
| `422` | [`operation_not_supported`](/errors#operation_not_supported) | That channel does not offer this operation (for example, reactions on Messenger). It is not charged. |
| `422` | [`meta_send_failed`](/errors#meta_send_failed) | Meta rejected the send. `meta_code` has Meta's code. Do not retry a `422`; retry a `429` (honor `retry_after_seconds`); `502` is temporary. See [Meta codes](/errors#meta). |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## React to a message {#react}

<p class="endpoint"><span class="method post">POST</span><code>/v1/messages/reaction</code><span class="scope">Permission: <code>messages:write</code></span></p>

Adds or removes a reaction on WhatsApp or Telegram. An empty `emoji` removes the current reaction.

### Body

| Field | Type | Description |
| --- | --- | --- |
| `from` | string · **required** | Your organization's sender: a WhatsApp number in international digits or another channel's `account_id`. Find it with `GET /v1/senders`. |
| `to` | string · **required** | Recipient. On WhatsApp, the phone in international digits or the BSUID from webhooks. On other channels, the contact ID from webhooks. |
| `message_id` | string · **required** | Provider message ID from the webhook. On WhatsApp it is the `wamid`. |
| `emoji` | string · **required** | One emoji, or `""` to remove. |

### Example

```bash
curl -X POST "https://api.easyhook.dev/v1/messages/reaction" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "to": "15550100003",
    "message_id": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY",
    "emoji": "👍"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/messages/reaction", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "15550100002",
    "to": "15550100003",
    "message_id": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY",
    "emoji": "👍"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/messages/reaction",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "15550100002",
        "to": "15550100003",
        "message_id": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY",
        "emoji": "👍"
    },
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "ok": true,
  "wamid": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY"
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `400` | [`invalid_reaction_emoji`](/errors#invalid_reaction_emoji) | `emoji` must be a single emoji or empty. |
| `422` | [`operation_not_supported`](/errors#operation_not_supported) | That channel does not offer this operation (for example, reactions on Messenger). It is not charged. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Mark as read {#mark-read}

<p class="endpoint"><span class="method post">POST</span><code>/v1/messages/read</code><span class="scope">Permission: <code>messages:write</code></span></p>

Marks a received message as read on WhatsApp, Messenger, Instagram or TikTok. On WhatsApp the customer sees the blue ticks.

- Outside WhatsApp, `to` is required.

### Body

| Field | Type | Description |
| --- | --- | --- |
| `from` | string · **required** | Your organization's sender: a WhatsApp number in international digits or another channel's `account_id`. Find it with `GET /v1/senders`. |
| `message_id` | string · **required** | Provider message ID from the webhook. On WhatsApp it is the `wamid`. |
| `to` | string · optional | Recipient. On WhatsApp, the phone in international digits or the BSUID from webhooks. On other channels, the contact ID from webhooks. |
| `channel` | string · optional | Only when the same `from` exists on two channels (`whatsapp`, `messenger`, `instagram`, `telegram`, `sms`, `mercadolibre`, `tiktok`). Without it the API returns `409 ambiguous_sender`. |

### Example

```bash
curl -X POST "https://api.easyhook.dev/v1/messages/read" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "message_id": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/messages/read", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "15550100002",
    "message_id": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/messages/read",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "15550100002",
        "message_id": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY"
    },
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
| `422` | [`operation_not_supported`](/errors#operation_not_supported) | That channel does not offer this operation (for example, reactions on Messenger). It is not charged. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Show typing {#typing}

<p class="endpoint"><span class="method post">POST</span><code>/v1/messages/typing</code><span class="scope">Permission: <code>messages:write</code></span></p>

Shows the typing indicator on WhatsApp, Messenger, Instagram, Telegram or TikTok. It stops when you send your reply or when it expires (about 25 seconds on WhatsApp).

- Outside WhatsApp, `to` is required.

### Body

| Field | Type | Description |
| --- | --- | --- |
| `from` | string · **required** | Your organization's sender: a WhatsApp number in international digits or another channel's `account_id`. Find it with `GET /v1/senders`. |
| `message_id` | string · **required** | On WhatsApp, the `wamid` of the customer's last message. |
| `to` | string · optional | Recipient. On WhatsApp, the phone in international digits or the BSUID from webhooks. On other channels, the contact ID from webhooks. |
| `channel` | string · optional | Only when the same `from` exists on two channels (`whatsapp`, `messenger`, `instagram`, `telegram`, `sms`, `mercadolibre`, `tiktok`). Without it the API returns `409 ambiguous_sender`. |

### Example

```bash
curl -X POST "https://api.easyhook.dev/v1/messages/typing" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "message_id": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/messages/typing", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "15550100002",
    "message_id": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/messages/typing",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "15550100002",
        "message_id": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY"
    },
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
| `422` | [`operation_not_supported`](/errors#operation_not_supported) | That channel does not offer this operation (for example, reactions on Messenger). It is not charged. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Send a humanized text {#humanized-text}

<p class="endpoint"><span class="method post">POST</span><code>/v1/messages/humanized-text</code><span class="scope">Permission: <code>messages:write</code></span></p>

Marks the customer's last message as read, waits, shows typing, waits and sends the text. If the provider rejects read or typing, the text is still sent and `controls` reports what happened.

### Body

| Field | Type | Description |
| --- | --- | --- |
| `from` | string · **required** | Your organization's sender: a WhatsApp number in international digits or another channel's `account_id`. Find it with `GET /v1/senders`. |
| `to` | string · **required** | Recipient. On WhatsApp, the phone in international digits or the BSUID from webhooks. On other channels, the contact ID from webhooks. |
| `body` | string · **required** | Message text. |
| `message_id` | string · optional | Message to mark as read. Defaults to the last one `to` sent. |
| `channel` | string · optional | Only when the same `from` exists on two channels (`whatsapp`, `messenger`, `instagram`, `telegram`, `sms`, `mercadolibre`, `tiktok`). Without it the API returns `409 ambiguous_sender`. |

### Example

```bash
curl -X POST "https://api.easyhook.dev/v1/messages/humanized-text" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "to": "15550100003",
    "body": "Let me check. Yes, we have availability."
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/messages/humanized-text", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "15550100002",
    "to": "15550100003",
    "body": "Let me check. Yes, we have availability."
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/messages/humanized-text",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "15550100002",
        "to": "15550100003",
        "body": "Let me check. Yes, we have availability."
    },
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "ok": true,
  "wamid": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY",
  "humanized": true,
  "controls": {
    "read": "sent",
    "typing": "sent"
  },
  "delays": {
    "read_ms": 1200,
    "typing_ms": 2600
  }
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `404` | [`latest_inbound_message_not_found`](/errors#latest_inbound_message_not_found) | There is no recent message from that contact. Send `message_id` or wait for them to write. |
| `409` | [`customer_service_window_closed`](/errors#customer_service_window_closed) | More than 24 hours passed since the customer's last message, or there is none. Send an approved template. |
| `422` | [`operation_not_supported`](/errors#operation_not_supported) | That channel does not offer this operation (for example, reactions on Messenger). It is not charged. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Upload and send a file (Messenger, Instagram) {#send-channel-file}

<p class="endpoint"><span class="method post">POST</span><code>/v1/messages/channel/media/upload</code><span class="scope">Permission: <code>messages:write</code></span></p>

Uploads a base64 file, stores it temporarily and sends it on Messenger or Instagram with a short-lived link. Returns the local `media_asset_id`.

### Body

| Field | Type | Description |
| --- | --- | --- |
| `from` | string · **required** | Your organization's sender: a WhatsApp number in international digits or another channel's `account_id`. Find it with `GET /v1/senders`. |
| `to` | string · **required** | Recipient. On WhatsApp, the phone in international digits or the BSUID from webhooks. On other channels, the contact ID from webhooks. |
| `type` | string · **required** | `image`, `video`, `audio` or `file`. |
| `file_name` | string · **required** | File name. |
| `file_type` | string · **required** | MIME type, for example `image/png`. |
| `file_base64` | string · **required** | File contents in base64. |

### Example

```bash
curl -X POST "https://api.easyhook.dev/v1/messages/channel/media/upload" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "1784140173180435",
    "to": "27481212444850810",
    "type": "image",
    "file_name": "promo.png",
    "file_type": "image/png",
    "file_base64": "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/messages/channel/media/upload", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "1784140173180435",
    "to": "27481212444850810",
    "type": "image",
    "file_name": "promo.png",
    "file_type": "image/png",
    "file_base64": "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/messages/channel/media/upload",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "1784140173180435",
        "to": "27481212444850810",
        "type": "image",
        "file_name": "promo.png",
        "file_type": "image/png",
        "file_base64": "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="
    },
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "ok": true,
  "provider": "messenger",
  "channel_id": "6f1d7a52-0c4e-4f3b-9a51-2d7f0c3b8e11",
  "message_id": "m_9QzA1b",
  "media_asset_id": "0c2b6f9e-7a41-4d1e-9b35-8f2a6d4c1e90"
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `400` | [`invalid_file_base64`](/errors#invalid_file_base64) | `file_base64` is not valid base64. |
| `400` | [`unsupported_or_too_large_media`](/errors#unsupported_or_too_large_media) | The file type is not supported or the file is too large. |
| `404` | [`channel_not_found`](/errors#channel_not_found) | The `from` channel does not exist in your organization or is disconnected. |
| `502` | [`channel_media_upload_send_failed`](/errors#channel_media_upload_send_failed) | The file was stored but the provider did not accept it. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Send a file by link (Messenger, Instagram) {#send-channel-media}

<p class="endpoint"><span class="method post">POST</span><code>/v1/messages/channel/media</code><span class="scope">Permission: <code>messages:write</code></span></p>

> **Deprecated.** Use [Send media](#send-media), which supports the same channels.

Sends a file on Messenger, Instagram, Telegram or TikTok with a public HTTPS link or a provider ID.

### Body

| Field | Type | Description |
| --- | --- | --- |
| `from` | string · **required** | Your organization's sender: a WhatsApp number in international digits or another channel's `account_id`. Find it with `GET /v1/senders`. |
| `to` | string · **required** | Recipient. On WhatsApp, the phone in international digits or the BSUID from webhooks. On other channels, the contact ID from webhooks. |
| `type` | string · **required** | `image`, `video`, `audio` or `file`. |
| `link` | string · optional | Public HTTPS URL. Use `link` or `id`. |
| `id` | string · optional | Provider attachment ID. |
| `filename` | string · optional | Name for `file` attachments. |

### Example

```bash
curl -X POST "https://api.easyhook.dev/v1/messages/channel/media" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "1784140173180435",
    "to": "27481212444850810",
    "type": "image",
    "link": "https://example.com/promo.png"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/messages/channel/media", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "1784140173180435",
    "to": "27481212444850810",
    "type": "image",
    "link": "https://example.com/promo.png"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/messages/channel/media",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "1784140173180435",
        "to": "27481212444850810",
        "type": "image",
        "link": "https://example.com/promo.png"
    },
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "ok": true,
  "provider": "messenger",
  "channel_id": "6f1d7a52-0c4e-4f3b-9a51-2d7f0c3b8e11",
  "message_id": "m_9QzA1b"
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `404` | [`channel_not_found`](/errors#channel_not_found) | The `from` channel does not exist in your organization or is disconnected. |
| `502` | [`channel_media_send_failed`](/errors#channel_media_send_failed) | The channel provider rejected the file or did not respond. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Send channel text {#send-channel-text}

<p class="endpoint"><span class="method post">POST</span><code>/v1/messages/channel/text</code><span class="scope">Permission: <code>messages:write</code></span></p>

> **Deprecated.** Use [Send a text](#send-text). This route answers with the `Deprecation: true` header.

Sends text on Messenger, Instagram, Telegram, Mercado Libre or TikTok.

### Body

| Field | Type | Description |
| --- | --- | --- |
| `from` | string · **required** | Your organization's sender: a WhatsApp number in international digits or another channel's `account_id`. Find it with `GET /v1/senders`. |
| `to` | string · **required** | Recipient. On WhatsApp, the phone in international digits or the BSUID from webhooks. On other channels, the contact ID from webhooks. |
| `body` | string · **required** | Message text. |

### Example

```bash
curl -X POST "https://api.easyhook.dev/v1/messages/channel/text" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "1784140173180435",
    "to": "27481212444850810",
    "body": "Hi, how can I help you?"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/messages/channel/text", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "1784140173180435",
    "to": "27481212444850810",
    "body": "Hi, how can I help you?"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/messages/channel/text",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "1784140173180435",
        "to": "27481212444850810",
        "body": "Hi, how can I help you?"
    },
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "ok": true,
  "provider": "messenger",
  "channel_id": "6f1d7a52-0c4e-4f3b-9a51-2d7f0c3b8e11",
  "message_id": "m_9QzA1b"
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `404` | [`channel_not_found`](/errors#channel_not_found) | The `from` channel does not exist in your organization or is disconnected. |
| `502` | [`channel_send_failed`](/errors#channel_send_failed) | The channel provider rejected the text or did not respond. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Send (legacy route) {#send-legacy}

<p class="endpoint"><span class="method post">POST</span><code>/v1/messages/send</code><span class="scope">Permission: <code>messages:write</code></span></p>

> **Deprecated.** Use [Send a text](#send-text). It only accepts `type: "text"`.

Easyhook's first send route. Still active for existing integrations.

### Body

| Field | Type | Description |
| --- | --- | --- |
| `from` | string · **required** | Your organization's sender: a WhatsApp number in international digits or another channel's `account_id`. Find it with `GET /v1/senders`. |
| `to` | string · **required** | Recipient. On WhatsApp, the phone in international digits or the BSUID from webhooks. On other channels, the contact ID from webhooks. |
| `body` | string · **required** | Message text. |
| `type` | string · optional | Only `text`. |

### Example

```bash
curl -X POST "https://api.easyhook.dev/v1/messages/send" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "to": "15550100003",
    "type": "text",
    "body": "Hello"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/messages/send", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "15550100002",
    "to": "15550100003",
    "type": "text",
    "body": "Hello"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/messages/send",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "15550100002",
        "to": "15550100003",
        "type": "text",
        "body": "Hello"
    },
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "ok": true,
  "wamid": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY"
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `400` | [`unsupported_message_type`](/errors#unsupported_message_type) | The route does not accept that `type`. |
| `409` | [`customer_service_window_closed`](/errors#customer_service_window_closed) | More than 24 hours passed since the customer's last message, or there is none. Send an approved template. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Send an SMS {#send-sms}

<p class="endpoint"><span class="method post">POST</span><code>/v1/messages/sms</code><span class="scope">Permission: <code>telephony:write</code> or <code>messages:write</code></span></p>

> **Deprecated.** Use [Send a text](#send-text) with a [Telephony](/telecom) number in `from`.

Sends SMS or MMS from a number bought in Easyhook. `media_urls` makes it an MMS.

### Body

| Field | Type | Description |
| --- | --- | --- |
| `from` | string · **required** | Easyhook number in E.164 (`+1...`). |
| `to` | string · **required** | Destination in E.164. |
| `body` | string · **required** | Message text. |
| `media_urls` | array · optional | Public HTTPS URLs for MMS. |

### Example

```bash
curl -X POST "https://api.easyhook.dev/v1/messages/sms" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "+13125550100",
    "to": "+13125550199",
    "body": "Your code is 482913"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/messages/sms", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "+13125550100",
    "to": "+13125550199",
    "body": "Your code is 482913"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/messages/sms",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "+13125550100",
        "to": "+13125550199",
        "body": "Your code is 482913"
    },
)
print(response.status_code, response.json())
```

### Response `202`

```json
{
  "id": "40385f64-5717-4562-b3fc-2c963f66afa6",
  "provider": "telnyx",
  "channel": "sms",
  "status": "queued",
  "maximum_reserved_cost": {
    "amount": "0.12",
    "currency": "MXN",
    "amount_millicents": 12000
  }
}
```

The final cost is adjusted when the carrier confirms the segments.

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `400` | [`invalid_or_missing_telecom_message_fields`](/errors#invalid_or_missing_telecom_message_fields) | `from`, `to` or `body` are missing or not in E.164 (`+13125550100`). |
| `404` | [`telecom_number_not_found`](/errors#telecom_number_not_found) | That Telephony number does not belong to your organization. |
| `409` | [`telecom_capability_not_available`](/errors#telecom_capability_not_available) | The number lacks the capability in `required_capability` (for example, `mms`). |
| `400` | [`telecom_message_limits_exceeded`](/errors#telecom_message_limits_exceeded) | The text exceeds 1,600 characters or there are more than 10 files. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

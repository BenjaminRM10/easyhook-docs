# Templates

Templates are messages approved by Meta. They are the only thing you can send outside the 24-hour window. They live in the WhatsApp Business account (WABA), shared by all its numbers. To send one use [Send a template](/reference/messages#send-template); the walkthrough is in the [guide](/guides/templates).

## List templates {#list-templates}

<p class="endpoint"><span class="method get">GET</span><code>/v1/templates</code><span class="scope">Permission: <code>templates:read</code></span></p>

Returns the templates of `from`'s WhatsApp Business account with their Meta status. If you just created one in WhatsApp Manager, [sync](#sync-templates) first.

### Query parameters

| Field | Type | Description |
| --- | --- | --- |
| `from` | string · **required** | WhatsApp number in your organization. Easyhook uses its WhatsApp Business account. `phone_id` or `waba_id` also work. |
| `waba_id` | string · optional | WhatsApp Business account: Easyhook UUID or Meta ID. Alternative to `from`. |

### Example

```bash
curl "https://api.easyhook.dev/v1/templates?from=15550100002" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/templates?from=15550100002", {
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
    "https://api.easyhook.dev/v1/templates?from=15550100002",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "meta_waba_id": "102938475610293",
  "templates": [
    {
      "id": "4e2a7c10-9b3d-4f61-8a25-1c7e0d9b3f48",
      "template_id": "987654321098765",
      "meta_waba_id": "102938475610293",
      "name": "pedido_listo",
      "lang": "es_MX",
      "status": "APPROVED",
      "parameter_format": "POSITIONAL"
    }
  ]
}
```

`id` is the Easyhook ID; `template_id` is Meta's.

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `404` | [`phone_not_found`](/errors#phone_not_found) | That number is not connected to your organization. List yours with `GET /v1/senders`. |
| `409` | [`sender_waba_mismatch`](/errors#sender_waba_mismatch) | The sender does not belong to the given `waba_id`. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Sync with Meta {#sync-templates}

<p class="endpoint"><span class="method post">POST</span><code>/v1/templates/sync</code><span class="scope">Permission: <code>templates:write</code></span></p>

Pulls the account's templates from Meta and refreshes status, quality, language, category and components.

### Body

| Field | Type | Description |
| --- | --- | --- |
| `from` | string · **required** | WhatsApp number in your organization. Easyhook uses its WhatsApp Business account. `phone_id` or `waba_id` also work. |

### Example

```bash
curl -X POST "https://api.easyhook.dev/v1/templates/sync" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/templates/sync", {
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
    "https://api.easyhook.dev/v1/templates/sync",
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
  "meta_waba_id": "102938475610293",
  "count": 1,
  "templates": [
    {
      "id": "987654321098765",
      "meta_waba_id": "102938475610293",
      "name": "pedido_listo",
      "language": "es_MX",
      "category": "UTILITY",
      "status": "APPROVED",
      "parameter_format": "POSITIONAL",
      "components": []
    }
  ]
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `404` | [`phone_not_found`](/errors#phone_not_found) | That number is not connected to your organization. List yours with `GET /v1/senders`. |
| `409` | [`sender_waba_mismatch`](/errors#sender_waba_mismatch) | The sender does not belong to the given `waba_id`. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Check the category {#classify-template}

<p class="endpoint"><span class="method post">POST</span><code>/v1/templates/classify</code><span class="scope">Permission: <code>templates:write</code></span></p>

Reviews the text before you submit it and warns if it looks like another category (for example, a promotion marked `UTILITY`). It does not call Meta or block anything; Meta decides in the end.

### Body

| Field | Type | Description |
| --- | --- | --- |
| `category` | string · **required** | `UTILITY`, `MARKETING` or `AUTHENTICATION`. |
| `components` | array · **required** | Components as in creation. |

### Example

```bash
curl -X POST "https://api.easyhook.dev/v1/templates/classify" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "category": "UTILITY",
    "components": [
      {
        "type": "BODY",
        "text": "Aprovecha 20% de descuento hoy."
      }
    ]
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/templates/classify", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "category": "UTILITY",
    "components": [
      {
        "type": "BODY",
        "text": "Aprovecha 20% de descuento hoy."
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
    "https://api.easyhook.dev/v1/templates/classify",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "category": "UTILITY",
        "components": [
            {
                "type": "BODY",
                "text": "Aprovecha 20% de descuento hoy."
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
  "category_advice": {
    "selected_category": "UTILITY",
    "suggested_category": "MARKETING",
    "likely_match": false,
    "confidence": "medium",
    "warning": "The content looks more consistent with MARKETING than UTILITY. Meta may reclassify or reject this template.",
    "signals": [
      "discount"
    ]
  }
}
```

## Create a template {#create-template}

<p class="endpoint"><span class="method post">POST</span><code>/v1/templates</code><span class="scope">Permission: <code>templates:write</code></span></p>

Submits the template to Meta for approval and stores a copy. It starts as `PENDING`; the status change arrives by webhook (`template.status_updated`) or on sync.

- With `Idempotency-Key`, repeating the same request returns the original result with `idempotent_replay: true` and does not call Meta again.

### Body

| Field | Type | Description |
| --- | --- | --- |
| `from` | string · **required** | WhatsApp number in your organization. Easyhook uses its WhatsApp Business account. `phone_id` or `waba_id` also work. |
| `name` | string · **required** | Lowercase letters, numbers and `_`. |
| `language` | string · **required** | Meta code: `es_MX`, `en_US`, `pt_BR`… |
| `category` | string · **required** | `UTILITY`, `MARKETING` or `AUTHENTICATION`. |
| `components` | array · **required** | Meta components (`HEADER`, `BODY`, `FOOTER`, `BUTTONS`) with an example for each variable. |
| `parameter_format` | string · optional | `POSITIONAL` (`{{1}}`, default) or `NAMED` (`{{nombre}}`). |
| `message_send_ttl_seconds` | integer · optional | How long Meta keeps trying to deliver, when the category allows it. |

### Example

```bash
curl -X POST "https://api.easyhook.dev/v1/templates" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Idempotency-Key: plantilla-pedido-listo-v1" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "name": "pedido_listo",
    "language": "es_MX",
    "category": "UTILITY",
    "components": [
      {
        "type": "BODY",
        "text": "Hola {{1}}, tu pedido {{2}} está listo para recoger.",
        "example": {
          "body_text": [
            [
              "Ana",
              "A-1024"
            ]
          ]
        }
      }
    ]
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/templates", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Idempotency-Key": "plantilla-pedido-listo-v1",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "15550100002",
    "name": "pedido_listo",
    "language": "es_MX",
    "category": "UTILITY",
    "components": [
      {
        "type": "BODY",
        "text": "Hola {{1}}, tu pedido {{2}} está listo para recoger.",
        "example": {
          "body_text": [
            [
              "Ana",
              "A-1024"
            ]
          ]
        }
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
    "https://api.easyhook.dev/v1/templates",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}", "Idempotency-Key": "plantilla-pedido-listo-v1"},
    json={
        "from": "15550100002",
        "name": "pedido_listo",
        "language": "es_MX",
        "category": "UTILITY",
        "components": [
            {
                "type": "BODY",
                "text": "Hola {{1}}, tu pedido {{2}} está listo para recoger.",
                "example": {
                    "body_text": [
                        [
                            "Ana",
                            "A-1024"
                        ]
                    ]
                }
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
  "meta_waba_id": "102938475610293",
  "template_id": "987654321098765",
  "status": "PENDING",
  "parameter_format": "POSITIONAL",
  "category_advice": {
    "selected_category": "UTILITY",
    "suggested_category": "UTILITY",
    "likely_match": true,
    "confidence": "medium",
    "warning": null,
    "signals": [
      "order"
    ]
  }
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `404` | [`phone_not_found`](/errors#phone_not_found) | That number is not connected to your organization. List yours with `GET /v1/senders`. |
| `409` | [`sender_waba_mismatch`](/errors#sender_waba_mismatch) | The sender does not belong to the given `waba_id`. |
| `409` | [`idempotency_key_reused_with_different_request`](/errors#idempotency_key_reused_with_different_request) | The key was used with a different body. Use a new key for each operation. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Upload header media {#upload-template-media}

<p class="endpoint"><span class="method post">POST</span><code>/v1/templates/media</code><span class="scope">Permission: <code>templates:write</code></span></p>

Uploads the sample image, video or document Meta requires to approve a template with a media header. Returns the `handle` for `components[].example.header_handle`.

- If you send `template_name`, `template_language` and `media_type`, the file becomes the default media when sending the template.

### Body

| Field | Type | Description |
| --- | --- | --- |
| `from` | string · **required** | WhatsApp number in your organization. Easyhook uses its WhatsApp Business account. `phone_id` or `waba_id` also work. |
| `source_url` | string · optional | Public HTTPS URL of the file. Better for large files. Use this or `file_base64`. |
| `file_base64` | string · optional | Base64 contents, with `file_name` and `file_type`. |
| `file_name` | string · optional | File name (with `file_base64`). |
| `file_type` | string · optional | MIME type (with `file_base64`). |
| `template_name` | string · optional | Template that gets this default media. |
| `template_language` | string · optional | That template's language. |
| `media_type` | string · optional | `image`, `video` or `document`. |

### Example

```bash
curl -X POST "https://api.easyhook.dev/v1/templates/media" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "source_url": "https://example.com/oferta-enero.jpg",
    "template_name": "oferta_enero",
    "template_language": "es_MX",
    "media_type": "image"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/templates/media", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "15550100002",
    "source_url": "https://example.com/oferta-enero.jpg",
    "template_name": "oferta_enero",
    "template_language": "es_MX",
    "media_type": "image"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/templates/media",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "15550100002",
        "source_url": "https://example.com/oferta-enero.jpg",
        "template_name": "oferta_enero",
        "template_language": "es_MX",
        "media_type": "image"
    },
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "ok": true,
  "handle": "4::aW1hZ2UvanBlZw==:ARZxY2…"
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `404` | [`phone_not_found`](/errors#phone_not_found) | That number is not connected to your organization. List yours with `GET /v1/senders`. |
| `400` | [`invalid_media_url`](/errors#invalid_media_url) | `link` must be a public HTTPS URL without credentials. |
| `400` | [`unsupported_or_too_large_media`](/errors#unsupported_or_too_large_media) | The file type is not supported or the file is too large. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Delete a template {#delete-template}

<p class="endpoint"><span class="method post">POST</span><code>/v1/templates/delete</code><span class="scope">Permission: <code>templates:write</code></span></p>

Deletes the template in Meta and in Easyhook. Meta blocks the name for 30 days.

### Body

| Field | Type | Description |
| --- | --- | --- |
| `from` | string · **required** | WhatsApp number in your organization. Easyhook uses its WhatsApp Business account. `phone_id` or `waba_id` also work. |
| `template_id` | string · **required** | Easyhook `id` returned by [List templates](#list-templates). |

### Example

```bash
curl -X POST "https://api.easyhook.dev/v1/templates/delete" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "template_id": "4e2a7c10-9b3d-4f61-8a25-1c7e0d9b3f48"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/templates/delete", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "15550100002",
    "template_id": "4e2a7c10-9b3d-4f61-8a25-1c7e0d9b3f48"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/templates/delete",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "15550100002",
        "template_id": "4e2a7c10-9b3d-4f61-8a25-1c7e0d9b3f48"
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
| `404` | [`phone_or_template_not_found`](/errors#phone_or_template_not_found) | No template with that reference exists in the `from` account. Sync with `POST /v1/templates/sync`. |
| `409` | [`sender_waba_mismatch`](/errors#sender_waba_mismatch) | The sender does not belong to the given `waba_id`. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

# Email

Gmail, Outlook and any IMAP/SMTP mailbox work the same way. `from` is the connected mailbox address. Incoming email goes to the Inbox and to webhooks as `message.received`; to read history use [Conversations](/reference/conversations). There is a walkthrough in [Mailboxes](/guides/mailboxes).

## Send or reply to an email {#send-email}

<p class="endpoint"><span class="method post">POST</span><code>/v1/messages/email</code><span class="scope">Permission: <code>messages:write</code></span></p>

Sends a new email. To reply in the same thread, add `reply_to_message_id` with the incoming email's `message.id`.

- Attachment formats: JPEG, PNG, WebP, MP4, 3GPP, AAC, M4A, MP3, AMR, OGG, PDF, text, Word, Excel and PowerPoint.

### Body

| Field | Type | Description |
| --- | --- | --- |
| `from` | string · **required** | Connected mailbox (Gmail, Outlook or IMAP/SMTP), exactly as `GET /v1/senders` lists it. |
| `to` | string · **required** | Recipient. |
| `subject` | string · **required** | Subject. |
| `body` | string · optional | Plain text. Send `body`, `html` or both. |
| `html` | string · optional | HTML version. With `body`, the email carries both. |
| `attachments` | array · optional | Up to 10 files and 20 MB in total: `{ "filename", "content_type", "content_base64" }`. |
| `reply_to_message_id` | string · optional | `message.id` of the email you reply to. |
| `thread_id` | string · optional | Advanced: provider thread. `reply_to_message_id` is usually enough. |

### Example

```bash
curl -X POST "https://api.easyhook.dev/v1/messages/email" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "ventas@example.com",
    "to": "cliente@example.com",
    "subject": "Tu cotización",
    "body": "Hola, adjunto la cotización que pediste.",
    "html": "<p>Hola, adjunto la <strong>cotización</strong> que pediste.</p>"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/messages/email", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "ventas@example.com",
    "to": "cliente@example.com",
    "subject": "Tu cotización",
    "body": "Hola, adjunto la cotización que pediste.",
    "html": "<p>Hola, adjunto la <strong>cotización</strong> que pediste.</p>"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/messages/email",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "ventas@example.com",
        "to": "cliente@example.com",
        "subject": "Tu cotización",
        "body": "Hola, adjunto la cotización que pediste.",
        "html": "<p>Hola, adjunto la <strong>cotización</strong> que pediste.</p>"
    },
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "ok": true,
  "provider": "gmail",
  "channel_id": "0b7e3d91-5c2a-4e6f-8d14-9a3c1f7b2e50",
  "message_id": "18f3c2a9b7e4d610",
  "thread_id": "18f3c2a9b7e4d600"
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `404` | [`email_channel_not_found`](/errors#email_channel_not_found) | `from` is not a mailbox connected to your organization. |
| `400` | [`invalid_email_attachments`](/errors#invalid_email_attachments) | An attachment lacks `filename`, `content_type` or `content_base64`, has an unsupported format, or there are more than 10 files or 20 MB. |
| `502` | [`email_send_failed`](/errors#email_send_failed) | The email provider rejected the send or did not respond. Check `GET /v1/senders/{id}/health`. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Forward an email {#forward-email}

<p class="endpoint"><span class="method post">POST</span><code>/v1/messages/email/forward</code><span class="scope">Permission: <code>messages:write</code></span></p>

Forwards a received email to another address, with an optional note on top.

### Body

| Field | Type | Description |
| --- | --- | --- |
| `from` | string · **required** | Connected mailbox (Gmail, Outlook or IMAP/SMTP), exactly as `GET /v1/senders` lists it. |
| `to` | string · **required** | Who receives the forward. |
| `message_id` | string · **required** | The email's `message.id`. |
| `note` | string · optional | Text placed before the original email. |

### Example

```bash
curl -X POST "https://api.easyhook.dev/v1/messages/email/forward" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "ventas@example.com",
    "to": "facturacion@example.com",
    "message_id": "18f3c2a9b7e4d610",
    "note": "¿Pueden revisar esta factura?"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/messages/email/forward", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "ventas@example.com",
    "to": "facturacion@example.com",
    "message_id": "18f3c2a9b7e4d610",
    "note": "¿Pueden revisar esta factura?"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/messages/email/forward",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "ventas@example.com",
        "to": "facturacion@example.com",
        "message_id": "18f3c2a9b7e4d610",
        "note": "¿Pueden revisar esta factura?"
    },
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "ok": true,
  "provider": "gmail",
  "channel_id": "0b7e3d91-5c2a-4e6f-8d14-9a3c1f7b2e50",
  "message_id": "18f3c2b1a0d9e722"
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `404` | [`email_channel_not_found`](/errors#email_channel_not_found) | `from` is not a mailbox connected to your organization. |
| `502` | [`email_send_failed`](/errors#email_send_failed) | The email provider rejected the send or did not respond. Check `GET /v1/senders/{id}/health`. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Mark or archive an email {#email-action}

<p class="endpoint"><span class="method post">POST</span><code>/v1/email/actions</code><span class="scope">Permission: <code>messages:write</code></span></p>

Marks an email as read or unread, or archives it, in the provider mailbox.

### Body

| Field | Type | Description |
| --- | --- | --- |
| `from` | string · **required** | Connected mailbox (Gmail, Outlook or IMAP/SMTP), exactly as `GET /v1/senders` lists it. |
| `message_id` | string · **required** | The email's `message.id`. |
| `action` | string · **required** | `mark_read`, `mark_unread` or `archive`. |

### Example

```bash
curl -X POST "https://api.easyhook.dev/v1/email/actions" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "ventas@example.com",
    "message_id": "18f3c2a9b7e4d610",
    "action": "archive"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/email/actions", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "ventas@example.com",
    "message_id": "18f3c2a9b7e4d610",
    "action": "archive"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/email/actions",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "ventas@example.com",
        "message_id": "18f3c2a9b7e4d610",
        "action": "archive"
    },
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "ok": true,
  "provider": "gmail",
  "channel_id": "0b7e3d91-5c2a-4e6f-8d14-9a3c1f7b2e50",
  "message_id": "18f3c2a9b7e4d610",
  "action": "archive"
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `400` | [`invalid_email_action`](/errors#invalid_email_action) | `action` must be `mark_read`, `mark_unread` or `archive`, with `message_id`. |
| `404` | [`email_channel_not_found`](/errors#email_channel_not_found) | `from` is not a mailbox connected to your organization. |
| `502` | [`email_action_failed`](/errors#email_action_failed) | The email provider rejected the action. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Create a draft {#create-draft}

<p class="endpoint"><span class="method post">POST</span><code>/v1/email/drafts</code><span class="scope">Permission: <code>messages:write</code></span></p>

Saves a draft in the provider mailbox so a person can review it before sending. Answers `201`.

### Body

| Field | Type | Description |
| --- | --- | --- |
| `from` | string · **required** | Connected mailbox (Gmail, Outlook or IMAP/SMTP), exactly as `GET /v1/senders` lists it. |
| `to` | string · **required** | Recipient. |
| `subject` | string · **required** | Subject. |
| `body` | string · optional | Plain text. Send `body`, `html` or both. |
| `html` | string · optional | HTML version. With `body`, the email carries both. |
| `attachments` | array · optional | Up to 10 files and 20 MB in total: `{ "filename", "content_type", "content_base64" }`. |

### Example

```bash
curl -X POST "https://api.easyhook.dev/v1/email/drafts" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "ventas@example.com",
    "to": "cliente@example.com",
    "subject": "Seguimiento de tu pedido",
    "body": "Hola, tu pedido sale mañana."
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/email/drafts", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "ventas@example.com",
    "to": "cliente@example.com",
    "subject": "Seguimiento de tu pedido",
    "body": "Hola, tu pedido sale mañana."
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/email/drafts",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "ventas@example.com",
        "to": "cliente@example.com",
        "subject": "Seguimiento de tu pedido",
        "body": "Hola, tu pedido sale mañana."
    },
)
print(response.status_code, response.json())
```

### Response `201`

```json
{
  "ok": true,
  "provider": "gmail",
  "channel_id": "0b7e3d91-5c2a-4e6f-8d14-9a3c1f7b2e50",
  "draft_id": "r-5823719046512398"
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `404` | [`email_channel_not_found`](/errors#email_channel_not_found) | `from` is not a mailbox connected to your organization. |
| `400` | [`invalid_email_attachments`](/errors#invalid_email_attachments) | An attachment lacks `filename`, `content_type` or `content_base64`, has an unsupported format, or there are more than 10 files or 20 MB. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Replace a draft {#update-draft}

<p class="endpoint"><span class="method put">PUT</span><code>/v1/email/drafts/{draftId}</code><span class="scope">Permission: <code>messages:write</code></span></p>

Replaces a draft's whole content.

### Path parameters

| Field | Type | Description |
| --- | --- | --- |
| `draftId` | string · **required** | The draft's `draft_id`. |

### Body

| Field | Type | Description |
| --- | --- | --- |
| `from` | string · **required** | Connected mailbox (Gmail, Outlook or IMAP/SMTP), exactly as `GET /v1/senders` lists it. |
| `to` | string · **required** | Recipient. |
| `subject` | string · **required** | Subject. |
| `body` | string · optional | Plain text. Send `body`, `html` or both. |
| `html` | string · optional | HTML version. With `body`, the email carries both. |
| `attachments` | array · optional | Up to 10 files and 20 MB in total: `{ "filename", "content_type", "content_base64" }`. |

### Example

```bash
curl -X PUT "https://api.easyhook.dev/v1/email/drafts/r-5823719046512398" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "ventas@example.com",
    "to": "cliente@example.com",
    "subject": "Seguimiento de tu pedido",
    "body": "Hola, tu pedido sale hoy por la tarde."
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/email/drafts/r-5823719046512398", {
  method: "PUT",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "ventas@example.com",
    "to": "cliente@example.com",
    "subject": "Seguimiento de tu pedido",
    "body": "Hola, tu pedido sale hoy por la tarde."
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.put(
    "https://api.easyhook.dev/v1/email/drafts/r-5823719046512398",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "ventas@example.com",
        "to": "cliente@example.com",
        "subject": "Seguimiento de tu pedido",
        "body": "Hola, tu pedido sale hoy por la tarde."
    },
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "ok": true,
  "provider": "gmail",
  "channel_id": "0b7e3d91-5c2a-4e6f-8d14-9a3c1f7b2e50",
  "draft_id": "r-5823719046512398"
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `404` | [`email_channel_not_found`](/errors#email_channel_not_found) | `from` is not a mailbox connected to your organization. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Send a draft {#send-draft}

<p class="endpoint"><span class="method post">POST</span><code>/v1/email/drafts/{draftId}/send</code><span class="scope">Permission: <code>messages:write</code></span></p>

Sends a draft as stored.

### Path parameters

| Field | Type | Description |
| --- | --- | --- |
| `draftId` | string · **required** | The draft's `draft_id`. |

### Body

| Field | Type | Description |
| --- | --- | --- |
| `from` | string · **required** | Connected mailbox (Gmail, Outlook or IMAP/SMTP), exactly as `GET /v1/senders` lists it. |

### Example

```bash
curl -X POST "https://api.easyhook.dev/v1/email/drafts/r-5823719046512398/send" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "ventas@example.com"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/email/drafts/r-5823719046512398/send", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "ventas@example.com"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/email/drafts/r-5823719046512398/send",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "ventas@example.com"
    },
)
print(response.status_code, response.json())
```

### Response `200`

```json
{
  "ok": true,
  "provider": "gmail",
  "channel_id": "0b7e3d91-5c2a-4e6f-8d14-9a3c1f7b2e50",
  "draft_id": "r-5823719046512398",
  "message_id": "18f3c2a9b7e4d610"
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `404` | [`email_channel_not_found`](/errors#email_channel_not_found) | `from` is not a mailbox connected to your organization. |
| `502` | [`email_send_failed`](/errors#email_send_failed) | The email provider rejected the send or did not respond. Check `GET /v1/senders/{id}/health`. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

# Correo

Gmail, Outlook y cualquier buzón IMAP/SMTP funcionan igual. `from` es la dirección del buzón conectado. Los correos que llegan entran al Inbox y a los webhooks como `message.received`; para leer el historial usa [Conversaciones](/reference/conversations). Hay un recorrido completo en [Buzones de correo](/guides/mailboxes).

## Enviar o responder un correo {#send-email}

<p class="endpoint"><span class="method post">POST</span><code>/v1/messages/email</code><span class="scope">Permiso: <code>messages:write</code></span></p>

Envía un correo nuevo. Para responder dentro del mismo hilo, agrega `reply_to_message_id` con el `message.id` del correo que llegó.

- Formatos de adjunto: JPEG, PNG, WebP, MP4, 3GPP, AAC, M4A, MP3, AMR, OGG, PDF, texto, Word, Excel y PowerPoint.

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `from` | string · **obligatorio** | Buzón conectado (Gmail, Outlook o IMAP/SMTP), exactamente como aparece en `GET /v1/senders`. |
| `to` | string · **obligatorio** | Destinatario. |
| `subject` | string · **obligatorio** | Asunto. |
| `body` | string · opcional | Texto plano. Manda `body`, `html` o los dos. |
| `html` | string · opcional | Versión HTML. Con `body`, el correo lleva las dos. |
| `attachments` | array · opcional | Hasta 10 archivos y 20 MB en total: `{ "filename", "content_type", "content_base64" }`. |
| `reply_to_message_id` | string · opcional | `message.id` del correo al que respondes. |
| `thread_id` | string · opcional | Avanzado: hilo del proveedor. Normalmente basta `reply_to_message_id`. |

### Ejemplo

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

### Respuesta `200`

```json
{
  "ok": true,
  "provider": "gmail",
  "channel_id": "0b7e3d91-5c2a-4e6f-8d14-9a3c1f7b2e50",
  "message_id": "18f3c2a9b7e4d610",
  "thread_id": "18f3c2a9b7e4d600"
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `404` | [`email_channel_not_found`](/errors#email_channel_not_found) | `from` no es un buzón conectado a tu organización. |
| `400` | [`invalid_email_attachments`](/errors#invalid_email_attachments) | Algún adjunto no tiene `filename`, `content_type` o `content_base64`, su formato no se admite o pasan de 10 archivos o 20 MB. |
| `502` | [`email_send_failed`](/errors#email_send_failed) | El proveedor de correo rechazó el envío o no respondió. Revisa `GET /v1/senders/{id}/health`. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Reenviar un correo {#forward-email}

<p class="endpoint"><span class="method post">POST</span><code>/v1/messages/email/forward</code><span class="scope">Permiso: <code>messages:write</code></span></p>

Reenvía un correo recibido a otra dirección, con una nota opcional arriba.

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `from` | string · **obligatorio** | Buzón conectado (Gmail, Outlook o IMAP/SMTP), exactamente como aparece en `GET /v1/senders`. |
| `to` | string · **obligatorio** | A quién se reenvía. |
| `message_id` | string · **obligatorio** | `message.id` del correo. |
| `note` | string · opcional | Texto que va antes del correo original. |

### Ejemplo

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

### Respuesta `200`

```json
{
  "ok": true,
  "provider": "gmail",
  "channel_id": "0b7e3d91-5c2a-4e6f-8d14-9a3c1f7b2e50",
  "message_id": "18f3c2b1a0d9e722"
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `404` | [`email_channel_not_found`](/errors#email_channel_not_found) | `from` no es un buzón conectado a tu organización. |
| `502` | [`email_send_failed`](/errors#email_send_failed) | El proveedor de correo rechazó el envío o no respondió. Revisa `GET /v1/senders/{id}/health`. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Marcar o archivar un correo {#email-action}

<p class="endpoint"><span class="method post">POST</span><code>/v1/email/actions</code><span class="scope">Permiso: <code>messages:write</code></span></p>

Marca un correo como leído o no leído, o lo archiva, en el buzón del proveedor.

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `from` | string · **obligatorio** | Buzón conectado (Gmail, Outlook o IMAP/SMTP), exactamente como aparece en `GET /v1/senders`. |
| `message_id` | string · **obligatorio** | `message.id` del correo. |
| `action` | string · **obligatorio** | `mark_read`, `mark_unread` o `archive`. |

### Ejemplo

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

### Respuesta `200`

```json
{
  "ok": true,
  "provider": "gmail",
  "channel_id": "0b7e3d91-5c2a-4e6f-8d14-9a3c1f7b2e50",
  "message_id": "18f3c2a9b7e4d610",
  "action": "archive"
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `400` | [`invalid_email_action`](/errors#invalid_email_action) | `action` debe ser `mark_read`, `mark_unread` o `archive`, con `message_id`. |
| `404` | [`email_channel_not_found`](/errors#email_channel_not_found) | `from` no es un buzón conectado a tu organización. |
| `502` | [`email_action_failed`](/errors#email_action_failed) | El proveedor de correo rechazó la acción. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Crear un borrador {#create-draft}

<p class="endpoint"><span class="method post">POST</span><code>/v1/email/drafts</code><span class="scope">Permiso: <code>messages:write</code></span></p>

Guarda un borrador en el buzón del proveedor, para que una persona lo revise antes de enviarlo. Responde `201`.

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `from` | string · **obligatorio** | Buzón conectado (Gmail, Outlook o IMAP/SMTP), exactamente como aparece en `GET /v1/senders`. |
| `to` | string · **obligatorio** | Destinatario. |
| `subject` | string · **obligatorio** | Asunto. |
| `body` | string · opcional | Texto plano. Manda `body`, `html` o los dos. |
| `html` | string · opcional | Versión HTML. Con `body`, el correo lleva las dos. |
| `attachments` | array · opcional | Hasta 10 archivos y 20 MB en total: `{ "filename", "content_type", "content_base64" }`. |

### Ejemplo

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

### Respuesta `201`

```json
{
  "ok": true,
  "provider": "gmail",
  "channel_id": "0b7e3d91-5c2a-4e6f-8d14-9a3c1f7b2e50",
  "draft_id": "r-5823719046512398"
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `404` | [`email_channel_not_found`](/errors#email_channel_not_found) | `from` no es un buzón conectado a tu organización. |
| `400` | [`invalid_email_attachments`](/errors#invalid_email_attachments) | Algún adjunto no tiene `filename`, `content_type` o `content_base64`, su formato no se admite o pasan de 10 archivos o 20 MB. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Reemplazar un borrador {#update-draft}

<p class="endpoint"><span class="method put">PUT</span><code>/v1/email/drafts/{draftId}</code><span class="scope">Permiso: <code>messages:write</code></span></p>

Reemplaza el contenido completo de un borrador.

### Parámetros de ruta

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `draftId` | string · **obligatorio** | `draft_id` del borrador. |

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `from` | string · **obligatorio** | Buzón conectado (Gmail, Outlook o IMAP/SMTP), exactamente como aparece en `GET /v1/senders`. |
| `to` | string · **obligatorio** | Destinatario. |
| `subject` | string · **obligatorio** | Asunto. |
| `body` | string · opcional | Texto plano. Manda `body`, `html` o los dos. |
| `html` | string · opcional | Versión HTML. Con `body`, el correo lleva las dos. |
| `attachments` | array · opcional | Hasta 10 archivos y 20 MB en total: `{ "filename", "content_type", "content_base64" }`. |

### Ejemplo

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

### Respuesta `200`

```json
{
  "ok": true,
  "provider": "gmail",
  "channel_id": "0b7e3d91-5c2a-4e6f-8d14-9a3c1f7b2e50",
  "draft_id": "r-5823719046512398"
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `404` | [`email_channel_not_found`](/errors#email_channel_not_found) | `from` no es un buzón conectado a tu organización. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Enviar un borrador {#send-draft}

<p class="endpoint"><span class="method post">POST</span><code>/v1/email/drafts/{draftId}/send</code><span class="scope">Permiso: <code>messages:write</code></span></p>

Envía un borrador tal como está guardado.

### Parámetros de ruta

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `draftId` | string · **obligatorio** | `draft_id` del borrador. |

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `from` | string · **obligatorio** | Buzón conectado (Gmail, Outlook o IMAP/SMTP), exactamente como aparece en `GET /v1/senders`. |

### Ejemplo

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

### Respuesta `200`

```json
{
  "ok": true,
  "provider": "gmail",
  "channel_id": "0b7e3d91-5c2a-4e6f-8d14-9a3c1f7b2e50",
  "draft_id": "r-5823719046512398",
  "message_id": "18f3c2a9b7e4d610"
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `404` | [`email_channel_not_found`](/errors#email_channel_not_found) | `from` no es un buzón conectado a tu organización. |
| `502` | [`email_send_failed`](/errors#email_send_failed) | El proveedor de correo rechazó el envío o no respondió. Revisa `GET /v1/senders/{id}/health`. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

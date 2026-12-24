# mailboxes {#mailboxes}

Connect Gmail, Outlook or any IMAP/SMTP mailbox and use it as another channel: emails reach the Inbox and your webhooks, and you send, reply and forward with the API. All three options use exactly the same routes, so you can change providers without touching your code.

Email does not have a 24-hour window: you can write whenever you want, within the limits of your provider.

## 1. Connect the mailbox {#connect}

| Proveedor | En el portal | Qué necesitas |
| --- | --- | --- |
| Gmail | **Conectar canales > Gmail** | Iniciar sesión en Google y aceptar los permisos. |
| Outlook | **Conectar canales > Outlook** | Iniciar sesión en Microsoft. |
| Otro | **Conectar canales > Otro correo (IMAP/SMTP)** | Servidores IMAP y SMTP, puertos, usuario y contraseña de aplicación. |

With IMAP/SMTP, Easyhook tests both connections before saving and requires TLS or STARTTLS. Receive only emails that arrive after connecting, checking every minute; it doesn't matter the previous mailbox. If your provider offers application passwords, use one instead of your main password.

Al terminar, la dirección aparece en `GET /v1/senders`. Esa dirección es tu `from`.

## 2. Send an email {#send}

```bash
curl -X POST https://api.easyhook.dev/v1/messages/email \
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

Si mandas `body` y `html`, el correo lleva las dos versiones. Para adjuntar archivos (hasta 10 y 20 MB en total) agrega `attachments` con `filename`, `content_type` y `content_base64`.

## 3. Receive emails {#receive}

Suscribe un webhook a `message.*` con `providers: ["gmail"]` (u `outlook`, `imap_smtp`). Cada correo llega así:

```json
{
  "type": "message.received",
  "channel": "gmail",
  "account": { "id": "ventas@example.com" },
  "contact": { "id": "cliente@example.com", "name": "Ana" },
  "message": {
    "id": "18f3c2a9b7e4d610",
    "type": "text",
    "subject": "Re: Tu cotización",
    "text": "Gracias, ¿incluye envío?",
    "html": "<p>Gracias, ¿incluye envío?</p>",
    "thread_id": "18f3c2a9b7e4d600",
    "attachments": []
  }
}
```

`html` viene del remitente: trátalo como no confiable y sanitízalo antes de mostrarlo. Los adjuntos traen `media_asset_id` para [descargarlos](/reference/media#download-media) con una llave que tenga `media:read`.

## 4. Reply in the same thread {#reply}

Usa la misma ruta de envío con `reply_to_message_id`, el `message.id` del correo que llegó. Easyhook pone el asunto, el hilo y los encabezados correctos:

```bash
curl -X POST https://api.easyhook.dev/v1/messages/email \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "ventas@example.com",
    "to": "cliente@example.com",
    "subject": "Re: Tu cotización",
    "body": "Sí, el envío está incluido.",
    "reply_to_message_id": "18f3c2a9b7e4d610"
  }'
```

## More operations {#more}

| Qué quieres hacer | Ruta |
| --- | --- |
| Reenviar con una nota | [`POST /v1/messages/email/forward`](/reference/email#forward-email) |
| Marcar leído, no leído o archivar | [`POST /v1/email/actions`](/reference/email#email-action) |
| Dejar un borrador para que alguien lo revise | [`POST /v1/email/drafts`](/reference/email#create-draft) |
| Enviar ese borrador | [`POST /v1/email/drafts/{draft_id}/send`](/reference/email#send-draft) |
| Leer el historial de un cliente | [`GET /v1/conversations/{contact}/messages`](/reference/conversations#list-messages) con el correo codificado (`cliente%40example.com`) |

Actions and drafts occur in the actual mailbox: a mail archived by API also appears archived in Gmail.

## AI and mail agents {#agents}

Un agente puede leer y contestar correo con el [servidor MCP](/mcp) (`list_conversations`, `get_recent_messages`, `send_email`). Si quieres que una persona apruebe cada respuesta, haz que el agente cree borradores en vez de enviar.

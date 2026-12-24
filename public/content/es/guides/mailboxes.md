# Buzones de correo {#mailboxes}

Conecta Gmail, Outlook o cualquier buzón IMAP/SMTP y úsalo como un canal más: los correos llegan al Inbox y a tus webhooks, y envías, respondes y reenvías con la API. Las tres opciones usan exactamente las mismas rutas, así que puedes cambiar de proveedor sin tocar tu código.

El correo no tiene ventana de 24 horas: puedes escribir cuando quieras, dentro de los límites de tu proveedor.

## 1. Conecta el buzón {#connect}

| Proveedor | En el portal | Qué necesitas |
| --- | --- | --- |
| Gmail | **Conectar canales > Gmail** | Iniciar sesión en Google y aceptar los permisos. |
| Outlook | **Conectar canales > Outlook** | Iniciar sesión en Microsoft. |
| Otro | **Conectar canales > Otro correo (IMAP/SMTP)** | Servidores IMAP y SMTP, puertos, usuario y contraseña de aplicación. |

Con IMAP/SMTP, Easyhook prueba las dos conexiones antes de guardar y exige TLS o STARTTLS. Recibe solo correos que lleguen después de conectar, revisando cada minuto; no importa el buzón anterior. Si tu proveedor ofrece contraseñas de aplicación, usa una en vez de tu contraseña principal.

Al terminar, la dirección aparece en `GET /v1/senders`. Esa dirección es tu `from`.

## 2. Envía un correo {#send}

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

## 3. Recibe correos {#receive}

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

## 4. Responde en el mismo hilo {#reply}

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

## Más operaciones {#more}

| Qué quieres hacer | Ruta |
| --- | --- |
| Reenviar con una nota | [`POST /v1/messages/email/forward`](/reference/email#forward-email) |
| Marcar leído, no leído o archivar | [`POST /v1/email/actions`](/reference/email#email-action) |
| Dejar un borrador para que alguien lo revise | [`POST /v1/email/drafts`](/reference/email#create-draft) |
| Enviar ese borrador | [`POST /v1/email/drafts/{draft_id}/send`](/reference/email#send-draft) |
| Leer el historial de un cliente | [`GET /v1/conversations/{contact}/messages`](/reference/conversations#list-messages) con el correo codificado (`cliente%40example.com`) |

Las acciones y los borradores ocurren en el buzón real: un correo archivado por API también aparece archivado en Gmail.

## Agentes de IA y correo {#agents}

Un agente puede leer y contestar correo con el [servidor MCP](/mcp) (`list_conversations`, `get_recent_messages`, `send_email`). Si quieres que una persona apruebe cada respuesta, haz que el agente cree borradores en vez de enviar.

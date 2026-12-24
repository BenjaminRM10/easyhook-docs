# Receber mensagens {#receive}

Cuando un cliente te escribe, Easyhook manda un evento a tu servidor con un `POST`. El formato es el mismo en todos los canales. Esta guía crea la suscripción, verifica la firma y responde bien.

## 1. Prepara una URL {#url}

Necesitas una URL HTTPS pública que acepte `POST` con JSON. Para probar sin servidor, usa una URL temporal de un servicio como webhook.site; para desarrollo local, un túnel como `cloudflared` o `ngrok`.

## 2. Crea la suscripción {#create}

```bash
curl -X POST https://api.easyhook.dev/v1/webhooks \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Mi servidor",
    "url": "https://example.com/webhooks/easyhook",
    "providers": ["whatsapp"],
    "events": ["message.*", "status.*"],
    "scope": { "type": "organization" }
  }'
```

La respuesta trae `secret` **una sola vez**. Guárdalo en una variable de entorno: con él verificas cada entrega.

```json
{
  "webhook": { "id": "15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f", "status": "active" },
  "secret": "whsec_3f9c2a71d8e4b6…"
}
```

- `providers` elige los canales; `["*"]` los recibe todos.
- `events` filtra: `message.*` son los mensajes que llegan y `status.*` las confirmaciones de entrega y lectura. La lista está en [Eventos de webhook](/webhooks#filters).
- `scope` limita a un número (`{ "type": "phone", "from": "15550100002" }`), a una cuenta de WhatsApp Business (`waba`) o a un canal (`channel`).

También puedes crearla en el portal, en **Webhooks**.

## 3. Verifica la firma {#verify}

Cada entrega trae `X-Easyhook-Signature: sha256=<hex>`: es el HMAC-SHA256 del cuerpo exacto que recibiste, con tu `secret`. Calcúlalo sobre los bytes crudos, antes de convertirlos a JSON.

```javascript
import { createHmac, timingSafeEqual } from "node:crypto";
import { createServer } from "node:http";

const secret = process.env.EASYHOOK_WEBHOOK_SECRET;

function isValid(rawBody, header) {
  const expected = "sha256=" + createHmac("sha256", secret).update(rawBody).digest("hex");
  return header?.length === expected.length && timingSafeEqual(Buffer.from(header), Buffer.from(expected));
}

createServer((req, res) => {
  const chunks = [];
  req.on("data", (chunk) => chunks.push(chunk));
  req.on("end", () => {
    const rawBody = Buffer.concat(chunks);
    if (!isValid(rawBody, req.headers["x-easyhook-signature"])) {
      res.writeHead(401).end();
      return;
    }
    res.writeHead(200).end();
    const event = JSON.parse(rawBody);
    console.log(event.type, event.contact?.id, event.message?.text);
  });
}).listen(3000);
```

```python
import hashlib
import hmac
import json
import os

from flask import Flask, request

app = Flask(__name__)
secret = os.environ["EASYHOOK_WEBHOOK_SECRET"].encode()


@app.post("/webhooks/easyhook")
def easyhook():
    raw_body = request.get_data()
    expected = "sha256=" + hmac.new(secret, raw_body, hashlib.sha256).hexdigest()
    if not hmac.compare_digest(expected, request.headers.get("X-Easyhook-Signature", "")):
        return "", 401
    event = json.loads(raw_body)
    print(event["type"], event.get("contact", {}).get("id"), event.get("message", {}).get("text"))
    return "", 200
```

## 4. Lee el evento {#event}

Un mensaje de texto de WhatsApp llega así:

```json
{
  "id": "7ef9509d-8dc2-43d5-9887-1eb7abe3a12e",
  "type": "message.received",
  "channel": "whatsapp",
  "account": { "id": "109876543210987", "phone": "15550100002" },
  "contact": { "id": "15550100003", "name": "Ana" },
  "message": {
    "id": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY",
    "type": "text",
    "text": "¿Ya quedó mi pedido?",
    "timestamp": "2027-01-08T16:00:00.000Z"
  }
}
```

Para contestar, usa `account.id` (o el número) como `from` y `contact.id` como `to` en [Enviar un texto](/reference/messages#send-text). Los demás tipos de mensaje y eventos están en [Eventos de webhook](/webhooks).

## 5. Responde rápido {#respond}

- Responde `2xx` en menos de 10 segundos. Guarda el evento y procésalo después; no llames a otros servicios antes de responder.
- Cualquier otra respuesta, o ninguna, cuenta como fallo. Easyhook reintenta hasta cinco veces con espera creciente y respeta `Retry-After`.
- Easyhook no sigue redirecciones: la URL debe responder directamente.
- La misma entrega puede llegar dos veces. Usa `id` del evento (o el encabezado `X-Easyhook-Delivery`) para descartar duplicados.
- Si tu URL responde `404` o `410` muchas veces seguidas, Easyhook pausa la suscripción y te avisa por correo. Reanúdala con [`POST /v1/webhooks/{id}/resume`](/reference/webhooks#resume-webhook).

Recibir eventos y entregarlos no tiene costo.

## Recuperar eventos perdidos {#recover}

- Las entregas que fallaron se reintentan con [`POST /v1/webhooks/{id}/replay`](/reference/webhooks#replay-webhook). Conservan su `id`.
- Para cargar el historial importado de la app de WhatsApp Business en un sistema nuevo, usa [Reenviar el historial](/reference/webhooks#start-history-replay).
- Para pausar sin borrar la suscripción, usa [`POST /v1/webhooks/{id}/pause`](/reference/webhooks#pause-webhook).

## Otras formas de autenticar {#auth-types}

Si tu servidor no puede verificar HMAC, crea la suscripción con `auth_type`:

| `auth_type` | Qué recibes |
| --- | --- |
| `hmac` (por defecto) | `X-Easyhook-Signature: sha256=<hex>` |
| `bearer` | `Authorization: Bearer <secret>` |
| `custom_header` | El encabezado que nombres en `auth_header_name`, con el secreto |
| `none` | Nada. Solo para pruebas. |

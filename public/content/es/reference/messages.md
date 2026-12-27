# Mensajes

Envía texto, medios, botones, plantillas y Flows por WhatsApp y los demás canales con las mismas rutas. `from` decide el canal: Easyhook busca ese remitente dentro de la organización de la llave y nunca usa otro.

WhatsApp solo acepta texto, medios, botones y Flows dentro de las 24 horas siguientes al último mensaje del cliente. Fuera de esa ventana manda una [plantilla](/guides/templates).

## Enviar un texto {#send-text}

<p class="endpoint"><span class="method post">POST</span><code>/v1/messages/text</code><span class="scope">Permiso: <code>messages:write</code></span></p>

Envía un mensaje de texto por WhatsApp, SMS, Messenger, Instagram, Telegram, Mercado Libre o TikTok. Los SMS no admiten `at`.

- Manda `Idempotency-Key` con un valor estable por operación. Si repites la llamada con la misma llave, no se cobra dos veces y los programados devuelven el registro original.

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `from` | string · **obligatorio** | Remitente de la organización: número de WhatsApp en dígitos internacionales o el `account_id` de otro canal. Consúltalo en `GET /v1/senders`. |
| `to` | string · **obligatorio** | Destinatario. En WhatsApp, el teléfono en dígitos internacionales o el BSUID que llega en los webhooks. En otros canales, el ID del contacto que llega en los webhooks. |
| `body` | string · **obligatorio** | Texto del mensaje. |
| `channel` | string · opcional | Solo si el mismo `from` existe en dos canales (`whatsapp`, `messenger`, `instagram`, `telegram`, `sms`, `mercadolibre`, `tiktok`). Si falta, la API responde `409 ambiguous_sender`. |
| `at` | string · opcional | Fecha y hora ISO 8601 con al menos 30 segundos de anticipación. Sin zona horaria se interpreta como UTC. Ver [Programar envíos](/guides/scheduling#schedule). |
| `expires_at` | string · opcional | Límite para iniciar un intento de envío. Usa una fecha ISO 8601 con zona horaria posterior a `at`. Por defecto, `at` + 15 minutos. |
| `client_reference` | string · opcional | Tu identificador, hasta 200 caracteres. Vuelve en los webhooks del envío programado y de su entrega. |
| `phone_id` | string · opcional | ID de Easyhook del número (UUID). Alternativa antigua a `from`; si mandas los dos deben coincidir. |

### Ejemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/messages/text" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "to": "15550100003",
    "body": "Hola, tu pedido ya salió."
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
    "body": "Hola, tu pedido ya salió."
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
        "body": "Hola, tu pedido ya salió."
    },
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "ok": true,
  "wamid": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY"
}
```

En otros canales responde `provider`, `channel_id` y `message_id`. Si programaste el envío, responde `202` con `scheduled_message.id`.

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `400` | [`invalid_scheduled_at`](/errors#invalid_scheduled_at) | Usa una fecha y hora ISO 8601 en `at`. |
| `400` | [`scheduled_at_too_soon`](/errors#scheduled_at_too_soon) | Elige una hora al menos 30 segundos posterior al momento en que la API recibe la solicitud. |
| `400` | [`scheduled_at_required_for_expiry`](/errors#scheduled_at_required_for_expiry) | Si incluyes `expires_at`, indica también `at`. |
| `400` | [`invalid_scheduled_expires_at`](/errors#invalid_scheduled_expires_at) | Indica en `expires_at` una fecha y hora ISO 8601 posterior a `at`, con zona horaria explícita. |
| `409` | [`customer_service_window_closed`](/errors#customer_service_window_closed) | Pasaron más de 24 horas desde el último mensaje del cliente, o no hay mensaje suyo. Manda una plantilla aprobada. |
| `400` | [`invalid_whatsapp_recipient`](/errors#invalid_whatsapp_recipient) | `to` no es un teléfono internacional ni un BSUID de WhatsApp. Incluye el código de país. |
| `404` | [`phone_not_found`](/errors#phone_not_found) | Ese número no está conectado a tu organización. Lista los tuyos con `GET /v1/senders`. |
| `409` | [`ambiguous_sender`](/errors#ambiguous_sender) | El mismo `from` existe en varios canales. Repite con `channel` usando uno de `available_channels`. |
| `409` | [`sender_identifier_mismatch`](/errors#sender_identifier_mismatch) | `phone_id` es de WhatsApp pero `channel` pide otro canal. |
| `409` | [`scheduled_customer_service_window_closed`](/errors#scheduled_customer_service_window_closed) | A la hora de `at` la ventana de 24 horas estará cerrada. Programa una plantilla. |
| `422` | [`scheduled_sms_not_supported`](/errors#scheduled_sms_not_supported) | Los SMS no se pueden programar todavía. |
| `422` | [`meta_send_failed`](/errors#meta_send_failed) | Meta rechazó el envío. `meta_code` trae el código de Meta. `422` no se reintenta, `429` sí (respeta `retry_after_seconds`) y `502` es un fallo temporal. Ver [códigos de Meta](/errors#meta). |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Enviar un archivo {#send-media}

<p class="endpoint"><span class="method post">POST</span><code>/v1/messages/media</code><span class="scope">Permiso: <code>messages:write</code></span></p>

Envía una imagen, video, audio, documento o sticker. El archivo puede venir de tu [biblioteca de medios](/reference/media) (`media_name`), de un enlace HTTPS público (`link`) o de un ID del proveedor (`id`). Usa solo uno.

- TikTok solo acepta imágenes. El MMS programado todavía no existe.

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `from` | string · **obligatorio** | Remitente de la organización: número de WhatsApp en dígitos internacionales o el `account_id` de otro canal. Consúltalo en `GET /v1/senders`. |
| `to` | string · **obligatorio** | Destinatario. En WhatsApp, el teléfono en dígitos internacionales o el BSUID que llega en los webhooks. En otros canales, el ID del contacto que llega en los webhooks. |
| `type` | string · **obligatorio** | `image`, `video`, `audio`, `document` o `sticker`. |
| `media_name` | string · opcional | Nombre de un archivo de tu biblioteca. |
| `link` | string · opcional | URL HTTPS pública, sin credenciales. |
| `id` | string · opcional | ID del archivo ya subido al proveedor. |
| `caption` | string · opcional | Texto debajo de la imagen, video o documento. |
| `filename` | string · opcional | Nombre que ve el cliente en un documento. |
| `channel` | string · opcional | Solo si el mismo `from` existe en dos canales (`whatsapp`, `messenger`, `instagram`, `telegram`, `sms`, `mercadolibre`, `tiktok`). Si falta, la API responde `409 ambiguous_sender`. |
| `at` | string · opcional | Fecha y hora ISO 8601 con al menos 30 segundos de anticipación. Sin zona horaria se interpreta como UTC. Ver [Programar envíos](/guides/scheduling#schedule). |
| `expires_at` | string · opcional | Límite para iniciar un intento de envío. Usa una fecha ISO 8601 con zona horaria posterior a `at`. Por defecto, `at` + 15 minutos. |
| `client_reference` | string · opcional | Tu identificador, hasta 200 caracteres. Vuelve en los webhooks del envío programado y de su entrega. |

### Ejemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/messages/media" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "to": "15550100003",
    "type": "document",
    "media_name": "catalogo-2027",
    "caption": "Este es el catálogo."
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
    "caption": "Este es el catálogo."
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
        "caption": "Este es el catálogo."
    },
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "ok": true,
  "wamid": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY"
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `400` | [`invalid_scheduled_at`](/errors#invalid_scheduled_at) | Usa una fecha y hora ISO 8601 en `at`. |
| `400` | [`scheduled_at_too_soon`](/errors#scheduled_at_too_soon) | Elige una hora al menos 30 segundos posterior al momento en que la API recibe la solicitud. |
| `400` | [`scheduled_at_required_for_expiry`](/errors#scheduled_at_required_for_expiry) | Si incluyes `expires_at`, indica también `at`. |
| `400` | [`invalid_scheduled_expires_at`](/errors#invalid_scheduled_expires_at) | Indica en `expires_at` una fecha y hora ISO 8601 posterior a `at`, con zona horaria explícita. |
| `409` | [`customer_service_window_closed`](/errors#customer_service_window_closed) | Pasaron más de 24 horas desde el último mensaje del cliente, o no hay mensaje suyo. Manda una plantilla aprobada. |
| `400` | [`unsupported_media_type`](/errors#unsupported_media_type) | `type` debe ser `image`, `video`, `audio`, `document` o `sticker`. |
| `400` | [`ambiguous_media_reference`](/errors#ambiguous_media_reference) | Mandaste más de una fuente de archivo. Usa solo una de `media_name`, `link` o `id`. |
| `400` | [`invalid_media_url`](/errors#invalid_media_url) | `link` debe ser una URL HTTPS pública y sin credenciales. |
| `404` | [`media_asset_not_found`](/errors#media_asset_not_found) | No existe un archivo con ese nombre o ID en tu biblioteca. |
| `409` | [`media_type_mismatch`](/errors#media_type_mismatch) | El archivo de la biblioteca no coincide con `type` (por ejemplo, un PDF como `image`). |
| `400` | [`sms_media_link_required`](/errors#sms_media_link_required) | Un MMS solo acepta archivos por `link`. |
| `409` | [`scheduled_customer_service_window_closed`](/errors#scheduled_customer_service_window_closed) | A la hora de `at` la ventana de 24 horas estará cerrada. Programa una plantilla. |
| `422` | [`scheduled_mms_not_supported`](/errors#scheduled_mms_not_supported) | Los MMS no se pueden programar todavía. |
| `422` | [`meta_send_failed`](/errors#meta_send_failed) | Meta rechazó el envío. `meta_code` trae el código de Meta. `422` no se reintenta, `429` sí (respeta `retry_after_seconds`) y `502` es un fallo temporal. Ver [códigos de Meta](/errors#meta). |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Enviar una plantilla {#send-template}

<p class="endpoint"><span class="method post">POST</span><code>/v1/messages/template</code><span class="scope">Permiso: <code>messages:write</code></span></p>

Envía una plantilla de WhatsApp aprobada por Meta. Es la única forma de escribirle a un cliente fuera de la ventana de 24 horas. Ver [Plantillas](/guides/templates).

- Sin `at`, manda `Idempotency-Key` (1 a 255 caracteres). Un reintento con la misma llave devuelve el mismo `wamid` durante 25 horas y no envía dos veces.

- Si el número tiene el [consentimiento](/guides/consent) activo, el cliente necesita opt-in registrado.

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `from` | string · **obligatorio** | Remitente de la organización: número de WhatsApp en dígitos internacionales o el `account_id` de otro canal. Consúltalo en `GET /v1/senders`. |
| `to` | string · **obligatorio** | Destinatario. En WhatsApp, el teléfono en dígitos internacionales o el BSUID que llega en los webhooks. En otros canales, el ID del contacto que llega en los webhooks. |
| `template` | object · **obligatorio** | `{ "name", "language" }`, o `{ "meta_template_id" }`. Solo `name` funciona si ese nombre existe en un solo idioma. |
| `parameters` | object · opcional | Variables: `{ "body": ["Ana", "A-1024"] }` o por nombre `{ "body": { "order_id": "A-1024" } }`. También `header`. |
| `components` | array · opcional | Componentes de Meta tal cual. Reemplazan a `parameters`. |
| `media` | object · opcional | Medio del encabezado: exactamente uno de `name` (biblioteca), `link` o `id`. Los documentos aceptan `filename`. Sin él se usa el de la aprobación. |
| `template_id` | string · opcional | ID local antiguo de la plantilla. Usa `template`. |
| `at` | string · opcional | Fecha y hora ISO 8601 con al menos 30 segundos de anticipación. Sin zona horaria se interpreta como UTC. Ver [Programar envíos](/guides/scheduling#schedule). |
| `expires_at` | string · opcional | Límite para iniciar un intento de envío. Usa una fecha ISO 8601 con zona horaria posterior a `at`. Por defecto, `at` + 15 minutos. |
| `client_reference` | string · opcional | Tu identificador, hasta 200 caracteres. Vuelve en los webhooks del envío programado y de su entrega. |

### Ejemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/messages/template" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Idempotency-Key: pedido-A-1024-listo" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "to": "15550100003",
    "template": {
      "name": "pedido_listo",
      "language": "es_MX"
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
    "Idempotency-Key": "pedido-A-1024-listo",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "15550100002",
    "to": "15550100003",
    "template": {
      "name": "pedido_listo",
      "language": "es_MX"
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
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}", "Idempotency-Key": "pedido-A-1024-listo"},
    json={
        "from": "15550100002",
        "to": "15550100003",
        "template": {
            "name": "pedido_listo",
            "language": "es_MX"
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

### Respuesta `200`

```json
{
  "ok": true,
  "wamid": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY"
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `400` | [`invalid_scheduled_at`](/errors#invalid_scheduled_at) | Usa una fecha y hora ISO 8601 en `at`. |
| `400` | [`scheduled_at_too_soon`](/errors#scheduled_at_too_soon) | Elige una hora al menos 30 segundos posterior al momento en que la API recibe la solicitud. |
| `400` | [`scheduled_at_required_for_expiry`](/errors#scheduled_at_required_for_expiry) | Si incluyes `expires_at`, indica también `at`. |
| `400` | [`invalid_scheduled_expires_at`](/errors#invalid_scheduled_expires_at) | Indica en `expires_at` una fecha y hora ISO 8601 posterior a `at`, con zona horaria explícita. |
| `404` | [`phone_or_template_not_found`](/errors#phone_or_template_not_found) | No hay una plantilla con esa referencia en la cuenta de `from`. Sincroniza con `POST /v1/templates/sync`. |
| `409` | [`template_not_approved`](/errors#template_not_approved) | La plantilla existe pero Meta no la ha aprobado. |
| `409` | [`opt_in_required`](/errors#opt_in_required) | El número exige opt-in y este contacto no lo tiene. Regístralo con `POST /v1/consent`. |
| `409` | [`recipient_opted_out`](/errors#recipient_opted_out) | El contacto pidió no recibir mensajes. No se envían plantillas. |
| `400` | [`invalid_template_media_reference`](/errors#invalid_template_media_reference) | `media` debe tener exactamente uno de `name`, `link` o `id`, y `link` debe ser HTTPS público. |
| `409` | [`idempotency_request_in_progress`](/errors#idempotency_request_in_progress) | Otra petición con la misma llave sigue en curso. Reintenta más tarde con la misma llave. |
| `409` | [`idempotency_key_reused_with_different_request`](/errors#idempotency_key_reused_with_different_request) | Usaste la llave con un cuerpo distinto. Usa una llave nueva para cada operación. |
| `409` | [`idempotency_result_unknown`](/errors#idempotency_result_unknown) | No se sabe si el intento anterior llegó a Meta. Revisa la entrega antes de hacer otra cosa; no mandes otro mensaje automáticamente. |
| `409` | [`idempotency_key_expired`](/errors#idempotency_key_expired) | El recibo de esa llave expiró (25 horas) y la llave queda usada. Revisa la entrega antes de crear otra operación. |
| `422` | [`meta_send_failed`](/errors#meta_send_failed) | Meta rechazó el envío. `meta_code` trae el código de Meta. `422` no se reintenta, `429` sí (respeta `retry_after_seconds`) y `502` es un fallo temporal. Ver [códigos de Meta](/errors#meta). |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Enviar botones {#send-interactive}

<p class="endpoint"><span class="method post">POST</span><code>/v1/messages/interactive</code><span class="scope">Permiso: <code>messages:write</code></span></p>

Envía un texto con hasta 3 botones por WhatsApp, Messenger, Instagram, Telegram o TikTok. Un botón `reply` devuelve su `payload` en el evento `message.quick_reply`; uno `url` abre una página.

- WhatsApp acepta hasta tres `reply` o un solo `url`, no ambos. TikTok solo acepta `reply`.

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `from` | string · **obligatorio** | Remitente de la organización: número de WhatsApp en dígitos internacionales o el `account_id` de otro canal. Consúltalo en `GET /v1/senders`. |
| `to` | string · **obligatorio** | Destinatario. En WhatsApp, el teléfono en dígitos internacionales o el BSUID que llega en los webhooks. En otros canales, el ID del contacto que llega en los webhooks. |
| `body` | string · **obligatorio** | Texto que acompaña a los botones. |
| `buttons` | array · **obligatorio** | De 1 a 3. `{ "type": "reply", "title", "payload" }` o `{ "type": "url", "title", "url" }`. `title` hasta 20 caracteres; `payload` hasta 64 bytes. |
| `channel` | string · opcional | Solo si el mismo `from` existe en dos canales (`whatsapp`, `messenger`, `instagram`, `telegram`, `sms`, `mercadolibre`, `tiktok`). Si falta, la API responde `409 ambiguous_sender`. |

### Ejemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/messages/interactive" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "to": "15550100003",
    "body": "¿Confirmas tu cita del viernes?",
    "buttons": [
      {
        "type": "reply",
        "title": "Confirmar",
        "payload": "cita_ok"
      },
      {
        "type": "reply",
        "title": "Cambiar",
        "payload": "cita_cambio"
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
    "body": "¿Confirmas tu cita del viernes?",
    "buttons": [
      {
        "type": "reply",
        "title": "Confirmar",
        "payload": "cita_ok"
      },
      {
        "type": "reply",
        "title": "Cambiar",
        "payload": "cita_cambio"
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
        "body": "¿Confirmas tu cita del viernes?",
        "buttons": [
            {
                "type": "reply",
                "title": "Confirmar",
                "payload": "cita_ok"
            },
            {
                "type": "reply",
                "title": "Cambiar",
                "payload": "cita_cambio"
            }
        ]
    },
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "ok": true,
  "wamid": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY"
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `409` | [`customer_service_window_closed`](/errors#customer_service_window_closed) | Pasaron más de 24 horas desde el último mensaje del cliente, o no hay mensaje suyo. Manda una plantilla aprobada. |
| `422` | [`interactive_buttons_not_compatible`](/errors#interactive_buttons_not_compatible) | WhatsApp no mezcla botones `reply` y `url` en el mismo mensaje. |
| `422` | [`operation_not_supported`](/errors#operation_not_supported) | Ese canal no tiene esta operación (por ejemplo, reacciones en Messenger). No se cobra. |
| `422` | [`meta_send_failed`](/errors#meta_send_failed) | Meta rechazó el envío. `meta_code` trae el código de Meta. `422` no se reintenta, `429` sí (respeta `retry_after_seconds`) y `502` es un fallo temporal. Ver [códigos de Meta](/errors#meta). |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Enviar respuestas rápidas {#send-quick-replies}

<p class="endpoint"><span class="method post">POST</span><code>/v1/messages/quick-replies</code><span class="scope">Permiso: <code>messages:write</code></span></p>

Envía un texto con 1 a 13 opciones por Messenger o Instagram. La opción elegida llega como `message.quick_reply`. Para WhatsApp usa [botones](#send-interactive).

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `from` | string · **obligatorio** | Remitente de la organización: número de WhatsApp en dígitos internacionales o el `account_id` de otro canal. Consúltalo en `GET /v1/senders`. |
| `to` | string · **obligatorio** | Destinatario. En WhatsApp, el teléfono en dígitos internacionales o el BSUID que llega en los webhooks. En otros canales, el ID del contacto que llega en los webhooks. |
| `body` | string · **obligatorio** | Pregunta o texto. |
| `quick_replies` | array · **obligatorio** | `{ "title", "payload" }`. `title` hasta 20 caracteres; `payload` hasta 1,000. |

### Ejemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/messages/quick-replies" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "1784140173180435",
    "to": "27481212444850810",
    "body": "¿Con quién quieres hablar?",
    "quick_replies": [
      {
        "title": "Ventas",
        "payload": "sales"
      },
      {
        "title": "Soporte",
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
    "body": "¿Con quién quieres hablar?",
    "quick_replies": [
      {
        "title": "Ventas",
        "payload": "sales"
      },
      {
        "title": "Soporte",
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
        "body": "¿Con quién quieres hablar?",
        "quick_replies": [
            {
                "title": "Ventas",
                "payload": "sales"
            },
            {
                "title": "Soporte",
                "payload": "support"
            }
        ]
    },
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "ok": true,
  "provider": "instagram",
  "channel_id": "6f1d7a52-0c4e-4f3b-9a51-2d7f0c3b8e11",
  "message_id": "aWdfZAG1faXRlbToxOklHTWVzc2FnZA"
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `422` | [`operation_not_supported`](/errors#operation_not_supported) | Ese canal no tiene esta operación (por ejemplo, reacciones en Messenger). No se cobra. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Enviar un Flow {#send-flow}

<p class="endpoint"><span class="method post">POST</span><code>/v1/messages/flow</code><span class="scope">Permiso: <code>messages:write</code></span></p>

Envía un [Flow](/reference/flows) publicado de WhatsApp dentro de la ventana de 24 horas. Las respuestas llegan como `flow.submitted`.

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `from` | string · **obligatorio** | Remitente de la organización: número de WhatsApp en dígitos internacionales o el `account_id` de otro canal. Consúltalo en `GET /v1/senders`. |
| `to` | string · **obligatorio** | Destinatario. En WhatsApp, el teléfono en dígitos internacionales o el BSUID que llega en los webhooks. En otros canales, el ID del contacto que llega en los webhooks. |
| `flow_name` | string · opcional | Nombre del Flow. Usa uno de `flow_name`, `flow_id` (ID de Meta) o `flow_local_id` (ID de `GET /v1/flows`). |
| `body` | string · **obligatorio** | Texto sobre el botón. |
| `cta` | string · **obligatorio** | Texto del botón que abre el Flow. |
| `flow_token` | string · opcional | Tu identificador para correlacionar la respuesta. Si falta, Easyhook genera uno. |
| `footer` | string · opcional | Pie del mensaje. |

### Ejemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/messages/flow" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "to": "15550100003",
    "flow_name": "encuesta_servicio",
    "body": "Cuéntanos cómo te fue.",
    "cta": "Responder",
    "flow_token": "pedido-A-1024"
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
    "flow_name": "encuesta_servicio",
    "body": "Cuéntanos cómo te fue.",
    "cta": "Responder",
    "flow_token": "pedido-A-1024"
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
        "flow_name": "encuesta_servicio",
        "body": "Cuéntanos cómo te fue.",
        "cta": "Responder",
        "flow_token": "pedido-A-1024"
    },
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "ok": true,
  "wamid": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY"
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `409` | [`customer_service_window_closed`](/errors#customer_service_window_closed) | Pasaron más de 24 horas desde el último mensaje del cliente, o no hay mensaje suyo. Manda una plantilla aprobada. |
| `404` | [`phone_or_flow_not_found`](/errors#phone_or_flow_not_found) | No hay un Flow con esa referencia en la cuenta de `from`. |
| `409` | [`flow_not_published`](/errors#flow_not_published) | El Flow existe pero no está publicado en Meta. |
| `409` | [`consent_not_enabled`](/errors#consent_not_enabled) | El consentimiento no está activo en esta cuenta. Actívalo con `POST /v1/consent/enable`. |
| `422` | [`meta_send_failed`](/errors#meta_send_failed) | Meta rechazó el envío. `meta_code` trae el código de Meta. `422` no se reintenta, `429` sí (respeta `retry_after_seconds`) y `502` es un fallo temporal. Ver [códigos de Meta](/errors#meta). |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Responder citando un mensaje {#reply}

<p class="endpoint"><span class="method post">POST</span><code>/v1/messages/reply</code><span class="scope">Permiso: <code>messages:write</code></span></p>

Envía un texto que aparece como respuesta a un mensaje anterior. Funciona en WhatsApp, Messenger, Instagram, Telegram y TikTok.

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `from` | string · **obligatorio** | Remitente de la organización: número de WhatsApp en dígitos internacionales o el `account_id` de otro canal. Consúltalo en `GET /v1/senders`. |
| `to` | string · **obligatorio** | Destinatario. En WhatsApp, el teléfono en dígitos internacionales o el BSUID que llega en los webhooks. En otros canales, el ID del contacto que llega en los webhooks. |
| `message_id` | string · **obligatorio** | ID del mensaje que citas. |
| `body` | string · **obligatorio** | Texto de la respuesta. |
| `channel` | string · opcional | Solo si el mismo `from` existe en dos canales (`whatsapp`, `messenger`, `instagram`, `telegram`, `sms`, `mercadolibre`, `tiktok`). Si falta, la API responde `409 ambiguous_sender`. |

### Ejemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/messages/reply" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "to": "15550100003",
    "message_id": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY",
    "body": "Sí, lo tenemos en talla M."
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
    "body": "Sí, lo tenemos en talla M."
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
        "body": "Sí, lo tenemos en talla M."
    },
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "ok": true,
  "wamid": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY"
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `409` | [`customer_service_window_closed`](/errors#customer_service_window_closed) | Pasaron más de 24 horas desde el último mensaje del cliente, o no hay mensaje suyo. Manda una plantilla aprobada. |
| `422` | [`operation_not_supported`](/errors#operation_not_supported) | Ese canal no tiene esta operación (por ejemplo, reacciones en Messenger). No se cobra. |
| `422` | [`meta_send_failed`](/errors#meta_send_failed) | Meta rechazó el envío. `meta_code` trae el código de Meta. `422` no se reintenta, `429` sí (respeta `retry_after_seconds`) y `502` es un fallo temporal. Ver [códigos de Meta](/errors#meta). |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Reaccionar a un mensaje {#react}

<p class="endpoint"><span class="method post">POST</span><code>/v1/messages/reaction</code><span class="scope">Permiso: <code>messages:write</code></span></p>

Pone o quita una reacción en WhatsApp o Telegram. Un `emoji` vacío quita la reacción actual.

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `from` | string · **obligatorio** | Remitente de la organización: número de WhatsApp en dígitos internacionales o el `account_id` de otro canal. Consúltalo en `GET /v1/senders`. |
| `to` | string · **obligatorio** | Destinatario. En WhatsApp, el teléfono en dígitos internacionales o el BSUID que llega en los webhooks. En otros canales, el ID del contacto que llega en los webhooks. |
| `message_id` | string · **obligatorio** | ID del mensaje del proveedor que llegó en el webhook. En WhatsApp es el `wamid`. |
| `emoji` | string · **obligatorio** | Un emoji, o `""` para quitar. |

### Ejemplo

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

### Respuesta `200`

```json
{
  "ok": true,
  "wamid": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY"
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `400` | [`invalid_reaction_emoji`](/errors#invalid_reaction_emoji) | `emoji` debe ser un solo emoji o vacío. |
| `422` | [`operation_not_supported`](/errors#operation_not_supported) | Ese canal no tiene esta operación (por ejemplo, reacciones en Messenger). No se cobra. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Marcar como leído {#mark-read}

<p class="endpoint"><span class="method post">POST</span><code>/v1/messages/read</code><span class="scope">Permiso: <code>messages:write</code></span></p>

Marca un mensaje recibido como leído en WhatsApp, Messenger, Instagram o TikTok. En WhatsApp el cliente ve las palomitas azules.

- Fuera de WhatsApp, `to` es obligatorio.

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `from` | string · **obligatorio** | Remitente de la organización: número de WhatsApp en dígitos internacionales o el `account_id` de otro canal. Consúltalo en `GET /v1/senders`. |
| `message_id` | string · **obligatorio** | ID del mensaje del proveedor que llegó en el webhook. En WhatsApp es el `wamid`. |
| `to` | string · opcional | Destinatario. En WhatsApp, el teléfono en dígitos internacionales o el BSUID que llega en los webhooks. En otros canales, el ID del contacto que llega en los webhooks. |
| `channel` | string · opcional | Solo si el mismo `from` existe en dos canales (`whatsapp`, `messenger`, `instagram`, `telegram`, `sms`, `mercadolibre`, `tiktok`). Si falta, la API responde `409 ambiguous_sender`. |

### Ejemplo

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

### Respuesta `200`

```json
{
  "ok": true
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `422` | [`operation_not_supported`](/errors#operation_not_supported) | Ese canal no tiene esta operación (por ejemplo, reacciones en Messenger). No se cobra. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Mostrar «escribiendo…» {#typing}

<p class="endpoint"><span class="method post">POST</span><code>/v1/messages/typing</code><span class="scope">Permiso: <code>messages:write</code></span></p>

Muestra el indicador de escritura en WhatsApp, Messenger, Instagram, Telegram o TikTok. Se apaga al enviar tu respuesta o cuando expira (unos 25 segundos en WhatsApp).

- Fuera de WhatsApp, `to` es obligatorio.

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `from` | string · **obligatorio** | Remitente de la organización: número de WhatsApp en dígitos internacionales o el `account_id` de otro canal. Consúltalo en `GET /v1/senders`. |
| `message_id` | string · **obligatorio** | En WhatsApp, el `wamid` del último mensaje del cliente. |
| `to` | string · opcional | Destinatario. En WhatsApp, el teléfono en dígitos internacionales o el BSUID que llega en los webhooks. En otros canales, el ID del contacto que llega en los webhooks. |
| `channel` | string · opcional | Solo si el mismo `from` existe en dos canales (`whatsapp`, `messenger`, `instagram`, `telegram`, `sms`, `mercadolibre`, `tiktok`). Si falta, la API responde `409 ambiguous_sender`. |

### Ejemplo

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

### Respuesta `200`

```json
{
  "ok": true
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `422` | [`operation_not_supported`](/errors#operation_not_supported) | Ese canal no tiene esta operación (por ejemplo, reacciones en Messenger). No se cobra. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Enviar un texto con pausa humana {#humanized-text}

<p class="endpoint"><span class="method post">POST</span><code>/v1/messages/humanized-text</code><span class="scope">Permiso: <code>messages:write</code></span></p>

Marca como leído el último mensaje del cliente, espera, muestra «escribiendo…», espera y envía el texto. Si el proveedor rechaza la lectura o la escritura, el texto se envía igual y `controls` dice qué pasó.

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `from` | string · **obligatorio** | Remitente de la organización: número de WhatsApp en dígitos internacionales o el `account_id` de otro canal. Consúltalo en `GET /v1/senders`. |
| `to` | string · **obligatorio** | Destinatario. En WhatsApp, el teléfono en dígitos internacionales o el BSUID que llega en los webhooks. En otros canales, el ID del contacto que llega en los webhooks. |
| `body` | string · **obligatorio** | Texto del mensaje. |
| `message_id` | string · opcional | Mensaje a marcar como leído. Si falta, usa el último que mandó `to`. |
| `channel` | string · opcional | Solo si el mismo `from` existe en dos canales (`whatsapp`, `messenger`, `instagram`, `telegram`, `sms`, `mercadolibre`, `tiktok`). Si falta, la API responde `409 ambiguous_sender`. |

### Ejemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/messages/humanized-text" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "to": "15550100003",
    "body": "Déjame revisarlo. Sí tenemos disponibilidad."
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
    "body": "Déjame revisarlo. Sí tenemos disponibilidad."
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
        "body": "Déjame revisarlo. Sí tenemos disponibilidad."
    },
)
print(response.status_code, response.json())
```

### Respuesta `200`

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

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `404` | [`latest_inbound_message_not_found`](/errors#latest_inbound_message_not_found) | No hay un mensaje reciente de ese contacto. Manda `message_id` o espera a que escriba. |
| `409` | [`customer_service_window_closed`](/errors#customer_service_window_closed) | Pasaron más de 24 horas desde el último mensaje del cliente, o no hay mensaje suyo. Manda una plantilla aprobada. |
| `422` | [`operation_not_supported`](/errors#operation_not_supported) | Ese canal no tiene esta operación (por ejemplo, reacciones en Messenger). No se cobra. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Subir y enviar un archivo (Messenger, Instagram) {#send-channel-file}

<p class="endpoint"><span class="method post">POST</span><code>/v1/messages/channel/media/upload</code><span class="scope">Permiso: <code>messages:write</code></span></p>

Sube un archivo en base64, lo guarda temporalmente y lo envía por Messenger o Instagram con un enlace de corta duración. Responde el `media_asset_id` local.

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `from` | string · **obligatorio** | Remitente de la organización: número de WhatsApp en dígitos internacionales o el `account_id` de otro canal. Consúltalo en `GET /v1/senders`. |
| `to` | string · **obligatorio** | Destinatario. En WhatsApp, el teléfono en dígitos internacionales o el BSUID que llega en los webhooks. En otros canales, el ID del contacto que llega en los webhooks. |
| `type` | string · **obligatorio** | `image`, `video`, `audio` o `file`. |
| `file_name` | string · **obligatorio** | Nombre del archivo. |
| `file_type` | string · **obligatorio** | Tipo MIME, por ejemplo `image/png`. |
| `file_base64` | string · **obligatorio** | Contenido del archivo en base64. |

### Ejemplo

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

### Respuesta `200`

```json
{
  "ok": true,
  "provider": "messenger",
  "channel_id": "6f1d7a52-0c4e-4f3b-9a51-2d7f0c3b8e11",
  "message_id": "m_9QzA1b",
  "media_asset_id": "0c2b6f9e-7a41-4d1e-9b35-8f2a6d4c1e90"
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `400` | [`invalid_file_base64`](/errors#invalid_file_base64) | `file_base64` no es base64 válido. |
| `400` | [`unsupported_or_too_large_media`](/errors#unsupported_or_too_large_media) | El tipo de archivo no se admite o pesa más de lo permitido. |
| `404` | [`channel_not_found`](/errors#channel_not_found) | El canal de `from` no existe en tu organización o está desconectado. |
| `502` | [`channel_media_upload_send_failed`](/errors#channel_media_upload_send_failed) | El archivo se guardó pero el proveedor no lo aceptó. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Enviar un archivo por enlace (Messenger, Instagram) {#send-channel-media}

<p class="endpoint"><span class="method post">POST</span><code>/v1/messages/channel/media</code><span class="scope">Permiso: <code>messages:write</code></span></p>

> **Obsoleto.** Usa [Enviar un archivo](#send-media), que acepta los mismos canales.

Envía un archivo por Messenger, Instagram, Telegram o TikTok con un enlace HTTPS público o un ID del proveedor.

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `from` | string · **obligatorio** | Remitente de la organización: número de WhatsApp en dígitos internacionales o el `account_id` de otro canal. Consúltalo en `GET /v1/senders`. |
| `to` | string · **obligatorio** | Destinatario. En WhatsApp, el teléfono en dígitos internacionales o el BSUID que llega en los webhooks. En otros canales, el ID del contacto que llega en los webhooks. |
| `type` | string · **obligatorio** | `image`, `video`, `audio` o `file`. |
| `link` | string · opcional | URL HTTPS pública. Usa `link` o `id`. |
| `id` | string · opcional | ID del adjunto en el proveedor. |
| `filename` | string · opcional | Nombre para archivos `file`. |

### Ejemplo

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

### Respuesta `200`

```json
{
  "ok": true,
  "provider": "messenger",
  "channel_id": "6f1d7a52-0c4e-4f3b-9a51-2d7f0c3b8e11",
  "message_id": "m_9QzA1b"
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `404` | [`channel_not_found`](/errors#channel_not_found) | El canal de `from` no existe en tu organización o está desconectado. |
| `502` | [`channel_media_send_failed`](/errors#channel_media_send_failed) | El proveedor del canal rechazó el archivo o no respondió. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Enviar texto por canal {#send-channel-text}

<p class="endpoint"><span class="method post">POST</span><code>/v1/messages/channel/text</code><span class="scope">Permiso: <code>messages:write</code></span></p>

> **Obsoleto.** Usa [Enviar un texto](#send-text). Esta ruta responde con el encabezado `Deprecation: true`.

Envía texto por Messenger, Instagram, Telegram, Mercado Libre o TikTok.

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `from` | string · **obligatorio** | Remitente de la organización: número de WhatsApp en dígitos internacionales o el `account_id` de otro canal. Consúltalo en `GET /v1/senders`. |
| `to` | string · **obligatorio** | Destinatario. En WhatsApp, el teléfono en dígitos internacionales o el BSUID que llega en los webhooks. En otros canales, el ID del contacto que llega en los webhooks. |
| `body` | string · **obligatorio** | Texto del mensaje. |

### Ejemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/messages/channel/text" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "1784140173180435",
    "to": "27481212444850810",
    "body": "Hola, ¿en qué te ayudo?"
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
    "body": "Hola, ¿en qué te ayudo?"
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
        "body": "Hola, ¿en qué te ayudo?"
    },
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "ok": true,
  "provider": "messenger",
  "channel_id": "6f1d7a52-0c4e-4f3b-9a51-2d7f0c3b8e11",
  "message_id": "m_9QzA1b"
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `404` | [`channel_not_found`](/errors#channel_not_found) | El canal de `from` no existe en tu organización o está desconectado. |
| `502` | [`channel_send_failed`](/errors#channel_send_failed) | El proveedor del canal rechazó el texto o no respondió. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Enviar (ruta antigua) {#send-legacy}

<p class="endpoint"><span class="method post">POST</span><code>/v1/messages/send</code><span class="scope">Permiso: <code>messages:write</code></span></p>

> **Obsoleto.** Usa [Enviar un texto](#send-text). Solo acepta `type: "text"`.

Primera ruta de envío de Easyhook. Sigue activa para integraciones existentes.

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `from` | string · **obligatorio** | Remitente de la organización: número de WhatsApp en dígitos internacionales o el `account_id` de otro canal. Consúltalo en `GET /v1/senders`. |
| `to` | string · **obligatorio** | Destinatario. En WhatsApp, el teléfono en dígitos internacionales o el BSUID que llega en los webhooks. En otros canales, el ID del contacto que llega en los webhooks. |
| `body` | string · **obligatorio** | Texto del mensaje. |
| `type` | string · opcional | Solo `text`. |

### Ejemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/messages/send" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "to": "15550100003",
    "type": "text",
    "body": "Hola"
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
    "body": "Hola"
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
        "body": "Hola"
    },
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "ok": true,
  "wamid": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY"
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `400` | [`unsupported_message_type`](/errors#unsupported_message_type) | La ruta no acepta ese `type`. |
| `409` | [`customer_service_window_closed`](/errors#customer_service_window_closed) | Pasaron más de 24 horas desde el último mensaje del cliente, o no hay mensaje suyo. Manda una plantilla aprobada. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Enviar un SMS {#send-sms}

<p class="endpoint"><span class="method post">POST</span><code>/v1/messages/sms</code><span class="scope">Permiso: <code>telephony:write</code> o <code>messages:write</code></span></p>

> **Obsoleto.** Usa [Enviar un texto](#send-text) con un número de [Telefonía](/telecom) en `from`.

Envía SMS o MMS desde un número comprado en Easyhook. `media_urls` lo convierte en MMS.

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `from` | string · **obligatorio** | Número de Easyhook en formato E.164 (`+1...`). |
| `to` | string · **obligatorio** | Destino en formato E.164. |
| `body` | string · **obligatorio** | Texto del mensaje. |
| `media_urls` | array · opcional | URLs HTTPS públicas para MMS. |

### Ejemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/messages/sms" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "+13125550100",
    "to": "+13125550199",
    "body": "Tu código es 482913"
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
    "body": "Tu código es 482913"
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
        "body": "Tu código es 482913"
    },
)
print(response.status_code, response.json())
```

### Respuesta `202`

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

El costo final se ajusta cuando el operador confirma los segmentos.

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `400` | [`invalid_or_missing_telecom_message_fields`](/errors#invalid_or_missing_telecom_message_fields) | Faltan `from`, `to` o `body`, o no están en formato E.164 (`+13125550100`). |
| `404` | [`telecom_number_not_found`](/errors#telecom_number_not_found) | Ese número de Telefonía no es de tu organización. |
| `409` | [`telecom_capability_not_available`](/errors#telecom_capability_not_available) | El número no tiene la capacidad indicada en `required_capability` (por ejemplo, `mms`). |
| `400` | [`telecom_message_limits_exceeded`](/errors#telecom_message_limits_exceeded) | El texto pasa de 1,600 caracteres o hay más de 10 archivos. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

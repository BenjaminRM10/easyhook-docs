# Plantillas

Las plantillas son mensajes aprobados por Meta. Son lo único que puedes enviar fuera de la ventana de 24 horas. Viven en la cuenta de WhatsApp Business (WABA): todos sus números las comparten. Para enviarlas usa [Enviar una plantilla](/reference/messages#send-template); el paso a paso está en la [guía](/guides/templates).

## Listar plantillas {#list-templates}

<p class="endpoint"><span class="method get">GET</span><code>/v1/templates</code><span class="scope">Permiso: <code>templates:read</code></span></p>

Devuelve las plantillas de la cuenta de WhatsApp Business de `from`, con su estado en Meta. Si acabas de crear una en WhatsApp Manager, primero [sincroniza](#sync-templates).

### Parámetros de consulta

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `from` | string · **obligatorio** | Número de WhatsApp de tu organización. Easyhook usa su cuenta de WhatsApp Business. También acepta `phone_id` o `waba_id`. |
| `waba_id` | string · opcional | Cuenta de WhatsApp Business: UUID de Easyhook o ID de Meta. Alternativa a `from`. |

### Ejemplo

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

### Respuesta `200`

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

`id` es el ID de Easyhook; `template_id` es el de Meta.

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `404` | [`phone_not_found`](/errors#phone_not_found) | Ese número no está conectado a tu organización. Lista los tuyos con `GET /v1/senders`. |
| `409` | [`sender_waba_mismatch`](/errors#sender_waba_mismatch) | El remitente no pertenece al `waba_id` indicado. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Sincronizar con Meta {#sync-templates}

<p class="endpoint"><span class="method post">POST</span><code>/v1/templates/sync</code><span class="scope">Permiso: <code>templates:write</code></span></p>

Trae de Meta las plantillas de la cuenta y actualiza estado, calidad, idioma, categoría y componentes.

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `from` | string · **obligatorio** | Número de WhatsApp de tu organización. Easyhook usa su cuenta de WhatsApp Business. También acepta `phone_id` o `waba_id`. |

### Ejemplo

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

### Respuesta `200`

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

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `404` | [`phone_not_found`](/errors#phone_not_found) | Ese número no está conectado a tu organización. Lista los tuyos con `GET /v1/senders`. |
| `409` | [`sender_waba_mismatch`](/errors#sender_waba_mismatch) | El remitente no pertenece al `waba_id` indicado. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Revisar la categoría {#classify-template}

<p class="endpoint"><span class="method post">POST</span><code>/v1/templates/classify</code><span class="scope">Permiso: <code>templates:write</code></span></p>

Revisa el texto antes de enviarlo a aprobación y avisa si parece de otra categoría (por ejemplo, una promoción marcada como `UTILITY`). No llama a Meta y no bloquea; Meta decide al final.

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `category` | string · **obligatorio** | `UTILITY`, `MARKETING` o `AUTHENTICATION`. |
| `components` | array · **obligatorio** | Componentes como en la creación. |

### Ejemplo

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

### Respuesta `200`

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

## Crear una plantilla {#create-template}

<p class="endpoint"><span class="method post">POST</span><code>/v1/templates</code><span class="scope">Permiso: <code>templates:write</code></span></p>

Envía la plantilla a Meta para aprobación y guarda una copia. Llega como `PENDING`; el cambio de estado llega por webhook (`template.status_updated`) o al sincronizar.

- Con `Idempotency-Key`, repetir la misma petición devuelve el resultado original con `idempotent_replay: true` y no llama otra vez a Meta.

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `from` | string · **obligatorio** | Número de WhatsApp de tu organización. Easyhook usa su cuenta de WhatsApp Business. También acepta `phone_id` o `waba_id`. |
| `name` | string · **obligatorio** | Minúsculas, números y `_`. |
| `language` | string · **obligatorio** | Código de Meta: `es_MX`, `en_US`, `pt_BR`… |
| `category` | string · **obligatorio** | `UTILITY`, `MARKETING` o `AUTHENTICATION`. |
| `components` | array · **obligatorio** | Componentes de Meta (`HEADER`, `BODY`, `FOOTER`, `BUTTONS`) con ejemplos de cada variable. |
| `parameter_format` | string · opcional | `POSITIONAL` (`{{1}}`, por defecto) o `NAMED` (`{{nombre}}`). |
| `message_send_ttl_seconds` | integer · opcional | Cuánto intenta Meta entregar el mensaje, si la categoría lo permite. |

### Ejemplo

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

### Respuesta `200`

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

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `404` | [`phone_not_found`](/errors#phone_not_found) | Ese número no está conectado a tu organización. Lista los tuyos con `GET /v1/senders`. |
| `409` | [`sender_waba_mismatch`](/errors#sender_waba_mismatch) | El remitente no pertenece al `waba_id` indicado. |
| `409` | [`idempotency_key_reused_with_different_request`](/errors#idempotency_key_reused_with_different_request) | Usaste la llave con un cuerpo distinto. Usa una llave nueva para cada operación. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Subir el medio de un encabezado {#upload-template-media}

<p class="endpoint"><span class="method post">POST</span><code>/v1/templates/media</code><span class="scope">Permiso: <code>templates:write</code></span></p>

Sube la imagen, video o documento de ejemplo que Meta pide para aprobar una plantilla con encabezado. Devuelve el `handle` para `components[].example.header_handle`.

- Si mandas `template_name`, `template_language` y `media_type`, ese archivo queda como medio por defecto al enviar la plantilla.

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `from` | string · **obligatorio** | Número de WhatsApp de tu organización. Easyhook usa su cuenta de WhatsApp Business. También acepta `phone_id` o `waba_id`. |
| `source_url` | string · opcional | URL HTTPS pública del archivo. Mejor para archivos grandes. Usa esto o `file_base64`. |
| `file_base64` | string · opcional | Contenido en base64, con `file_name` y `file_type`. |
| `file_name` | string · opcional | Nombre del archivo (con `file_base64`). |
| `file_type` | string · opcional | Tipo MIME (con `file_base64`). |
| `template_name` | string · opcional | Plantilla a la que se asocia el medio por defecto. |
| `template_language` | string · opcional | Idioma de esa plantilla. |
| `media_type` | string · opcional | `image`, `video` o `document`. |

### Ejemplo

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

### Respuesta `200`

```json
{
  "ok": true,
  "handle": "4::aW1hZ2UvanBlZw==:ARZxY2…"
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `404` | [`phone_not_found`](/errors#phone_not_found) | Ese número no está conectado a tu organización. Lista los tuyos con `GET /v1/senders`. |
| `400` | [`invalid_media_url`](/errors#invalid_media_url) | `link` debe ser una URL HTTPS pública y sin credenciales. |
| `400` | [`unsupported_or_too_large_media`](/errors#unsupported_or_too_large_media) | El tipo de archivo no se admite o pesa más de lo permitido. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Borrar una plantilla {#delete-template}

<p class="endpoint"><span class="method post">POST</span><code>/v1/templates/delete</code><span class="scope">Permiso: <code>templates:write</code></span></p>

Borra la plantilla en Meta y en Easyhook. Meta no deja reutilizar el nombre durante 30 días.

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `from` | string · **obligatorio** | Número de WhatsApp de tu organización. Easyhook usa su cuenta de WhatsApp Business. También acepta `phone_id` o `waba_id`. |
| `template_id` | string · **obligatorio** | `id` de Easyhook que devuelve [Listar plantillas](#list-templates). |

### Ejemplo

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

### Respuesta `200`

```json
{
  "ok": true
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `404` | [`phone_or_template_not_found`](/errors#phone_or_template_not_found) | No hay una plantilla con esa referencia en la cuenta de `from`. Sincroniza con `POST /v1/templates/sync`. |
| `409` | [`sender_waba_mismatch`](/errors#sender_waba_mismatch) | El remitente no pertenece al `waba_id` indicado. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

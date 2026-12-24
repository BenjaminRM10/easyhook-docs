# Webhooks

Una suscripción manda a tu URL los eventos de los canales que elijas: mensajes que llegan, estados de entrega, plantillas, Flows, consentimiento y más. Cada entrega va firmada. Cómo verificar la firma y responder está en [Recibir mensajes](/guides/webhooks); el formato de cada evento, en [Eventos de webhook](/webhooks).

La llave decide la organización. Una llave limitada a ciertos remitentes solo ve y administra sus propias suscripciones.

## Consultar opciones {#webhook-options}

<p class="endpoint"><span class="method get">GET</span><code>/v1/webhooks/options</code><span class="scope">Permiso: <code>webhooks:read</code></span></p>

Devuelve los proveedores, eventos, tipos de alcance y remitentes válidos para crear una suscripción. Usa `scope_identifiers[].value` tal cual en `scope.from`.

### Parámetros de consulta

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `provider` | string · opcional | `whatsapp`, `messenger`, `instagram`, `telegram`, `gmail`, `outlook`, `imap_smtp`, `mercadolibre`, `tiktok`, `sms`, `voice` o `*` (por defecto). |
| `scope_type` | string · opcional | `organization` (por defecto), `waba`, `phone` o `channel`. |

### Ejemplo

```bash
curl "https://api.easyhook.dev/v1/webhooks/options?provider=whatsapp&scope_type=phone" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/webhooks/options?provider=whatsapp&scope_type=phone", {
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
    "https://api.easyhook.dev/v1/webhooks/options?provider=whatsapp&scope_type=phone",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "providers": [
    {
      "name": "WhatsApp",
      "value": "whatsapp"
    }
  ],
  "events": [
    {
      "name": "Messages",
      "value": "message.*",
      "description": "Inbound messages for every supported content type, including button and interactive responses."
    },
    {
      "name": "Text messages",
      "value": "message.text",
      "description": "Inbound text messages."
    }
  ],
  "scope_types": [
    {
      "name": "Entire organization",
      "value": "organization"
    },
    {
      "name": "WhatsApp Business Account",
      "value": "waba"
    },
    {
      "name": "WhatsApp number",
      "value": "phone"
    }
  ],
  "scope_identifiers": [
    {
      "name": "Ventas · 15550100002 · Tienda",
      "value": "15550100002"
    }
  ]
}
```

Recortado: la respuesta trae todos los proveedores y eventos.

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `400` | [`invalid_provider`](/errors#invalid_provider) | `provider` no es un canal conocido. |
| `400` | [`invalid_scope_type`](/errors#invalid_scope_type) | `scope_type` debe ser `organization`, `waba`, `phone` o `channel`. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Crear una suscripción {#create-webhook}

<p class="endpoint"><span class="method post">POST</span><code>/v1/webhooks</code><span class="scope">Permiso: <code>webhooks:write</code></span></p>

Crea la suscripción y devuelve `secret` una sola vez. Guárdalo: con él verificas la firma `X-Easyhook-Signature`. Responde `201`.

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `name` | string · **obligatorio** | Nombre para reconocerla. |
| `url` | string · **obligatorio** | URL HTTPS pública que recibe los eventos. |
| `providers` | array · **obligatorio** | Canales, por ejemplo `["whatsapp"]`. `["*"]` para todos. |
| `events` | array · **obligatorio** | Filtros de evento, por ejemplo `message.*` y `status.*`. `["*"]` para todos. Ver [filtros](/webhooks#filters). |
| `scope` | object · opcional | `{ "type": "organization" }` (por defecto), `{ "type": "waba", "from" }`, `{ "type": "phone", "from" }` o `{ "type": "channel", "from" }`. |
| `auth_type` | string · opcional | `hmac` (por defecto), `bearer`, `custom_header` o `none`. |
| `auth_header_name` | string · opcional | Solo con `custom_header`: nombre del encabezado. No puede ser `Authorization` ni empezar con `X-Easyhook-`. |

### Ejemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/webhooks" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "CRM producción",
    "url": "https://crm.example.com/webhooks/easyhook",
    "providers": [
      "whatsapp"
    ],
    "events": [
      "message.*",
      "status.*"
    ],
    "auth_type": "hmac",
    "scope": {
      "type": "organization"
    }
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/webhooks", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "name": "CRM producción",
    "url": "https://crm.example.com/webhooks/easyhook",
    "providers": [
      "whatsapp"
    ],
    "events": [
      "message.*",
      "status.*"
    ],
    "auth_type": "hmac",
    "scope": {
      "type": "organization"
    }
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/webhooks",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "name": "CRM producción",
        "url": "https://crm.example.com/webhooks/easyhook",
        "providers": [
            "whatsapp"
        ],
        "events": [
            "message.*",
            "status.*"
        ],
        "auth_type": "hmac",
        "scope": {
            "type": "organization"
        }
    },
)
print(response.status_code, response.json())
```

### Respuesta `201`

```json
{
  "webhook": {
    "id": "15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f",
    "name": "CRM producción",
    "url": "https://crm.example.com/webhooks/easyhook",
    "events": [
      "message.*",
      "status.*"
    ],
    "providers": [
      "whatsapp"
    ],
    "scope": {
      "type": "organization",
      "ref": null
    },
    "auth": {
      "type": "hmac",
      "header_name": null
    },
    "status": "active",
    "created_at": "2027-01-08T18:00:00.000Z",
    "updated_at": "2027-01-08T18:00:00.000Z"
  },
  "secret": "whsec_3f9c2a71d8e4b6…"
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `400` | [`invalid_hook_url`](/errors#invalid_hook_url) | `url` debe ser HTTPS y pública. |
| `400` | [`invalid_webhook_scope`](/errors#invalid_webhook_scope) | El alcance no existe o no se pudo resolver. Usa un valor de `GET /v1/webhooks/options`. |
| `400` | [`invalid_webhook_events`](/errors#invalid_webhook_events) | Algún evento no existe o no es compatible con los canales; `invalid` los lista. |
| `400` | [`webhook_events_required`](/errors#webhook_events_required) | `events` no puede ir vacío. |
| `400` | [`webhook_providers_required`](/errors#webhook_providers_required) | `providers` no puede ir vacío. |
| `400` | [`all_events_must_be_selected_alone`](/errors#all_events_must_be_selected_alone) | `*` en `events` va solo, sin otros eventos. |
| `400` | [`all_providers_must_be_selected_alone`](/errors#all_providers_must_be_selected_alone) | `*` en `providers` va solo, sin otros canales. |
| `400` | [`invalid_auth_header_name`](/errors#invalid_auth_header_name) | `auth_header_name` no es válido o está reservado (`Authorization`, `X-Easyhook-*`). |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Listar suscripciones {#list-webhooks}

<p class="endpoint"><span class="method get">GET</span><code>/v1/webhooks</code><span class="scope">Permiso: <code>webhooks:read</code></span></p>

Devuelve las suscripciones de la organización que esta llave puede ver. Nunca incluye el secreto.

### Ejemplo

```bash
curl "https://api.easyhook.dev/v1/webhooks" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/webhooks", {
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
    "https://api.easyhook.dev/v1/webhooks",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "webhooks": [
    {
      "id": "15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f",
      "name": "CRM producción",
      "url": "https://crm.example.com/webhooks/easyhook",
      "events": [
        "message.*",
        "status.*"
      ],
      "providers": [
        "whatsapp"
      ],
      "scope": {
        "type": "organization",
        "ref": null
      },
      "auth": {
        "type": "hmac",
        "header_name": null
      },
      "status": "active",
      "created_at": "2027-01-08T18:00:00.000Z",
      "updated_at": "2027-01-08T18:00:00.000Z"
    }
  ]
}
```

## Consultar una suscripción {#get-webhook}

<p class="endpoint"><span class="method get">GET</span><code>/v1/webhooks/{hookId}</code><span class="scope">Permiso: <code>webhooks:read</code></span></p>

Devuelve una suscripción, con `paused_at` y `pause_reason` si está en pausa.

### Parámetros de ruta

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `hookId` | string · **obligatorio** | `id` de la suscripción. |

### Ejemplo

```bash
curl "https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f", {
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
    "https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "webhook": {
    "id": "15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f",
    "name": "CRM producción",
    "url": "https://crm.example.com/webhooks/easyhook",
    "events": [
      "message.*",
      "status.*"
    ],
    "providers": [
      "whatsapp"
    ],
    "scope": {
      "type": "organization",
      "ref": null
    },
    "auth": {
      "type": "hmac",
      "header_name": null
    },
    "status": "active",
    "created_at": "2027-01-08T18:00:00.000Z",
    "updated_at": "2027-01-08T18:00:00.000Z"
  }
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `404` | [`webhook_not_found`](/errors#webhook_not_found) | No hay una suscripción con ese ID que esta llave pueda ver. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Cambiar los eventos {#update-webhook}

<p class="endpoint"><span class="method patch">PATCH</span><code>/v1/webhooks/{hookId}</code><span class="scope">Permiso: <code>webhooks:write</code></span></p>

Reemplaza la lista de eventos. La URL, el secreto, la autenticación, los canales y el alcance no cambian.

### Parámetros de ruta

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `hookId` | string · **obligatorio** | `id` de la suscripción. |

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `events` | array · **obligatorio** | Nueva lista de filtros. No puede ir vacía. |

### Ejemplo

```bash
curl -X PATCH "https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "events": [
      "message.*",
      "status.*",
      "consent.updated"
    ]
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f", {
  method: "PATCH",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "events": [
      "message.*",
      "status.*",
      "consent.updated"
    ]
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.patch(
    "https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "events": [
            "message.*",
            "status.*",
            "consent.updated"
        ]
    },
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "webhook": {
    "id": "15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f",
    "name": "CRM producción",
    "url": "https://crm.example.com/webhooks/easyhook",
    "events": [
      "message.*",
      "status.*",
      "consent.updated"
    ],
    "providers": [
      "whatsapp"
    ],
    "scope": {
      "type": "organization",
      "ref": null
    },
    "auth": {
      "type": "hmac",
      "header_name": null
    },
    "status": "active",
    "created_at": "2027-01-08T18:00:00.000Z",
    "updated_at": "2027-01-08T18:00:00.000Z"
  }
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `404` | [`webhook_not_found`](/errors#webhook_not_found) | No hay una suscripción con ese ID que esta llave pueda ver. |
| `400` | [`invalid_webhook_events`](/errors#invalid_webhook_events) | Algún evento no existe o no es compatible con los canales; `invalid` los lista. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Pausar una suscripción {#pause-webhook}

<p class="endpoint"><span class="method post">POST</span><code>/v1/webhooks/{hookId}/pause</code><span class="scope">Permiso: <code>webhooks:write</code></span></p>

Deja de entregar eventos sin borrar la suscripción. Los eventos de la pausa no se entregan después; para recuperarlos usa [reintentar](#replay-webhook) o [reenviar historial](#start-history-replay).

### Parámetros de ruta

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `hookId` | string · **obligatorio** | `id` de la suscripción. |

### Ejemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f/pause" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f/pause", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
  },
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f/pause",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "ok": true,
  "webhook": {
    "id": "15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f",
    "name": "CRM producción",
    "url": "https://crm.example.com/webhooks/easyhook",
    "events": [
      "message.*",
      "status.*"
    ],
    "providers": [
      "whatsapp"
    ],
    "scope": {
      "type": "organization",
      "ref": null
    },
    "auth": {
      "type": "hmac",
      "header_name": null
    },
    "status": "paused",
    "created_at": "2027-01-08T18:00:00.000Z",
    "updated_at": "2027-01-08T18:00:00.000Z",
    "paused_at": "2027-01-09T10:00:00.000Z",
    "pause_reason": "manual"
  }
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `404` | [`webhook_not_found`](/errors#webhook_not_found) | No hay una suscripción con ese ID que esta llave pueda ver. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Reanudar una suscripción {#resume-webhook}

<p class="endpoint"><span class="method post">POST</span><code>/v1/webhooks/{hookId}/resume</code><span class="scope">Permiso: <code>webhooks:write</code></span></p>

Vuelve a entregar eventos. También sirve para una suscripción que Easyhook pausó sola porque tu URL respondió `404` o `410` muchas veces seguidas.

### Parámetros de ruta

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `hookId` | string · **obligatorio** | `id` de la suscripción. |

### Ejemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f/resume" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f/resume", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
  },
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f/resume",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "ok": true,
  "webhook": {
    "id": "15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f",
    "name": "CRM producción",
    "url": "https://crm.example.com/webhooks/easyhook",
    "events": [
      "message.*",
      "status.*"
    ],
    "providers": [
      "whatsapp"
    ],
    "scope": {
      "type": "organization",
      "ref": null
    },
    "auth": {
      "type": "hmac",
      "header_name": null
    },
    "status": "active",
    "created_at": "2027-01-08T18:00:00.000Z",
    "updated_at": "2027-01-08T18:00:00.000Z",
    "resumed_at": "2027-01-09T11:00:00.000Z"
  }
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `404` | [`webhook_not_found`](/errors#webhook_not_found) | No hay una suscripción con ese ID que esta llave pueda ver. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Borrar una suscripción {#delete-webhook}

<p class="endpoint"><span class="method delete">DELETE</span><code>/v1/webhooks/{hookId}</code><span class="scope">Permiso: <code>webhooks:write</code></span></p>

Borra la suscripción. Si solo quieres detenerla un tiempo, [páusala](#pause-webhook).

### Parámetros de ruta

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `hookId` | string · **obligatorio** | `id` de la suscripción. |

### Ejemplo

```bash
curl -X DELETE "https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f", {
  method: "DELETE",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
  },
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.delete(
    "https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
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
| `404` | [`webhook_not_found`](/errors#webhook_not_found) | No hay una suscripción con ese ID que esta llave pueda ver. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Reintentar entregas fallidas {#replay-webhook}

<p class="endpoint"><span class="method post">POST</span><code>/v1/webhooks/{hookId}/replay</code><span class="scope">Permiso: <code>webhooks:write</code></span></p>

Vuelve a poner en cola hasta 100 entregas fallidas de esta suscripción, empezando por las más antiguas. No crea eventos nuevos: conservan su ID, así que tu servidor puede descartar duplicados.

### Parámetros de ruta

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `hookId` | string · **obligatorio** | `id` de la suscripción. |

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `limit` | integer · opcional | Máximo de entregas, hasta 100. |
| `sync_id` | string · opcional | Solo las entregas de una sincronización de historial. |

### Ejemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f/replay" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "limit": 100
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f/replay", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "limit": 100
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f/replay",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "limit": 100
    },
)
print(response.status_code, response.json())
```

### Respuesta `202`

```json
{
  "replayed": 2,
  "outbox_ids": [
    "a4c1e7f0-…",
    "b9d2f3a1-…"
  ]
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `404` | [`webhook_not_found`](/errors#webhook_not_found) | No hay una suscripción con ese ID que esta llave pueda ver. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Reenviar el historial {#start-history-replay}

<p class="endpoint"><span class="method post">POST</span><code>/v1/webhooks/{hookId}/history-replays</code><span class="scope">Permiso: <code>webhooks:write</code></span></p>

Vuelve a mandar a esta suscripción los mensajes (`history`) o contactos (`contacts`) importados de la app de WhatsApp Business de un número. Sirve para cargar un CRM nuevo.

### Parámetros de ruta

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `hookId` | string · **obligatorio** | `id` de la suscripción. |

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `phone_id` | string · **obligatorio** | ID de Easyhook del número (UUID). `GET /v1/senders` no lo devuelve: tómalo de `scope.ref` de un webhook con alcance `phone` o del portal. |
| `replay_type` | string · opcional | `history` (por defecto) o `contacts`. |
| `max_events` | integer · opcional | De 1 a 100,000. |

### Ejemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f/history-replays" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "phone_id": "7a1c9e40-2b6d-4f8a-9c3e-5d1b0a7f6e21",
    "replay_type": "history"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f/history-replays", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "phone_id": "7a1c9e40-2b6d-4f8a-9c3e-5d1b0a7f6e21",
    "replay_type": "history"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f/history-replays",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "phone_id": "7a1c9e40-2b6d-4f8a-9c3e-5d1b0a7f6e21",
        "replay_type": "history"
    },
)
print(response.status_code, response.json())
```

### Respuesta `202`

```json
{
  "replay": {
    "id": "c3e8a1f2-5b4d-4c7e-9a0f-1d2b3c4e5f60",
    "status": "queued",
    "replay_type": "history",
    "event_count": 0,
    "batch_count": 0,
    "max_events": null,
    "last_error": null,
    "created_at": "2027-01-09T12:00:00.000Z",
    "updated_at": "2027-01-09T12:00:00.000Z",
    "completed_at": null
  }
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `404` | [`webhook_not_found`](/errors#webhook_not_found) | No hay una suscripción con ese ID que esta llave pueda ver. |
| `404` | [`phone_not_found`](/errors#phone_not_found) | Ese número no está conectado a tu organización. Lista los tuyos con `GET /v1/senders`. |
| `400` | [`invalid_replay_type`](/errors#invalid_replay_type) | `replay_type` debe ser `history` o `contacts`. |
| `400` | [`invalid_max_events`](/errors#invalid_max_events) | `max_events` debe estar entre 1 y 100,000. |
| `400` | [`sync_replay_scope_mismatch`](/errors#sync_replay_scope_mismatch) | La suscripción no cubre ese número o no recibe ese tipo de evento. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Consultar un reenvío de historial {#get-history-replay}

<p class="endpoint"><span class="method get">GET</span><code>/v1/webhooks/{hookId}/history-replays/{replayId}</code><span class="scope">Permiso: <code>webhooks:read</code></span></p>

Devuelve el avance: `status`, eventos y lotes enviados y el último error.

### Parámetros de ruta

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `hookId` | string · **obligatorio** | `id` de la suscripción. |
| `replayId` | string · **obligatorio** | `replay.id`. |

### Ejemplo

```bash
curl "https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f/history-replays/c3e8a1f2-5b4d-4c7e-9a0f-1d2b3c4e5f60" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f/history-replays/c3e8a1f2-5b4d-4c7e-9a0f-1d2b3c4e5f60", {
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
    "https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f/history-replays/c3e8a1f2-5b4d-4c7e-9a0f-1d2b3c4e5f60",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "replay": {
    "id": "c3e8a1f2-5b4d-4c7e-9a0f-1d2b3c4e5f60",
    "status": "completed",
    "replay_type": "history",
    "event_count": 1840,
    "batch_count": 19,
    "max_events": null,
    "last_error": null,
    "created_at": "2027-01-09T12:00:00.000Z",
    "updated_at": "2027-01-09T12:04:10.000Z",
    "completed_at": "2027-01-09T12:04:10.000Z"
  }
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `404` | [`webhook_not_found`](/errors#webhook_not_found) | No hay una suscripción con ese ID que esta llave pueda ver. |
| `404` | [`history_replay_not_found`](/errors#history_replay_not_found) | No hay un reenvío con ese ID para esta suscripción. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

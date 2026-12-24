# Flows

Un Flow es un formulario de varias pantallas dentro de WhatsApp: encuestas, citas, registro. Vive en la cuenta de WhatsApp Business. Para mandarlo a un cliente usa [Enviar un Flow](/reference/messages#send-flow). Cada respuesta se guarda y llega por webhook como `flow.submitted`.

## Listar Flows {#list-flows}

<p class="endpoint"><span class="method get">GET</span><code>/v1/flows</code><span class="scope">Permiso: <code>flows:read</code></span></p>

Devuelve los Flows de la cuenta de WhatsApp Business de `from`.

### Parámetros de consulta

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `from` | string · **obligatorio** | Número de WhatsApp de tu organización. También acepta `phone_id` o `waba_id`. |

### Ejemplo

```bash
curl "https://api.easyhook.dev/v1/flows?from=15550100002" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/flows?from=15550100002", {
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
    "https://api.easyhook.dev/v1/flows?from=15550100002",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "flows": [
    {
      "id": "9b7c2f0e-1d4a-4c55-8e2b-6a3f1c9d0e72",
      "flow_id": "1187654321098765",
      "name": "encuesta_servicio",
      "status": "PUBLISHED",
      "categories": [
        "SURVEY"
      ],
      "data": {},
      "synced_at": "2027-01-08T15:00:00.000Z",
      "created_at": "2027-01-02T18:00:00.000Z",
      "updated_at": "2027-01-08T15:00:00.000Z"
    }
  ]
}
```

`id` es local; `flow_id` es el ID de Meta.

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `404` | [`phone_not_found`](/errors#phone_not_found) | Ese número no está conectado a tu organización. Lista los tuyos con `GET /v1/senders`. |
| `404` | [`waba_not_found`](/errors#waba_not_found) | Esa cuenta de WhatsApp Business no es de tu organización. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Sincronizar con Meta {#sync-flows}

<p class="endpoint"><span class="method post">POST</span><code>/v1/flows/sync</code><span class="scope">Permiso: <code>flows:write</code></span></p>

Trae de Meta los Flows de la cuenta y actualiza los locales.

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `from` | string · **obligatorio** | Número de WhatsApp de tu organización. También acepta `phone_id` o `waba_id`. |

### Ejemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/flows/sync" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/flows/sync", {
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
    "https://api.easyhook.dev/v1/flows/sync",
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
  "count": 2
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `404` | [`phone_not_found`](/errors#phone_not_found) | Ese número no está conectado a tu organización. Lista los tuyos con `GET /v1/senders`. |
| `404` | [`waba_not_found`](/errors#waba_not_found) | Esa cuenta de WhatsApp Business no es de tu organización. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Crear un Flow {#create-flow}

<p class="endpoint"><span class="method post">POST</span><code>/v1/flows</code><span class="scope">Permiso: <code>flows:write</code></span></p>

Crea el Flow en Meta como borrador (`DRAFT`). Para enviarlo, primero [publícalo](#publish-flow).

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `from` | string · **obligatorio** | Número de WhatsApp de tu organización. También acepta `phone_id` o `waba_id`. |
| `name` | string · **obligatorio** | Nombre del Flow en Meta. |
| `categories` | array · **obligatorio** | Categorías de Meta: `SIGN_UP`, `SIGN_IN`, `APPOINTMENT_BOOKING`, `LEAD_GENERATION`, `CONTACT_US`, `CUSTOMER_SUPPORT`, `SURVEY` u `OTHER`. |
| `flow_json` | object · opcional | Definición del Flow (pantallas y campos) en el formato de Meta. |
| `endpoint_uri` | string · opcional | URL de intercambio de datos, solo si el Flow consulta a tu servidor. |

### Ejemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/flows" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "name": "encuesta_servicio",
    "categories": [
      "SURVEY"
    ]
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/flows", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "15550100002",
    "name": "encuesta_servicio",
    "categories": [
      "SURVEY"
    ]
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/flows",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "15550100002",
        "name": "encuesta_servicio",
        "categories": [
            "SURVEY"
        ]
    },
)
print(response.status_code, response.json())
```

### Respuesta `201`

```json
{
  "ok": true,
  "flow_id": "1187654321098765",
  "status": "DRAFT"
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `404` | [`waba_not_found`](/errors#waba_not_found) | Esa cuenta de WhatsApp Business no es de tu organización. |
| `502` | [`meta_flow_create_failed`](/errors#meta_flow_create_failed) | Meta rechazó la creación del Flow; `meta` trae el detalle. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Publicar un Flow {#publish-flow}

<p class="endpoint"><span class="method post">POST</span><code>/v1/flows/{flowId}/publish</code><span class="scope">Permiso: <code>flows:write</code></span></p>

Publica el Flow en Meta. Un Flow publicado ya no se puede editar ni borrar.

### Parámetros de ruta

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `flowId` | string · **obligatorio** | `id` local que devuelve [Listar Flows](#list-flows). |

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `from` | string · **obligatorio** | Número de WhatsApp de tu organización. También acepta `phone_id` o `waba_id`. |

### Ejemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/flows/9b7c2f0e-1d4a-4c55-8e2b-6a3f1c9d0e72/publish" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/flows/9b7c2f0e-1d4a-4c55-8e2b-6a3f1c9d0e72/publish", {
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
    "https://api.easyhook.dev/v1/flows/9b7c2f0e-1d4a-4c55-8e2b-6a3f1c9d0e72/publish",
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
  "flow_id": "1187654321098765",
  "published": true
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `404` | [`flow_not_found`](/errors#flow_not_found) | No hay un Flow con ese ID en la cuenta de `from`. |
| `502` | [`meta_flow_publish_failed`](/errors#meta_flow_publish_failed) | Meta rechazó la publicación; `meta` trae el detalle (por ejemplo, errores del JSON). |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Borrar un Flow {#delete-flow}

<p class="endpoint"><span class="method delete">DELETE</span><code>/v1/flows/{flowId}</code><span class="scope">Permiso: <code>flows:write</code></span></p>

Borra un Flow en borrador en Meta y en Easyhook. Meta no permite borrar los publicados.

### Parámetros de ruta

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `flowId` | string · **obligatorio** | `id` local que devuelve [Listar Flows](#list-flows). |

### Parámetros de consulta

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `from` | string · **obligatorio** | Número de WhatsApp de tu organización. También acepta `phone_id` o `waba_id`. |

### Ejemplo

```bash
curl -X DELETE "https://api.easyhook.dev/v1/flows/9b7c2f0e-1d4a-4c55-8e2b-6a3f1c9d0e72?from=15550100002" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/flows/9b7c2f0e-1d4a-4c55-8e2b-6a3f1c9d0e72?from=15550100002", {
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
    "https://api.easyhook.dev/v1/flows/9b7c2f0e-1d4a-4c55-8e2b-6a3f1c9d0e72?from=15550100002",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "ok": true,
  "flow_id": "1187654321098765",
  "deleted": true,
  "local_deleted": true
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `404` | [`flow_not_found`](/errors#flow_not_found) | No hay un Flow con ese ID en la cuenta de `from`. |
| `409` | [`flow_delete_only_draft`](/errors#flow_delete_only_draft) | Meta solo deja borrar Flows en borrador. |
| `502` | [`meta_flow_delete_failed`](/errors#meta_flow_delete_failed) | Meta rechazó el borrado; `meta` trae el detalle. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Listar respuestas {#list-flow-submissions}

<p class="endpoint"><span class="method get">GET</span><code>/v1/flows/{flowId}/submissions</code><span class="scope">Permiso: <code>flows:read</code></span></p>

Devuelve las respuestas guardadas de un Flow. `flow_token` es el que mandaste al enviarlo.

### Parámetros de ruta

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `flowId` | string · **obligatorio** | `id` local que devuelve [Listar Flows](#list-flows). |

### Parámetros de consulta

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `from` | string · **obligatorio** | Número de WhatsApp de tu organización. También acepta `phone_id` o `waba_id`. |

### Ejemplo

```bash
curl "https://api.easyhook.dev/v1/flows/9b7c2f0e-1d4a-4c55-8e2b-6a3f1c9d0e72/submissions?from=15550100002" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/flows/9b7c2f0e-1d4a-4c55-8e2b-6a3f1c9d0e72/submissions?from=15550100002", {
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
    "https://api.easyhook.dev/v1/flows/9b7c2f0e-1d4a-4c55-8e2b-6a3f1c9d0e72/submissions?from=15550100002",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "submissions": [
    {
      "id": "5d3e9a71-2c4b-4e8f-a1d6-7b0c9e2f4a13",
      "flow_token": "pedido-A-1024",
      "contact_wa_id": "15550100003",
      "action": "complete",
      "screen": "GRACIAS",
      "data": {
        "calificacion": "5"
      },
      "created_at": "2027-01-08T20:00:00.000Z"
    }
  ]
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `404` | [`phone_not_found`](/errors#phone_not_found) | Ese número no está conectado a tu organización. Lista los tuyos con `GET /v1/senders`. |
| `404` | [`flow_not_found`](/errors#flow_not_found) | No hay un Flow con ese ID en la cuenta de `from`. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

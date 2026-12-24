# Cuenta y remitentes

Un remitente es cada número o canal conectado a tu organización: un número de WhatsApp, una página de Messenger, un buzón de Gmail. Su `account_id` o su número es lo que mandas en `from`.

## Probar la llave {#get-me}

<p class="endpoint"><span class="method get">GET</span><code>/v1/me</code><span class="scope">Permiso: cualquier llave válida</span></p>

Devuelve la organización, el ID y los permisos de la llave. Si la llave está limitada a ciertos remitentes, incluye `allowed_numbers` y `allowed_channel_ids`. No se cobra.

### Ejemplo

```bash
curl "https://api.easyhook.dev/v1/me" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/me", {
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
    "https://api.easyhook.dev/v1/me",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "ok": true,
  "tenant_id": "00000000-0000-4000-8000-000000000001",
  "api_key_id": "a1b2c3d4-0000-4000-8000-00000000000a",
  "scopes": [
    "messages:read",
    "messages:write",
    "webhooks:read",
    "webhooks:write"
  ]
}
```

## Listar remitentes {#list-senders}

<p class="endpoint"><span class="method get">GET</span><code>/v1/senders</code><span class="scope">Permiso: cualquier llave válida</span></p>

Devuelve los números y canales que esta llave puede usar, con su salud. En WhatsApp, `account_id` es el Phone Number ID de Meta y `address` es el número; los dos sirven como `from`.

### Ejemplo

```bash
curl "https://api.easyhook.dev/v1/senders" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/senders", {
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
    "https://api.easyhook.dev/v1/senders",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "senders": [
    {
      "provider": "whatsapp",
      "account_id": "109876543210987",
      "name": "Ventas",
      "address": "15550100002",
      "health": {
        "status": "connected",
        "action_required": false,
        "checked_at": "2027-01-09T09:00:00.000Z",
        "code": null,
        "message": null
      }
    },
    {
      "provider": "gmail",
      "account_id": "ventas@example.com",
      "name": "ventas@example.com",
      "address": null,
      "health": {
        "status": "connected",
        "action_required": false,
        "checked_at": "2027-01-09T09:00:00.000Z",
        "code": null,
        "message": null
      }
    }
  ]
}
```

## Consultar la salud de un remitente {#sender-health}

<p class="endpoint"><span class="method get">GET</span><code>/v1/senders/{accountId}/health</code><span class="scope">Permiso: cualquier llave válida</span></p>

Devuelve el último estado conocido: `connected`, `unreachable`, `reauthorization_required` o `unknown`. Con `reauthorization_required`, `action_required` es `true`: hay que reconectar en el portal. Es informativo: no confirma entregas.

### Parámetros de ruta

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `accountId` | string · **obligatorio** | `account_id` de `GET /v1/senders`. En WhatsApp también sirve el número. |

### Ejemplo

```bash
curl "https://api.easyhook.dev/v1/senders/15550100002/health" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/senders/15550100002/health", {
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
    "https://api.easyhook.dev/v1/senders/15550100002/health",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "provider": "whatsapp",
  "account_id": "109876543210987",
  "name": "Ventas",
  "address": "15550100002",
  "health": {
    "status": "connected",
    "action_required": false,
    "checked_at": "2027-01-09T09:00:00.000Z",
    "code": null,
    "message": null
  }
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `404` | [`sender_not_found`](/errors#sender_not_found) | No hay un remitente con ese `account_id` en tu organización. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Desconectar un remitente {#disconnect-sender}

<p class="endpoint"><span class="method delete">DELETE</span><code>/v1/senders/{accountId}</code><span class="scope">Permiso: <code>onboarding:write</code></span></p>

Desconecta el número o canal de tu organización. Los mensajes guardados no se borran. Si ya estaba desconectado responde `already_disconnected: true`.

- Sin `onboarding:write`, esta ruta responde `401 missing_required_scope`. Las llaves antiguas con `messages:write` siguen funcionando.

### Parámetros de ruta

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `accountId` | string · **obligatorio** | `account_id` de `GET /v1/senders`. En WhatsApp también sirve el número. |

### Ejemplo

```bash
curl -X DELETE "https://api.easyhook.dev/v1/senders/1784140173180435" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/senders/1784140173180435", {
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
    "https://api.easyhook.dev/v1/senders/1784140173180435",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "ok": true,
  "provider": "messenger",
  "account_id": "1784140173180435",
  "disconnected": true,
  "secret_removed": true
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `409` | [`ambiguous_sender`](/errors#ambiguous_sender) | El mismo `from` existe en varios canales. Repite con `channel` usando uno de `available_channels`. |
| `502` | [`channel_disconnect_failed`](/errors#channel_disconnect_failed) | No se pudo desconectar el canal. Reintenta. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Guardar el nombre de un contacto {#upsert-contact}

<p class="endpoint"><span class="method put">PUT</span><code>/v1/contacts</code><span class="scope">Permiso: <code>messages:write</code></span></p>

Crea o actualiza el nombre de un contacto de WhatsApp en Easyhook. Si cambia algo, emite `contact.updated`; repetir el mismo valor no hace nada. Meta no permite escribir en la agenda de la app de WhatsApp Business: con `target: "provider"` responde `422 provider_contact_write_unsupported`.

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `from` | string · **obligatorio** | Número de WhatsApp de tu organización. |
| `contact` | string · **obligatorio** | Teléfono o BSUID del contacto. |
| `target` | string · **obligatorio** | `easyhook`. |
| `full_name` | string · opcional | Nombre completo, hasta 200 caracteres. Manda este, `preferred_name` o los dos. |
| `preferred_name` | string · opcional | Cómo prefiere que le llamen. |

### Ejemplo

```bash
curl -X PUT "https://api.easyhook.dev/v1/contacts" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Idempotency-Key: crm-contacto-15550100003-v2" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "contact": "15550100003",
    "target": "easyhook",
    "full_name": "Ana García",
    "preferred_name": "Ana"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/contacts", {
  method: "PUT",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Idempotency-Key": "crm-contacto-15550100003-v2",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "15550100002",
    "contact": "15550100003",
    "target": "easyhook",
    "full_name": "Ana García",
    "preferred_name": "Ana"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.put(
    "https://api.easyhook.dev/v1/contacts",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}", "Idempotency-Key": "crm-contacto-15550100003-v2"},
    json={
        "from": "15550100002",
        "contact": "15550100003",
        "target": "easyhook",
        "full_name": "Ana García",
        "preferred_name": "Ana"
    },
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "ok": true,
  "changed": true,
  "target": "easyhook",
  "provider_contact_book_updated": false,
  "account": {
    "id": "109876543210987",
    "phone": "15550100002"
  },
  "contact": {
    "id": "15550100003",
    "phone": "15550100003",
    "user_id": null,
    "full_name": "Ana García",
    "preferred_name": "Ana",
    "name": "Ana",
    "updated_at": "2027-01-09T18:30:00.000Z"
  }
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `400` | [`invalid_target`](/errors#invalid_target) | `target` debe ser `easyhook` o `provider`. |
| `400` | [`contact_name_too_long`](/errors#contact_name_too_long) | El nombre pasa de 200 caracteres. |
| `422` | [`provider_contact_write_unsupported`](/errors#provider_contact_write_unsupported) | Meta no permite escribir en la agenda de la app de WhatsApp Business. Usa `target: "easyhook"`. |
| `404` | [`phone_not_found`](/errors#phone_not_found) | Ese número no está conectado a tu organización. Lista los tuyos con `GET /v1/senders`. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

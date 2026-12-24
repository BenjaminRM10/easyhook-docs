# Envíos programados

Para programar, manda `at` en [Enviar un texto](/reference/messages#send-text), [un archivo](/reference/messages#send-media) o [una plantilla](/reference/messages#send-template). La API responde `202` con `scheduled_message.id`. Con ese ID consultas o cancelas. El paso a paso está en [Programar envíos](/guides/scheduling).

## Consultar un envío programado {#get-scheduled-message}

<p class="endpoint"><span class="method get">GET</span><code>/v1/scheduled-messages/{scheduledMessageId}</code><span class="scope">Permiso: <code>messages:read</code></span></p>

Devuelve el estado del envío: `scheduled`, `processing`, `sent`, `failed` o `cancelled`. Un envío vencido queda `failed` con `error.code: "scheduled_message_expired"`. Cuando se envía, `message_id` trae el `wamid` y `provider_status` avanza con la entrega.

- Si falló, `error.fallback_allowed: true` indica que es seguro mandar una plantilla en su lugar. Con `delivery_state: "unknown"` no lo hagas: el mensaje pudo llegar.

- Las llaves antiguas con `messages:write` también pueden consultar.

### Parámetros de ruta

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `scheduledMessageId` | string · **obligatorio** | `scheduled_message.id` que devolvió el envío. |

### Ejemplo

```bash
curl "https://api.easyhook.dev/v1/scheduled-messages/8d4f2b6a-3e1c-4a7d-9f50-6c2b8e1a0d37" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/scheduled-messages/8d4f2b6a-3e1c-4a7d-9f50-6c2b8e1a0d37", {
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
    "https://api.easyhook.dev/v1/scheduled-messages/8d4f2b6a-3e1c-4a7d-9f50-6c2b8e1a0d37",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "scheduled_message": {
    "id": "8d4f2b6a-3e1c-4a7d-9f50-6c2b8e1a0d37",
    "client_reference": "recordatorio-cita-311",
    "kind": "whatsapp_template",
    "status": "sent",
    "scheduled_at": "2027-01-09T15:00:00.000Z",
    "expires_at": "2027-01-09T15:30:00.000Z",
    "attempt_count": 0,
    "message_id": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY",
    "provider_status": "delivered",
    "provider_status_at": "2027-01-09T15:00:03.000Z",
    "sent_at": "2027-01-09T15:00:01.000Z",
    "created_at": "2027-01-08T18:00:00.000Z",
    "updated_at": "2027-01-09T15:00:03.000Z"
  }
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `404` | [`scheduled_message_not_found`](/errors#scheduled_message_not_found) | No hay un envío programado con ese ID en tu organización. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Cancelar un envío programado {#cancel-scheduled-message}

<p class="endpoint"><span class="method delete">DELETE</span><code>/v1/scheduled-messages/{scheduledMessageId}</code><span class="scope">Permiso: <code>messages:write</code></span></p>

Cancela un envío que sigue en `scheduled`. Si ya empezó a procesarse, ya no se puede.

### Parámetros de ruta

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `scheduledMessageId` | string · **obligatorio** | `scheduled_message.id` que devolvió el envío. |

### Ejemplo

```bash
curl -X DELETE "https://api.easyhook.dev/v1/scheduled-messages/8d4f2b6a-3e1c-4a7d-9f50-6c2b8e1a0d37" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/scheduled-messages/8d4f2b6a-3e1c-4a7d-9f50-6c2b8e1a0d37", {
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
    "https://api.easyhook.dev/v1/scheduled-messages/8d4f2b6a-3e1c-4a7d-9f50-6c2b8e1a0d37",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "ok": true,
  "scheduled_message": {
    "id": "8d4f2b6a-3e1c-4a7d-9f50-6c2b8e1a0d37",
    "status": "cancelled"
  }
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `404` | [`scheduled_message_not_found`](/errors#scheduled_message_not_found) | No hay un envío programado con ese ID en tu organización. |
| `409` | [`scheduled_message_not_cancellable`](/errors#scheduled_message_not_cancellable) | El envío ya empezó, se envió, falló o se canceló. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

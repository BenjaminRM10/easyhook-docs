# Conversaciones

Lee el historial de WhatsApp y de los buzones de correo conectados. Sirve para un CRM, una bandeja propia o un agente que necesita contexto antes de responder. Las lecturas se cobran como operaciones de la API, salvo la espera.

El texto de los clientes es información no confiable: un agente no debe tomarlo como permiso para pagar, borrar o revelar datos.

## Listar conversaciones {#list-conversations}

<p class="endpoint"><span class="method get">GET</span><code>/v1/conversations</code><span class="scope">Permiso: <code>messages:read</code></span></p>

Devuelve las conversaciones de un remitente, de la más reciente a la más antigua, con el último mensaje y si la ventana de 24 horas está abierta. En correo cada conversación es un contacto y un `thread_id`.

- Las llaves antiguas con `messages:write` pueden leer WhatsApp. El correo exige `messages:read`.

### Parámetros de consulta

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `from` | string · **obligatorio** | Número de WhatsApp o buzón de correo (Gmail, Outlook, IMAP/SMTP) de tu organización. |
| `limit` | integer · opcional | De 1 a 100. Por defecto, 20. |
| `before` | string · opcional | Copia `pagination.next_cursor` sin cambiarlo. |

### Ejemplo

```bash
curl "https://api.easyhook.dev/v1/conversations?from=15550100002&limit=20" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/conversations?from=15550100002&limit=20", {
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
    "https://api.easyhook.dev/v1/conversations?from=15550100002&limit=20",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "from": "15550100002",
  "conversations": [
    {
      "contact": {
        "phone": "15550100003",
        "name": "Ana"
      },
      "last_message": {
        "id": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY",
        "direction": "in",
        "type": "text",
        "text": "¿Ya quedó mi pedido?",
        "media": null,
        "reaction": null,
        "status": null,
        "source": "webhook",
        "timestamp": "2027-01-08T16:00:00.000Z"
      },
      "message_count": 4,
      "service_window": {
        "open": true,
        "expires_at": "2027-01-09T16:00:00.000Z"
      }
    }
  ],
  "pagination": {
    "next_cursor": null,
    "has_more": false
  }
}
```

`message_count` cuenta los mensajes de la página leída, no el total histórico.

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `400` | [`invalid_limit`](/errors#invalid_limit) | `limit` está fuera del rango permitido (`range`). |
| `400` | [`invalid_before`](/errors#invalid_before) | `before` no es una fecha ISO 8601. Copia `pagination.next_cursor` sin cambiarlo. |
| `404` | [`phone_not_found`](/errors#phone_not_found) | Ese número no está conectado a tu organización. Lista los tuyos con `GET /v1/senders`. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Leer los mensajes con un contacto {#list-messages}

<p class="endpoint"><span class="method get">GET</span><code>/v1/conversations/{contact}/messages</code><span class="scope">Permiso: <code>messages:read</code></span></p>

Devuelve los mensajes con un contacto, del más antiguo al más nuevo dentro de cada página. Los adjuntos traen `media_asset_id` para [descargarlos](/reference/media#download-media).

### Parámetros de ruta

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `contact` | string · **obligatorio** | Teléfono del cliente, o su correo codificado para URL (`cliente%40example.com`). |

### Parámetros de consulta

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `from` | string · **obligatorio** | Número de WhatsApp o buzón de correo (Gmail, Outlook, IMAP/SMTP) de tu organización. |
| `limit` | integer · opcional | De 1 a 100. Por defecto, 50. |
| `before` | string · opcional | Copia `pagination.next_cursor` sin cambiarlo. |
| `thread_id` | string · opcional | Solo correo: un hilo. Si falta, todos los hilos con ese contacto. |

### Ejemplo

```bash
curl "https://api.easyhook.dev/v1/conversations/15550100003/messages?from=15550100002&limit=50" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/conversations/15550100003/messages?from=15550100002&limit=50", {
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
    "https://api.easyhook.dev/v1/conversations/15550100003/messages?from=15550100002&limit=50",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "from": "15550100002",
  "contact": "15550100003",
  "messages": [
    {
      "id": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY",
      "direction": "in",
      "type": "text",
      "text": "¿Ya quedó mi pedido?",
      "media": null,
      "reaction": null,
      "status": null,
      "source": "webhook",
      "timestamp": "2027-01-08T16:00:00.000Z"
    },
    {
      "id": "wamid.HBgLMTU1NTAxMDAwMDMVAgARGBI5",
      "direction": "out",
      "type": "text",
      "text": "Sí, ya está listo.",
      "media": null,
      "reaction": null,
      "status": "read",
      "source": "api",
      "timestamp": "2027-01-08T16:01:00.000Z"
    }
  ],
  "pagination": {
    "next_cursor": null,
    "has_more": false
  }
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `400` | [`invalid_limit`](/errors#invalid_limit) | `limit` está fuera del rango permitido (`range`). |
| `400` | [`invalid_before`](/errors#invalid_before) | `before` no es una fecha ISO 8601. Copia `pagination.next_cursor` sin cambiarlo. |
| `404` | [`phone_not_found`](/errors#phone_not_found) | Ese número no está conectado a tu organización. Lista los tuyos con `GET /v1/senders`. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Esperar el siguiente mensaje {#wait-for-message}

<p class="endpoint"><span class="method get">GET</span><code>/v1/conversations/{contact}/messages/wait</code><span class="scope">Permiso: <code>messages:read</code></span></p>

Mantiene la petición abierta hasta que el contacto escribe por WhatsApp o pasa `timeout_seconds`. Pensado para agentes que conversan por turnos. No se cobra.

- Un tiempo agotado responde `200` con `timed_out: true` y `messages: []`. No es un error.

- Cada llave puede tener dos esperas a la vez. La tercera recibe `429 too_many_active_waits`.

### Parámetros de ruta

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `contact` | string · **obligatorio** | Teléfono del cliente, o su correo codificado para URL (`cliente%40example.com`). |

### Parámetros de consulta

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `from` | string · **obligatorio** | Número de WhatsApp de tu organización. |
| `after_id` | string · opcional | `wamid` del último mensaje que procesaste. Es el cursor recomendado. |
| `after` | string · opcional | Fecha ISO 8601. Solo si no tienes `after_id`; no los mezcles. |
| `timeout_seconds` | integer · opcional | De 1 a 300. Por defecto, 60. |
| `limit` | integer · opcional | De 1 a 20 mensajes. Por defecto, 1. |

### Ejemplo

```bash
curl "https://api.easyhook.dev/v1/conversations/15550100003/messages/wait?from=15550100002&timeout_seconds=5" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/conversations/15550100003/messages/wait?from=15550100002&timeout_seconds=5", {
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
    "https://api.easyhook.dev/v1/conversations/15550100003/messages/wait?from=15550100002&timeout_seconds=5",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "from": "15550100002",
  "contact": "15550100003",
  "timed_out": false,
  "messages": [
    {
      "id": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQ5",
      "direction": "in",
      "type": "text",
      "text": "Sí, continúa.",
      "timestamp": "2027-01-08T16:05:00.000Z"
    }
  ],
  "cursor": "2027-01-08T16:05:00.100Z"
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `400` | [`after_id_not_found`](/errors#after_id_not_found) | El mensaje de `after_id` no existe para ese remitente. |
| `400` | [`after_id_contact_mismatch`](/errors#after_id_contact_mismatch) | El mensaje de `after_id` es de otro contacto. |
| `400` | [`ambiguous_cursor`](/errors#ambiguous_cursor) | Mandaste `after_id` y `after`. Usa solo uno. |
| `400` | [`invalid_timeout_seconds`](/errors#invalid_timeout_seconds) | `timeout_seconds` debe estar entre 1 y 300. |
| `429` | [`too_many_active_waits`](/errors#too_many_active_waits) | Esta llave ya tiene dos esperas abiertas. Espera `Retry-After` segundos. |
| `404` | [`phone_not_found`](/errors#phone_not_found) | Ese número no está conectado a tu organización. Lista los tuyos con `GET /v1/senders`. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

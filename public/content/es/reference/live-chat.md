# Live Chat

Live Chat es el chat de Easyhook para tu sitio o app. El navegador nunca usa tu llave de API: crea una sesión con la llave pública del widget (`eh_chat_pk_…`) y un token de Turnstile, y después usa el `access_token` de esa sesión. La configuración del widget está en [Live Chat](/live-chat).

Las dos primeras rutas son para tu servidor, con llave de API. Las demás las llama el navegador.

## Crear un token de identidad {#create-identity-token}

<p class="endpoint"><span class="method post">POST</span><code>/v1/live-chat/identity-tokens</code><span class="scope">Permiso: <code>messages:write</code></span></p>

Desde tu servidor, firma la identidad de un usuario que ya inició sesión en tu app. El token dura 5 minutos; pásalo a [Crear una sesión](#create-session) como `identity_token`.

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `widget_id` | string · **obligatorio** | ID del widget en el portal. |
| `external_user_id` | string · **obligatorio** | ID del usuario en tu sistema. |
| `display_name` | string · opcional | Nombre que ven los agentes. |
| `email` | string · opcional | Correo del usuario. |
| `roles` | array · opcional | Etiquetas tuyas, por ejemplo `["comprador"]`. Easyhook no las interpreta. |
| `metadata` | object · opcional | Datos extra para el Inbox. |

### Ejemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/live-chat/identity-tokens" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "widget_id": "2d7e9f10-3a4b-4c5d-8e6f-7a8b9c0d1e2f",
    "external_user_id": "usr_42",
    "display_name": "Ada",
    "roles": [
      "comprador"
    ]
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/live-chat/identity-tokens", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "widget_id": "2d7e9f10-3a4b-4c5d-8e6f-7a8b9c0d1e2f",
    "external_user_id": "usr_42",
    "display_name": "Ada",
    "roles": [
      "comprador"
    ]
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/live-chat/identity-tokens",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "widget_id": "2d7e9f10-3a4b-4c5d-8e6f-7a8b9c0d1e2f",
        "external_user_id": "usr_42",
        "display_name": "Ada",
        "roles": [
            "comprador"
        ]
    },
)
print(response.status_code, response.json())
```

### Respuesta `201`

```json
{
  "identity_token": "eh_chat_id_eyJhbGciOi…",
  "expires_in": 300
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `404` | [`live_chat_widget_not_found`](/errors#live_chat_widget_not_found) | No hay un widget activo con ese `widget_id` en tu organización. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Crear una conversación de la app {#create-app-conversation}

<p class="endpoint"><span class="method post">POST</span><code>/v1/live-chat/app/conversations</code><span class="scope">Permiso: <code>messages:write</code></span></p>

Desde tu servidor, crea una conversación directa o un grupo entre usuarios de tu app.

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `widget_id` | string · **obligatorio** | ID del widget. |
| `from` | string · **obligatorio** | `external_user_id` de quien la crea. |
| `kind` | string · **obligatorio** | `direct` o `group`. |
| `members` | array · **obligatorio** | `external_user_id` de los demás miembros. |
| `title` | string · opcional | Nombre del grupo. |

### Ejemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/live-chat/app/conversations" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "widget_id": "2d7e9f10-3a4b-4c5d-8e6f-7a8b9c0d1e2f",
    "from": "usr_42",
    "kind": "direct",
    "members": [
      "usr_77"
    ]
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/live-chat/app/conversations", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "widget_id": "2d7e9f10-3a4b-4c5d-8e6f-7a8b9c0d1e2f",
    "from": "usr_42",
    "kind": "direct",
    "members": [
      "usr_77"
    ]
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/live-chat/app/conversations",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "widget_id": "2d7e9f10-3a4b-4c5d-8e6f-7a8b9c0d1e2f",
        "from": "usr_42",
        "kind": "direct",
        "members": [
            "usr_77"
        ]
    },
)
print(response.status_code, response.json())
```

### Respuesta `201`

```json
{
  "id": "ehconv_4k2m9q7x1p3v8w5z",
  "kind": "direct",
  "title": null,
  "members": [
    "usr_42",
    "usr_77"
  ],
  "updated_at": "2027-01-09T18:00:00.000Z"
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `404` | [`live_chat_widget_not_found`](/errors#live_chat_widget_not_found) | No hay un widget activo con ese `widget_id` en tu organización. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Crear una sesión {#create-session}

<p class="endpoint"><span class="method post">POST</span><code>/v1/live-chat/sessions</code><span class="scope">Permiso: llave pública del widget y <code>Origin</code></span></p>

El navegador abre una sesión de visitante. Responde un `access_token` de 15 minutos, un `refresh_token` de un solo uso y el `conversation_id`. Sin `identity_token`, Easyhook crea un visitante anónimo nuevo.

- El `Origin` debe estar en la lista de orígenes del widget.

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `public_key` | string · **obligatorio** | Llave pública del widget (`eh_chat_pk_…`). |
| `turnstile_token` | string · **obligatorio** | Respuesta de Cloudflare Turnstile. |
| `identity_token` | string · opcional | De [Crear un token de identidad](#create-identity-token), para usuarios con sesión. |
| `display_name` | string · opcional | Nombre del visitante. |
| `email` | string · opcional | Correo del visitante. |

### Ejemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/live-chat/sessions" \
  -H "Origin: https://tienda.example.com" \
  -H "Content-Type: application/json" \
  -d '{
    "public_key": "eh_chat_pk_Q2xpZW50ZTQy_vB3kR8mN1pX6sT9wY2zA5cD7",
    "turnstile_token": "TURNSTILE_RESPONSE",
    "display_name": "Ada"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/live-chat/sessions", {
  method: "POST",
  headers: {
    "Origin": "https://tienda.example.com",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "public_key": "eh_chat_pk_Q2xpZW50ZTQy_vB3kR8mN1pX6sT9wY2zA5cD7",
    "turnstile_token": "TURNSTILE_RESPONSE",
    "display_name": "Ada"
  }),
});
console.log(response.status, await response.json());
```

```python
import requests

response = requests.post(
    "https://api.easyhook.dev/v1/live-chat/sessions",
    headers={"Origin": "https://tienda.example.com"},
    json={
        "public_key": "eh_chat_pk_Q2xpZW50ZTQy_vB3kR8mN1pX6sT9wY2zA5cD7",
        "turnstile_token": "TURNSTILE_RESPONSE",
        "display_name": "Ada"
    },
)
print(response.status_code, response.json())
```

### Respuesta `201`

```json
{
  "access_token": "eh_chat_session_Tz8qW3nR6mK1vB4xP9sL2dF7gH5jC0aE",
  "expires_in": 900,
  "refresh_token": "eh_chat_refresh_Hq3nV8kP2xR7mT4wZ9bC6dF1gJ5sL0aE3uY8iO2",
  "visitor_id": "ehusr_7h3k1m9q2w5x",
  "user_id": "ehusr_7h3k1m9q2w5x",
  "conversation_id": "ehconv_4k2m9q7x1p3v8w5z",
  "channel": {
    "name": "Soporte Tienda"
  }
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `400` | [`invalid_live_chat_bootstrap`](/errors#invalid_live_chat_bootstrap) | Falta `Origin` o `public_key`, o la llave pública no es válida. |
| `403` | [`live_chat_origin_not_allowed`](/errors#live_chat_origin_not_allowed) | El `Origin` no está en la lista del widget o no es el de la sesión. |
| `429` | [`live_chat_rate_limit_exceeded`](/errors#live_chat_rate_limit_exceeded) | Demasiadas peticiones. Espera `Retry-After` segundos. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Renovar la sesión {#refresh-session}

<p class="endpoint"><span class="method post">POST</span><code>/v1/live-chat/sessions/refresh</code><span class="scope">Permiso: llave pública del widget y <code>Origin</code></span></p>

Cambia el `refresh_token` por un par nuevo antes de que venza el `access_token`. Los dos tokens anteriores dejan de servir.

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `refresh_token` | string · **obligatorio** | El último `refresh_token` recibido. |

### Ejemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/live-chat/sessions/refresh" \
  -H "Origin: https://tienda.example.com" \
  -H "Content-Type: application/json" \
  -d '{
    "refresh_token": "eh_chat_refresh_Hq3nV8kP2xR7mT4wZ9bC6dF1gJ5sL0aE3uY8iO2"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/live-chat/sessions/refresh", {
  method: "POST",
  headers: {
    "Origin": "https://tienda.example.com",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "refresh_token": "eh_chat_refresh_Hq3nV8kP2xR7mT4wZ9bC6dF1gJ5sL0aE3uY8iO2"
  }),
});
console.log(response.status, await response.json());
```

```python
import requests

response = requests.post(
    "https://api.easyhook.dev/v1/live-chat/sessions/refresh",
    headers={"Origin": "https://tienda.example.com"},
    json={
        "refresh_token": "eh_chat_refresh_Hq3nV8kP2xR7mT4wZ9bC6dF1gJ5sL0aE3uY8iO2"
    },
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "access_token": "eh_chat_session_Mv5cX2bN8qL4kR7tW1zH6jD9fS3gA0pE",
  "expires_in": 900,
  "refresh_token": "eh_chat_refresh_Pw4mB7nQ1xK8vR3tZ6cH9dJ2fS5gL0aE7uY3iO6"
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `401` | [`invalid_live_chat_session`](/errors#invalid_live_chat_session) | El token de sesión falta, venció o se reemplazó. [Renueva la sesión](/reference/live-chat#refresh-session). |
| `429` | [`live_chat_rate_limit_exceeded`](/errors#live_chat_rate_limit_exceeded) | Demasiadas peticiones. Espera `Retry-After` segundos. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Enviar un mensaje (visitante) {#session-send-message}

<p class="endpoint"><span class="method post">POST</span><code>/v1/live-chat/sessions/current/messages</code><span class="scope">Permiso: sesión del visitante</span></p>

El visitante escribe en su conversación con tu equipo. Llega al Inbox y a los webhooks del canal Live Chat.

- Manda `Authorization: Bearer` con el `access_token` de la sesión y el mismo `Origin` con el que la creaste. Un origen distinto responde `403 live_chat_origin_not_allowed`.

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `body` | string · opcional | Texto. Obligatorio si `type` es `text` (por defecto). |
| `client_message_id` | string · **obligatorio** | Tu ID único del mensaje (8 a 128 caracteres). Repetirlo no duplica el envío. |
| `type` | string · opcional | `text`, `image`, `video`, `audio`, `document` o `sticker`. Los archivos llevan `file_name`, `file_type` y `file_base64`. |
| `reply_to` | string · opcional | ID del mensaje que citas. |
| `forwarded_from` | string · opcional | ID del mensaje original si lo reenvías. |

### Ejemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/live-chat/sessions/current/messages" \
  -H "Authorization: Bearer $LIVE_CHAT_ACCESS_TOKEN" \
  -H "Origin: https://tienda.example.com" \
  -H "Content-Type: application/json" \
  -d '{
    "body": "Necesito ayuda con mi pedido",
    "client_message_id": "web_01JABCDEF"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/live-chat/sessions/current/messages", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.LIVE_CHAT_ACCESS_TOKEN}`,
    "Origin": "https://tienda.example.com",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "body": "Necesito ayuda con mi pedido",
    "client_message_id": "web_01JABCDEF"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/live-chat/sessions/current/messages",
    headers={"Authorization": f"Bearer {os.environ['LIVE_CHAT_ACCESS_TOKEN']}", "Origin": "https://tienda.example.com"},
    json={
        "body": "Necesito ayuda con mi pedido",
        "client_message_id": "web_01JABCDEF"
    },
)
print(response.status_code, response.json())
```

### Respuesta `201`

```json
{
  "id": "lc_9f3a2b7c1d4e5f60",
  "status": "received"
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `401` | [`invalid_live_chat_session`](/errors#invalid_live_chat_session) | El token de sesión falta, venció o se reemplazó. [Renueva la sesión](/reference/live-chat#refresh-session). |
| `403` | [`live_chat_origin_not_allowed`](/errors#live_chat_origin_not_allowed) | El `Origin` no está en la lista del widget o no es el de la sesión. |
| `429` | [`live_chat_rate_limit_exceeded`](/errors#live_chat_rate_limit_exceeded) | Demasiadas peticiones. Espera `Retry-After` segundos. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Leer mensajes (visitante) {#session-list-messages}

<p class="endpoint"><span class="method get">GET</span><code>/v1/live-chat/sessions/current/messages</code><span class="scope">Permiso: sesión del visitante</span></p>

Devuelve los mensajes de la conversación del visitante, con ediciones, borrados y reacciones.

- Manda `Authorization: Bearer` con el `access_token` de la sesión y el mismo `Origin` con el que la creaste. Un origen distinto responde `403 live_chat_origin_not_allowed`.

### Parámetros de consulta

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `after` | string · opcional | Fecha ISO 8601; copia `next_after` de la respuesta anterior. |
| `limit` | integer · opcional | De 1 a 100. Por defecto, 50. |

### Ejemplo

```bash
curl "https://api.easyhook.dev/v1/live-chat/sessions/current/messages?after=2027-01-09T17%3A00%3A00.000Z&limit=50" \
  -H "Authorization: Bearer $LIVE_CHAT_ACCESS_TOKEN" \
  -H "Origin: https://tienda.example.com"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/live-chat/sessions/current/messages?after=2027-01-09T17%3A00%3A00.000Z&limit=50", {
  headers: {
    Authorization: `Bearer ${process.env.LIVE_CHAT_ACCESS_TOKEN}`,
    "Origin": "https://tienda.example.com",
  },
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.get(
    "https://api.easyhook.dev/v1/live-chat/sessions/current/messages?after=2027-01-09T17%3A00%3A00.000Z&limit=50",
    headers={"Authorization": f"Bearer {os.environ['LIVE_CHAT_ACCESS_TOKEN']}", "Origin": "https://tienda.example.com"},
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "messages": [
    {
      "id": "lc_9f3a2b7c1d4e5f60",
      "from": "ehusr_7h3k1m9q2w5x",
      "to": "ehconv_4k2m9q7x1p3v8w5z",
      "direction": "in",
      "type": "text",
      "status": "received",
      "body": "Necesito ayuda con mi pedido",
      "media": null,
      "sent_at": "2027-01-09T18:00:00.000Z",
      "edited": false,
      "deleted": false,
      "reply_to": null,
      "forwarded_from": null,
      "reactions": []
    }
  ],
  "next_after": "2027-01-09T18:00:00.000Z"
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `401` | [`invalid_live_chat_session`](/errors#invalid_live_chat_session) | El token de sesión falta, venció o se reemplazó. [Renueva la sesión](/reference/live-chat#refresh-session). |
| `403` | [`live_chat_origin_not_allowed`](/errors#live_chat_origin_not_allowed) | El `Origin` no está en la lista del widget o no es el de la sesión. |
| `429` | [`live_chat_rate_limit_exceeded`](/errors#live_chat_rate_limit_exceeded) | Demasiadas peticiones. Espera `Retry-After` segundos. |
| `400` | [`invalid_after`](/errors#invalid_after) | `after` no es una fecha ISO 8601. |
| `400` | [`invalid_limit`](/errors#invalid_limit) | `limit` está fuera del rango permitido (`range`). |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Editar, borrar, reaccionar, leer o escribir (visitante) {#session-action}

<p class="endpoint"><span class="method post">POST</span><code>/v1/live-chat/sessions/current/actions</code><span class="scope">Permiso: sesión del visitante</span></p>

Aplica una acción en la conversación del visitante. Repetir el mismo `client_action_id` no la duplica.

- Manda `Authorization: Bearer` con el `access_token` de la sesión y el mismo `Origin` con el que la creaste. Un origen distinto responde `403 live_chat_origin_not_allowed`.

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `action` | string · **obligatorio** | `edit`, `delete`, `reaction`, `read` o `typing`. |
| `client_action_id` | string · **obligatorio** | Tu ID único de la acción (8 a 128 caracteres). |
| `message_id` | string · opcional | Obligatorio en `edit`, `delete` y `reaction`. |
| `body` | string · opcional | Nuevo texto en `edit`, hasta 4,000 caracteres. |
| `emoji` | string · opcional | En `reaction`; vacío quita la reacción. |
| `active` | boolean · opcional | En `typing`: `true` al empezar, `false` al parar. |

### Ejemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/live-chat/sessions/current/actions" \
  -H "Authorization: Bearer $LIVE_CHAT_ACCESS_TOKEN" \
  -H "Origin: https://tienda.example.com" \
  -H "Content-Type: application/json" \
  -d '{
    "action": "reaction",
    "message_id": "lc_9f3a2b7c1d4e5f60",
    "emoji": "❤️",
    "client_action_id": "action_01JABCDEF"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/live-chat/sessions/current/actions", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.LIVE_CHAT_ACCESS_TOKEN}`,
    "Origin": "https://tienda.example.com",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "action": "reaction",
    "message_id": "lc_9f3a2b7c1d4e5f60",
    "emoji": "❤️",
    "client_action_id": "action_01JABCDEF"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/live-chat/sessions/current/actions",
    headers={"Authorization": f"Bearer {os.environ['LIVE_CHAT_ACCESS_TOKEN']}", "Origin": "https://tienda.example.com"},
    json={
        "action": "reaction",
        "message_id": "lc_9f3a2b7c1d4e5f60",
        "emoji": "❤️",
        "client_action_id": "action_01JABCDEF"
    },
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "ok": true,
  "action": "reaction"
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `401` | [`invalid_live_chat_session`](/errors#invalid_live_chat_session) | El token de sesión falta, venció o se reemplazó. [Renueva la sesión](/reference/live-chat#refresh-session). |
| `403` | [`live_chat_origin_not_allowed`](/errors#live_chat_origin_not_allowed) | El `Origin` no está en la lista del widget o no es el de la sesión. |
| `429` | [`live_chat_rate_limit_exceeded`](/errors#live_chat_rate_limit_exceeded) | Demasiadas peticiones. Espera `Retry-After` segundos. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Leer el estado (visitante) {#session-state}

<p class="endpoint"><span class="method get">GET</span><code>/v1/live-chat/sessions/current/state</code><span class="scope">Permiso: sesión del visitante</span></p>

Dice si alguien está escribiendo y hasta dónde leyó cada lado.

- Manda `Authorization: Bearer` con el `access_token` de la sesión y el mismo `Origin` con el que la creaste. Un origen distinto responde `403 live_chat_origin_not_allowed`.

### Ejemplo

```bash
curl "https://api.easyhook.dev/v1/live-chat/sessions/current/state" \
  -H "Authorization: Bearer $LIVE_CHAT_ACCESS_TOKEN" \
  -H "Origin: https://tienda.example.com"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/live-chat/sessions/current/state", {
  headers: {
    Authorization: `Bearer ${process.env.LIVE_CHAT_ACCESS_TOKEN}`,
    "Origin": "https://tienda.example.com",
  },
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.get(
    "https://api.easyhook.dev/v1/live-chat/sessions/current/state",
    headers={"Authorization": f"Bearer {os.environ['LIVE_CHAT_ACCESS_TOKEN']}", "Origin": "https://tienda.example.com"},
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "agent_typing": true,
  "visitor_typing": false,
  "visitor_last_read_at": "2027-01-09T18:00:00.000Z",
  "agent_last_read_at": "2027-01-09T18:00:05.000Z"
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `401` | [`invalid_live_chat_session`](/errors#invalid_live_chat_session) | El token de sesión falta, venció o se reemplazó. [Renueva la sesión](/reference/live-chat#refresh-session). |
| `403` | [`live_chat_origin_not_allowed`](/errors#live_chat_origin_not_allowed) | El `Origin` no está en la lista del widget o no es el de la sesión. |
| `429` | [`live_chat_rate_limit_exceeded`](/errors#live_chat_rate_limit_exceeded) | Demasiadas peticiones. Espera `Retry-After` segundos. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Descargar un archivo (visitante) {#session-media}

<p class="endpoint"><span class="method get">GET</span><code>/v1/live-chat/sessions/current/media/{mediaAssetId}</code><span class="scope">Permiso: sesión del visitante</span></p>

Devuelve un archivo de la conversación del visitante. No da acceso a archivos de otras conversaciones.

- Manda `Authorization: Bearer` con el `access_token` de la sesión y el mismo `Origin` con el que la creaste. Un origen distinto responde `403 live_chat_origin_not_allowed`.

### Parámetros de ruta

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `mediaAssetId` | string · **obligatorio** | ID del archivo en `media`. |

### Ejemplo

```bash
curl "https://api.easyhook.dev/v1/live-chat/sessions/current/media/0c2b6f9e-7a41-4d1e-9b35-8f2a6d4c1e90" \
  -H "Authorization: Bearer $LIVE_CHAT_ACCESS_TOKEN" \
  -H "Origin: https://tienda.example.com" \
  -L -o archivo
```

```javascript
import { writeFile } from "node:fs/promises";

const response = await fetch("https://api.easyhook.dev/v1/live-chat/sessions/current/media/0c2b6f9e-7a41-4d1e-9b35-8f2a6d4c1e90", {
  headers: {
    Authorization: `Bearer ${process.env.LIVE_CHAT_ACCESS_TOKEN}`,
    "Origin": "https://tienda.example.com",
  },
});
if (!response.ok) throw new Error(JSON.stringify(await response.json()));
await writeFile("archivo", Buffer.from(await response.arrayBuffer()));
```

```python
import os

import requests

response = requests.get(
    "https://api.easyhook.dev/v1/live-chat/sessions/current/media/0c2b6f9e-7a41-4d1e-9b35-8f2a6d4c1e90",
    headers={"Authorization": f"Bearer {os.environ['LIVE_CHAT_ACCESS_TOKEN']}", "Origin": "https://tienda.example.com"},
)
response.raise_for_status()
with open("archivo", "wb") as file:
    file.write(response.content)
```

### Respuesta `200`

El cuerpo es el archivo.

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `401` | [`invalid_live_chat_session`](/errors#invalid_live_chat_session) | El token de sesión falta, venció o se reemplazó. [Renueva la sesión](/reference/live-chat#refresh-session). |
| `403` | [`live_chat_origin_not_allowed`](/errors#live_chat_origin_not_allowed) | El `Origin` no está en la lista del widget o no es el de la sesión. |
| `429` | [`live_chat_rate_limit_exceeded`](/errors#live_chat_rate_limit_exceeded) | Demasiadas peticiones. Espera `Retry-After` segundos. |
| `404` | [`media_asset_not_found`](/errors#media_asset_not_found) | No existe un archivo con ese nombre o ID en tu biblioteca. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Listar conversaciones (usuario de la app) {#session-list-conversations}

<p class="endpoint"><span class="method get">GET</span><code>/v1/live-chat/sessions/current/conversations</code><span class="scope">Permiso: sesión del visitante</span></p>

Devuelve las conversaciones directas y grupos del usuario de la sesión.

- Manda `Authorization: Bearer` con el `access_token` de la sesión y el mismo `Origin` con el que la creaste. Un origen distinto responde `403 live_chat_origin_not_allowed`.

### Ejemplo

```bash
curl "https://api.easyhook.dev/v1/live-chat/sessions/current/conversations" \
  -H "Authorization: Bearer $LIVE_CHAT_ACCESS_TOKEN" \
  -H "Origin: https://tienda.example.com"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/live-chat/sessions/current/conversations", {
  headers: {
    Authorization: `Bearer ${process.env.LIVE_CHAT_ACCESS_TOKEN}`,
    "Origin": "https://tienda.example.com",
  },
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.get(
    "https://api.easyhook.dev/v1/live-chat/sessions/current/conversations",
    headers={"Authorization": f"Bearer {os.environ['LIVE_CHAT_ACCESS_TOKEN']}", "Origin": "https://tienda.example.com"},
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "conversations": [
    {
      "id": "ehconv_4k2m9q7x1p3v8w5z",
      "kind": "direct",
      "title": null,
      "members": [
        "usr_42",
        "usr_77"
      ],
      "updated_at": "2027-01-09T18:00:00.000Z"
    }
  ]
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `401` | [`invalid_live_chat_session`](/errors#invalid_live_chat_session) | El token de sesión falta, venció o se reemplazó. [Renueva la sesión](/reference/live-chat#refresh-session). |
| `403` | [`live_chat_origin_not_allowed`](/errors#live_chat_origin_not_allowed) | El `Origin` no está en la lista del widget o no es el de la sesión. |
| `429` | [`live_chat_rate_limit_exceeded`](/errors#live_chat_rate_limit_exceeded) | Demasiadas peticiones. Espera `Retry-After` segundos. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Leer mensajes de una conversación (usuario de la app) {#session-conversation-messages}

<p class="endpoint"><span class="method get">GET</span><code>/v1/live-chat/sessions/current/conversations/{conversationId}/messages</code><span class="scope">Permiso: sesión del visitante</span></p>

Devuelve los mensajes de una conversación de la que el usuario es miembro.

- Manda `Authorization: Bearer` con el `access_token` de la sesión y el mismo `Origin` con el que la creaste. Un origen distinto responde `403 live_chat_origin_not_allowed`.

### Parámetros de ruta

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `conversationId` | string · **obligatorio** | ID `ehconv_…` de la conversación. |

### Parámetros de consulta

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `after` | string · opcional | Fecha ISO 8601; copia `next_after` de la respuesta anterior. |
| `limit` | integer · opcional | De 1 a 100. Por defecto, 50. |

### Ejemplo

```bash
curl "https://api.easyhook.dev/v1/live-chat/sessions/current/conversations/ehconv_4k2m9q7x1p3v8w5z/messages?limit=50" \
  -H "Authorization: Bearer $LIVE_CHAT_ACCESS_TOKEN" \
  -H "Origin: https://tienda.example.com"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/live-chat/sessions/current/conversations/ehconv_4k2m9q7x1p3v8w5z/messages?limit=50", {
  headers: {
    Authorization: `Bearer ${process.env.LIVE_CHAT_ACCESS_TOKEN}`,
    "Origin": "https://tienda.example.com",
  },
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.get(
    "https://api.easyhook.dev/v1/live-chat/sessions/current/conversations/ehconv_4k2m9q7x1p3v8w5z/messages?limit=50",
    headers={"Authorization": f"Bearer {os.environ['LIVE_CHAT_ACCESS_TOKEN']}", "Origin": "https://tienda.example.com"},
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "messages": [
    {
      "id": "lc_9f3a2b7c1d4e5f60",
      "from": "usr_77",
      "to": "ehconv_4k2m9q7x1p3v8w5z",
      "direction": "in",
      "type": "text",
      "status": "received",
      "body": "Necesito ayuda con mi pedido",
      "media": null,
      "sent_at": "2027-01-09T18:00:00.000Z",
      "edited": false,
      "deleted": false,
      "reply_to": null,
      "forwarded_from": null,
      "reactions": []
    }
  ],
  "next_after": "2027-01-09T18:00:00.000Z"
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `401` | [`invalid_live_chat_session`](/errors#invalid_live_chat_session) | El token de sesión falta, venció o se reemplazó. [Renueva la sesión](/reference/live-chat#refresh-session). |
| `403` | [`live_chat_origin_not_allowed`](/errors#live_chat_origin_not_allowed) | El `Origin` no está en la lista del widget o no es el de la sesión. |
| `429` | [`live_chat_rate_limit_exceeded`](/errors#live_chat_rate_limit_exceeded) | Demasiadas peticiones. Espera `Retry-After` segundos. |
| `403` | [`live_chat_app_forbidden`](/errors#live_chat_app_forbidden) | El usuario de la sesión no es miembro de esa conversación. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Enviar a una conversación (usuario de la app) {#session-conversation-send}

<p class="endpoint"><span class="method post">POST</span><code>/v1/live-chat/sessions/current/conversations/{conversationId}/messages</code><span class="scope">Permiso: sesión del visitante</span></p>

Envía un mensaje como el usuario de la sesión. El remitente siempre sale de la sesión; no se puede suplantar.

- Manda `Authorization: Bearer` con el `access_token` de la sesión y el mismo `Origin` con el que la creaste. Un origen distinto responde `403 live_chat_origin_not_allowed`.

### Parámetros de ruta

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `conversationId` | string · **obligatorio** | ID `ehconv_…` de la conversación. |

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `body` | string · opcional | Texto. Obligatorio si `type` es `text` (por defecto). |
| `client_message_id` | string · **obligatorio** | Tu ID único del mensaje (8 a 128 caracteres). Repetirlo no duplica el envío. |
| `type` | string · opcional | `text`, `image`, `video`, `audio`, `document` o `sticker`. Los archivos llevan `file_name`, `file_type` y `file_base64`. |
| `reply_to` | string · opcional | ID del mensaje que citas. |
| `forwarded_from` | string · opcional | ID del mensaje original si lo reenvías. |

### Ejemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/live-chat/sessions/current/conversations/ehconv_4k2m9q7x1p3v8w5z/messages" \
  -H "Authorization: Bearer $LIVE_CHAT_ACCESS_TOKEN" \
  -H "Origin: https://tienda.example.com" \
  -H "Content-Type: application/json" \
  -d '{
    "body": "¿Lo vemos mañana?",
    "client_message_id": "web_01JABCDEG"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/live-chat/sessions/current/conversations/ehconv_4k2m9q7x1p3v8w5z/messages", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.LIVE_CHAT_ACCESS_TOKEN}`,
    "Origin": "https://tienda.example.com",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "body": "¿Lo vemos mañana?",
    "client_message_id": "web_01JABCDEG"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/live-chat/sessions/current/conversations/ehconv_4k2m9q7x1p3v8w5z/messages",
    headers={"Authorization": f"Bearer {os.environ['LIVE_CHAT_ACCESS_TOKEN']}", "Origin": "https://tienda.example.com"},
    json={
        "body": "¿Lo vemos mañana?",
        "client_message_id": "web_01JABCDEG"
    },
)
print(response.status_code, response.json())
```

### Respuesta `201`

```json
{
  "id": "lc_1a2b3c4d5e6f7a80",
  "status": "received"
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `401` | [`invalid_live_chat_session`](/errors#invalid_live_chat_session) | El token de sesión falta, venció o se reemplazó. [Renueva la sesión](/reference/live-chat#refresh-session). |
| `403` | [`live_chat_origin_not_allowed`](/errors#live_chat_origin_not_allowed) | El `Origin` no está en la lista del widget o no es el de la sesión. |
| `429` | [`live_chat_rate_limit_exceeded`](/errors#live_chat_rate_limit_exceeded) | Demasiadas peticiones. Espera `Retry-After` segundos. |
| `403` | [`live_chat_app_forbidden`](/errors#live_chat_app_forbidden) | El usuario de la sesión no es miembro de esa conversación. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Acciones en una conversación (usuario de la app) {#session-conversation-action}

<p class="endpoint"><span class="method post">POST</span><code>/v1/live-chat/sessions/current/conversations/{conversationId}/actions</code><span class="scope">Permiso: sesión del visitante</span></p>

Las mismas acciones del visitante, en una conversación de la app.

- Manda `Authorization: Bearer` con el `access_token` de la sesión y el mismo `Origin` con el que la creaste. Un origen distinto responde `403 live_chat_origin_not_allowed`.

### Parámetros de ruta

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `conversationId` | string · **obligatorio** | ID `ehconv_…` de la conversación. |

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `action` | string · **obligatorio** | `edit`, `delete`, `reaction`, `read` o `typing`. |
| `client_action_id` | string · **obligatorio** | Tu ID único de la acción (8 a 128 caracteres). |
| `message_id` | string · opcional | Obligatorio en `edit`, `delete` y `reaction`. |
| `body` | string · opcional | Nuevo texto en `edit`, hasta 4,000 caracteres. |
| `emoji` | string · opcional | En `reaction`; vacío quita la reacción. |
| `active` | boolean · opcional | En `typing`: `true` al empezar, `false` al parar. |

### Ejemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/live-chat/sessions/current/conversations/ehconv_4k2m9q7x1p3v8w5z/actions" \
  -H "Authorization: Bearer $LIVE_CHAT_ACCESS_TOKEN" \
  -H "Origin: https://tienda.example.com" \
  -H "Content-Type: application/json" \
  -d '{
    "action": "read",
    "client_action_id": "action_01JABCDEH"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/live-chat/sessions/current/conversations/ehconv_4k2m9q7x1p3v8w5z/actions", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.LIVE_CHAT_ACCESS_TOKEN}`,
    "Origin": "https://tienda.example.com",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "action": "read",
    "client_action_id": "action_01JABCDEH"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/live-chat/sessions/current/conversations/ehconv_4k2m9q7x1p3v8w5z/actions",
    headers={"Authorization": f"Bearer {os.environ['LIVE_CHAT_ACCESS_TOKEN']}", "Origin": "https://tienda.example.com"},
    json={
        "action": "read",
        "client_action_id": "action_01JABCDEH"
    },
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "ok": true,
  "action": "read"
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `401` | [`invalid_live_chat_session`](/errors#invalid_live_chat_session) | El token de sesión falta, venció o se reemplazó. [Renueva la sesión](/reference/live-chat#refresh-session). |
| `403` | [`live_chat_origin_not_allowed`](/errors#live_chat_origin_not_allowed) | El `Origin` no está en la lista del widget o no es el de la sesión. |
| `429` | [`live_chat_rate_limit_exceeded`](/errors#live_chat_rate_limit_exceeded) | Demasiadas peticiones. Espera `Retry-After` segundos. |
| `403` | [`live_chat_app_forbidden`](/errors#live_chat_app_forbidden) | El usuario de la sesión no es miembro de esa conversación. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Estado de una conversación (usuario de la app) {#session-conversation-state}

<p class="endpoint"><span class="method get">GET</span><code>/v1/live-chat/sessions/current/conversations/{conversationId}/state</code><span class="scope">Permiso: sesión del visitante</span></p>

Dice qué miembros están escribiendo.

- Manda `Authorization: Bearer` con el `access_token` de la sesión y el mismo `Origin` con el que la creaste. Un origen distinto responde `403 live_chat_origin_not_allowed`.

### Parámetros de ruta

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `conversationId` | string · **obligatorio** | ID `ehconv_…` de la conversación. |

### Ejemplo

```bash
curl "https://api.easyhook.dev/v1/live-chat/sessions/current/conversations/ehconv_4k2m9q7x1p3v8w5z/state" \
  -H "Authorization: Bearer $LIVE_CHAT_ACCESS_TOKEN" \
  -H "Origin: https://tienda.example.com"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/live-chat/sessions/current/conversations/ehconv_4k2m9q7x1p3v8w5z/state", {
  headers: {
    Authorization: `Bearer ${process.env.LIVE_CHAT_ACCESS_TOKEN}`,
    "Origin": "https://tienda.example.com",
  },
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.get(
    "https://api.easyhook.dev/v1/live-chat/sessions/current/conversations/ehconv_4k2m9q7x1p3v8w5z/state",
    headers={"Authorization": f"Bearer {os.environ['LIVE_CHAT_ACCESS_TOKEN']}", "Origin": "https://tienda.example.com"},
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "typing": [
    "usr_77"
  ]
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `401` | [`invalid_live_chat_session`](/errors#invalid_live_chat_session) | El token de sesión falta, venció o se reemplazó. [Renueva la sesión](/reference/live-chat#refresh-session). |
| `403` | [`live_chat_origin_not_allowed`](/errors#live_chat_origin_not_allowed) | El `Origin` no está en la lista del widget o no es el de la sesión. |
| `429` | [`live_chat_rate_limit_exceeded`](/errors#live_chat_rate_limit_exceeded) | Demasiadas peticiones. Espera `Retry-After` segundos. |
| `403` | [`live_chat_app_forbidden`](/errors#live_chat_app_forbidden) | El usuario de la sesión no es miembro de esa conversación. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

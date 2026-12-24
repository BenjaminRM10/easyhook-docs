# Onboarding

Si tus clientes conectan su propio WhatsApp u otro canal, no les des acceso al portal: crea una sesión y mándalos a la `url`. Ahí autorizan con Meta, Google o el proveedor que toque, y el canal queda en tu organización. Te enteras por el webhook `onboarding.completed`. La sesión dura hasta una hora y se usa una sola vez.

Una llave limitada a ciertos remitentes no puede crear sesiones.

## Crear una sesión {#create-onboarding-session}

<p class="endpoint"><span class="method post">POST</span><code>/v1/onboarding/sessions</code><span class="scope">Permiso: <code>onboarding:write</code></span></p>

Devuelve la `url` de la página donde tu cliente conecta su canal. Si subiste un logo en el portal, la página lo muestra.

- Sin `onboarding:write` responde `401 missing_required_scope`. Las llaves antiguas con `messages:write` también pueden crear sesiones.

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `provider` | string · opcional | `whatsapp` (por defecto), `messenger`, `instagram`, `telegram`, `gmail`, `outlook`, `imap_smtp`, `mercadolibre` o `tiktok`. |
| `signup_mode` | string · opcional | En WhatsApp: `cloud_api` (por defecto) o `coexistence` para seguir usando la app de WhatsApp Business. Ver [Conectar un número](/guides/connect-whatsapp). |
| `return_url` | string · opcional | URL HTTPS a la que vuelve tu cliente al terminar. |
| `language` | string · opcional | `es` (por defecto), `en` o `pt-BR`. |
| `metadata` | object · opcional | Tus datos; vuelven en los webhooks `onboarding.*`. |
| `expires_in_seconds` | integer · opcional | De 300 a 3600. Por defecto, 3600. |

### Ejemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/onboarding/sessions" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "provider": "whatsapp",
    "signup_mode": "coexistence",
    "return_url": "https://app.example.com/ajustes/whatsapp",
    "metadata": {
      "cliente_id": "cus_123"
    }
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/onboarding/sessions", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "provider": "whatsapp",
    "signup_mode": "coexistence",
    "return_url": "https://app.example.com/ajustes/whatsapp",
    "metadata": {
      "cliente_id": "cus_123"
    }
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/onboarding/sessions",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "provider": "whatsapp",
        "signup_mode": "coexistence",
        "return_url": "https://app.example.com/ajustes/whatsapp",
        "metadata": {
            "cliente_id": "cus_123"
        }
    },
)
print(response.status_code, response.json())
```

### Respuesta `201`

```json
{
  "url": "https://www.easyhook.dev/connect/onboarding/onb_6Yq2m8Lk1Pz4Rt7v",
  "session": {
    "id": "5a9c3e1f-7b2d-4e8a-9f06-1c3d5e7a9b20",
    "status": "pending",
    "url": "https://www.easyhook.dev/connect/onboarding/onb_6Yq2m8Lk1Pz4Rt7v",
    "organization": {
      "name": "Tienda Ejemplo",
      "slug": "tienda-ejemplo",
      "logo_url": null
    },
    "provider": "whatsapp",
    "signup_mode": "coexistence",
    "language": "es",
    "return_url": "https://app.example.com/ajustes/whatsapp",
    "metadata": {
      "cliente_id": "cus_123"
    },
    "expires_at": "2027-01-09T19:00:00.000Z",
    "opened_at": null,
    "completed_at": null
  }
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `400` | [`invalid_return_url`](/errors#invalid_return_url) | `return_url` debe ser HTTPS. |
| `400` | [`invalid_language`](/errors#invalid_language) | `language` debe ser `es`, `en` o `pt-BR`. |
| `400` | [`invalid_onboarding_provider`](/errors#invalid_onboarding_provider) | `provider` no se puede conectar con una sesión. |
| `400` | [`invalid_signup_mode`](/errors#invalid_signup_mode) | `signup_mode` debe ser `cloud_api` o `coexistence`. |
| `400` | [`invalid_expires_in_seconds`](/errors#invalid_expires_in_seconds) | `expires_in_seconds` debe estar entre 300 y 3600. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Crear una sesión y mandarla por WhatsApp {#send-onboarding-link}

<p class="endpoint"><span class="method post">POST</span><code>/v1/onboarding/sessions/send</code><span class="scope">Permiso: <code>onboarding:write</code></span></p>

Crea la sesión y envía el enlace desde tu número con un texto fijo en el idioma elegido. No acepta `body` propio, para que el mensaje siempre lleve el enlace.

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `from` | string · **obligatorio** | Número de WhatsApp de tu organización que envía el enlace. |
| `to` | string · **obligatorio** | Teléfono de tu cliente. |
| `provider` | string · opcional | `whatsapp` (por defecto), `messenger`, `instagram`, `telegram`, `gmail`, `outlook`, `imap_smtp`, `mercadolibre` o `tiktok`. |
| `signup_mode` | string · opcional | En WhatsApp: `cloud_api` (por defecto) o `coexistence` para seguir usando la app de WhatsApp Business. Ver [Conectar un número](/guides/connect-whatsapp). |
| `return_url` | string · opcional | URL HTTPS a la que vuelve tu cliente al terminar. |
| `language` | string · opcional | `es` (por defecto), `en` o `pt-BR`. |
| `metadata` | object · opcional | Tus datos; vuelven en los webhooks `onboarding.*`. |
| `expires_in_seconds` | integer · opcional | De 300 a 3600. Por defecto, 3600. |

### Ejemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/onboarding/sessions/send" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "to": "15550100003",
    "provider": "whatsapp",
    "signup_mode": "coexistence",
    "language": "es"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/onboarding/sessions/send", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "15550100002",
    "to": "15550100003",
    "provider": "whatsapp",
    "signup_mode": "coexistence",
    "language": "es"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/onboarding/sessions/send",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "15550100002",
        "to": "15550100003",
        "provider": "whatsapp",
        "signup_mode": "coexistence",
        "language": "es"
    },
)
print(response.status_code, response.json())
```

### Respuesta `201`

```json
{
  "session": {
    "id": "5a9c3e1f-7b2d-4e8a-9f06-1c3d5e7a9b20",
    "status": "pending",
    "url": "https://www.easyhook.dev/connect/onboarding/onb_6Yq2m8Lk1Pz4Rt7v",
    "organization": {
      "name": "Tienda Ejemplo",
      "slug": "tienda-ejemplo",
      "logo_url": null
    },
    "provider": "whatsapp",
    "signup_mode": "coexistence",
    "language": "es",
    "return_url": "https://app.example.com/ajustes/whatsapp",
    "metadata": {
      "cliente_id": "cus_123"
    },
    "expires_at": "2027-01-09T19:00:00.000Z",
    "opened_at": null,
    "completed_at": null
  },
  "url": "https://www.easyhook.dev/connect/onboarding/onb_6Yq2m8Lk1Pz4Rt7v",
  "message": {
    "ok": true,
    "wamid": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY"
  }
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `400` | [`custom_onboarding_message_not_supported`](/errors#custom_onboarding_message_not_supported) | No se acepta `body`: Easyhook manda siempre su texto con el enlace. |
| `409` | [`customer_service_window_closed`](/errors#customer_service_window_closed) | Pasaron más de 24 horas desde el último mensaje del cliente, o no hay mensaje suyo. Manda una plantilla aprobada. |
| `404` | [`phone_not_found`](/errors#phone_not_found) | Ese número no está conectado a tu organización. Lista los tuyos con `GET /v1/senders`. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Abrir una sesión {#get-onboarding-session}

<p class="endpoint"><span class="method get">GET</span><code>/v1/onboarding/sessions/{token}</code><span class="scope">Permiso: token de la sesión en la URL</span></p>

Devuelve la sesión y la marca como abierta.

- Esta ruta la usa la página de Easyhook que abre tu cliente. Tu integración normalmente solo [crea la sesión](#create-onboarding-session) y redirige a `url`.

### Parámetros de ruta

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `token` | string · **obligatorio** | Token de la sesión (`onb_…`), el final de la `url`. |

### Ejemplo

```bash
curl "https://api.easyhook.dev/v1/onboarding/sessions/onb_6Yq2m8Lk1Pz4Rt7v"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/onboarding/sessions/onb_6Yq2m8Lk1Pz4Rt7v");
console.log(response.status, await response.json());
```

```python
import requests

response = requests.get(
    "https://api.easyhook.dev/v1/onboarding/sessions/onb_6Yq2m8Lk1Pz4Rt7v",
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "session": {
    "id": "5a9c3e1f-7b2d-4e8a-9f06-1c3d5e7a9b20",
    "status": "opened",
    "url": "https://www.easyhook.dev/connect/onboarding/onb_6Yq2m8Lk1Pz4Rt7v",
    "organization": {
      "name": "Tienda Ejemplo",
      "slug": "tienda-ejemplo",
      "logo_url": null
    },
    "provider": "whatsapp",
    "signup_mode": "coexistence",
    "language": "es",
    "return_url": "https://app.example.com/ajustes/whatsapp",
    "metadata": {
      "cliente_id": "cus_123"
    },
    "expires_at": "2027-01-09T19:00:00.000Z",
    "opened_at": "2027-01-09T18:05:00.000Z",
    "completed_at": null
  }
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `404` | [`onboarding_session_not_found`](/errors#onboarding_session_not_found) | El token no corresponde a ninguna sesión. |
| `410` | [`onboarding_session_expired`](/errors#onboarding_session_expired) | La sesión venció. Crea otra. |
| `410` | [`onboarding_session_failed`](/errors#onboarding_session_failed) | La conexión falló; `detail` dice por qué. Crea una sesión nueva. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Completar el registro de WhatsApp {#complete-onboarding}

<p class="endpoint"><span class="method post">POST</span><code>/v1/onboarding/sessions/{token}/complete</code><span class="scope">Permiso: token de la sesión en la URL</span></p>

Cambia el código de Meta del registro integrado (Embedded Signup) por la conexión del número.

- Esta ruta la usa la página de Easyhook que abre tu cliente. Tu integración normalmente solo [crea la sesión](#create-onboarding-session) y redirige a `url`.

### Parámetros de ruta

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `token` | string · **obligatorio** | Token de la sesión (`onb_…`), el final de la `url`. |

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `code` | string · **obligatorio** | Código que devuelve Meta. |
| `redirect_uri` | string · **obligatorio** | La misma URI usada al pedir el código. |

### Ejemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/onboarding/sessions/onb_6Yq2m8Lk1Pz4Rt7v/complete" \
  -H "Content-Type: application/json" \
  -d '{
    "code": "AQBx7…",
    "redirect_uri": "https://www.easyhook.dev/connect/onboarding"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/onboarding/sessions/onb_6Yq2m8Lk1Pz4Rt7v/complete", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "code": "AQBx7…",
    "redirect_uri": "https://www.easyhook.dev/connect/onboarding"
  }),
});
console.log(response.status, await response.json());
```

```python
import requests

response = requests.post(
    "https://api.easyhook.dev/v1/onboarding/sessions/onb_6Yq2m8Lk1Pz4Rt7v/complete",
    json={
        "code": "AQBx7…",
        "redirect_uri": "https://www.easyhook.dev/connect/onboarding"
    },
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "ok": true,
  "session": {
    "id": "5a9c3e1f-7b2d-4e8a-9f06-1c3d5e7a9b20",
    "status": "completed",
    "url": "https://www.easyhook.dev/connect/onboarding/onb_6Yq2m8Lk1Pz4Rt7v",
    "organization": {
      "name": "Tienda Ejemplo",
      "slug": "tienda-ejemplo",
      "logo_url": null
    },
    "provider": "whatsapp",
    "signup_mode": "coexistence",
    "language": "es",
    "return_url": "https://app.example.com/ajustes/whatsapp",
    "metadata": {
      "cliente_id": "cus_123"
    },
    "expires_at": "2027-01-09T19:00:00.000Z",
    "opened_at": null,
    "completed_at": "2027-01-09T18:09:00.000Z"
  }
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `404` | [`onboarding_session_not_found`](/errors#onboarding_session_not_found) | El token no corresponde a ninguna sesión. |
| `410` | [`onboarding_session_expired`](/errors#onboarding_session_expired) | La sesión venció. Crea otra. |
| `409` | [`onboarding_session_not_pending`](/errors#onboarding_session_not_pending) | La sesión ya no está pendiente; `status` dice en qué quedó. |
| `409` | [`onboarding_session_already_consumed`](/errors#onboarding_session_already_consumed) | Otra petición completó la sesión al mismo tiempo. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Conectar un canal directo {#connect-onboarding}

<p class="endpoint"><span class="method post">POST</span><code>/v1/onboarding/sessions/{token}/connect</code><span class="scope">Permiso: token de la sesión en la URL</span></p>

Conecta Telegram (`bot_token`), IMAP/SMTP (`email`, `imap`, `smtp`), Messenger o Instagram (`code`, `redirect_uri`, `page_id`).

- Esta ruta la usa la página de Easyhook que abre tu cliente. Tu integración normalmente solo [crea la sesión](#create-onboarding-session) y redirige a `url`.

- Si Meta devuelve varias páginas, responde `selection_required: true` con la lista; repite con `page_id` y `selection_token`.

### Parámetros de ruta

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `token` | string · **obligatorio** | Token de la sesión (`onb_…`), el final de la `url`. |

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `bot_token` | string · opcional | Telegram: token de @BotFather. |

### Ejemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/onboarding/sessions/onb_6Yq2m8Lk1Pz4Rt7v/connect" \
  -H "Content-Type: application/json" \
  -d '{
    "bot_token": "7351234567:AAFz…"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/onboarding/sessions/onb_6Yq2m8Lk1Pz4Rt7v/connect", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "bot_token": "7351234567:AAFz…"
  }),
});
console.log(response.status, await response.json());
```

```python
import requests

response = requests.post(
    "https://api.easyhook.dev/v1/onboarding/sessions/onb_6Yq2m8Lk1Pz4Rt7v/connect",
    json={
        "bot_token": "7351234567:AAFz…"
    },
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "ok": true,
  "session": {
    "id": "5a9c3e1f-7b2d-4e8a-9f06-1c3d5e7a9b20",
    "status": "completed",
    "url": "https://www.easyhook.dev/connect/onboarding/onb_6Yq2m8Lk1Pz4Rt7v",
    "organization": {
      "name": "Tienda Ejemplo",
      "slug": "tienda-ejemplo",
      "logo_url": null
    },
    "provider": "telegram",
    "signup_mode": "coexistence",
    "language": "es",
    "return_url": "https://app.example.com/ajustes/whatsapp",
    "metadata": {
      "cliente_id": "cus_123"
    },
    "expires_at": "2027-01-09T19:00:00.000Z",
    "opened_at": null,
    "completed_at": null
  }
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `404` | [`onboarding_session_not_found`](/errors#onboarding_session_not_found) | El token no corresponde a ninguna sesión. |
| `410` | [`onboarding_session_expired`](/errors#onboarding_session_expired) | La sesión venció. Crea otra. |
| `409` | [`onboarding_session_not_pending`](/errors#onboarding_session_not_pending) | La sesión ya no está pendiente; `status` dice en qué quedó. |
| `409` | [`onboarding_session_consumed`](/errors#onboarding_session_consumed) | La sesión ya se completó. Cada sesión sirve una vez. |
| `400` | [`provider_requires_oauth_or_embedded_signup`](/errors#provider_requires_oauth_or_embedded_signup) | Ese canal no se conecta con `connect`: usa `oauth/start` o `complete`. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Empezar la autorización {#start-onboarding-oauth}

<p class="endpoint"><span class="method post">POST</span><code>/v1/onboarding/sessions/{token}/oauth/start</code><span class="scope">Permiso: token de la sesión en la URL</span></p>

Devuelve la `url` de autorización de Gmail, Outlook, Mercado Libre o TikTok. Mercado Libre pide `site_id` (por ejemplo `MLM`).

- Esta ruta la usa la página de Easyhook que abre tu cliente. Tu integración normalmente solo [crea la sesión](#create-onboarding-session) y redirige a `url`.

### Parámetros de ruta

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `token` | string · **obligatorio** | Token de la sesión (`onb_…`), el final de la `url`. |

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `site_id` | string · opcional | Solo Mercado Libre: país (`MLM`, `MLA`, `MLB`…). |

### Ejemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/onboarding/sessions/onb_6Yq2m8Lk1Pz4Rt7v/oauth/start" \
  -H "Content-Type: application/json" \
  -d '{}'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/onboarding/sessions/onb_6Yq2m8Lk1Pz4Rt7v/oauth/start", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({}),
});
console.log(response.status, await response.json());
```

```python
import requests

response = requests.post(
    "https://api.easyhook.dev/v1/onboarding/sessions/onb_6Yq2m8Lk1Pz4Rt7v/oauth/start",
    json={},
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "url": "https://accounts.google.com/o/oauth2/v2/auth?client_id=…"
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `404` | [`onboarding_session_not_found`](/errors#onboarding_session_not_found) | El token no corresponde a ninguna sesión. |
| `410` | [`onboarding_session_expired`](/errors#onboarding_session_expired) | La sesión venció. Crea otra. |
| `409` | [`onboarding_session_not_pending`](/errors#onboarding_session_not_pending) | La sesión ya no está pendiente; `status` dice en qué quedó. |
| `503` | [`channel_oauth_not_configured`](/errors#channel_oauth_not_configured) | La autorización de ese proveedor no está disponible. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

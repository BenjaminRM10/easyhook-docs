# Consentimiento

Easyhook guarda si cada contacto aceptó (`opt_in`) o rechazó (`opt_out`) mensajes de servicio y de marketing. Con opt-out, las plantillas se bloquean con `recipient_opted_out`. Puedes registrar el consentimiento que ya juntaste en tu sitio o CRM, o usar los Flows de Easyhook para pedirlo dentro de WhatsApp. El paso a paso está en [Consentimiento](/guides/consent).

El registro de Easyhook es una protección operativa. Juntar un permiso válido sigue siendo responsabilidad de tu organización.

## Registrar consentimiento {#record-consent}

<p class="endpoint"><span class="method post">POST</span><code>/v1/consent</code><span class="scope">Permiso: <code>messages:write</code> o <code>telephony:write</code></span></p>

Guarda un opt-in u opt-out que obtuviste fuera de Easyhook. Un `opt_in` necesita `evidence`: qué aceptó la persona y cuándo. Para consentimiento de llamadas usa `channel: "voice"` y el permiso `telephony:write`.

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `from` | string · **obligatorio** | Número de WhatsApp de tu organización. El consentimiento se guarda por cuenta de WhatsApp Business: no se comparte entre cuentas. También acepta `phone_id` o `waba_id`. |
| `to` | string · **obligatorio** | Teléfono o BSUID del contacto. |
| `scope` | string · **obligatorio** | `service` o `marketing`. Otro valor responde `missing_required_fields`. |
| `status` | string · **obligatorio** | `opt_in`, `opt_out` o `pending_opt_out`. |
| `evidence` | object · opcional | Obligatorio con `opt_in`. Por ejemplo, versión del formulario, URL y hora. |
| `source` | string · opcional | De dónde vino, por ejemplo `customer_form`. |
| `captured_at` | string · opcional | Cuándo lo obtuviste (ISO 8601). |
| `channel` | string · opcional | `voice` para consentimiento de llamadas. Por defecto, WhatsApp. |

### Ejemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/consent" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "to": "15550100003",
    "scope": "marketing",
    "status": "opt_in",
    "source": "customer_form",
    "evidence": {
      "form": "registro-tienda-v3",
      "url": "https://example.com/registro",
      "accepted_at": "2027-01-08T18:00:00.000Z"
    }
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/consent", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "15550100002",
    "to": "15550100003",
    "scope": "marketing",
    "status": "opt_in",
    "source": "customer_form",
    "evidence": {
      "form": "registro-tienda-v3",
      "url": "https://example.com/registro",
      "accepted_at": "2027-01-08T18:00:00.000Z"
    }
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/consent",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "15550100002",
        "to": "15550100003",
        "scope": "marketing",
        "status": "opt_in",
        "source": "customer_form",
        "evidence": {
            "form": "registro-tienda-v3",
            "url": "https://example.com/registro",
            "accepted_at": "2027-01-08T18:00:00.000Z"
        }
    },
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "ok": true,
  "consent": {
    "tenantId": "00000000-0000-4000-8000-000000000001",
    "wabaId": "3c8e1f20-6a4b-4d7e-8f19-2b5c0d9a7e43",
    "phoneId": "7a1c9e40-2b6d-4f8a-9c3e-5d1b0a7f6e21",
    "recipient": "15550100003",
    "scope": "marketing",
    "status": "opt_in",
    "contactId": "2f8e6d4c-1b3a-4c5e-9d7f-0a1b2c3d4e5f",
    "previousStatus": "unknown",
    "changed": true
  }
}
```

Esta respuesta usa nombres en camelCase, a diferencia del resto de la API. `changed: false` indica que el estado ya era ese.

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `400` | [`consent_evidence_required`](/errors#consent_evidence_required) | Un `opt_in` necesita `evidence` con lo que la persona aceptó y cuándo. |
| `404` | [`phone_not_found`](/errors#phone_not_found) | Ese número no está conectado a tu organización. Lista los tuyos con `GET /v1/senders`. |
| `404` | [`voice_sender_not_found`](/errors#voice_sender_not_found) | El número de `from` no es un número de Telefonía de tu organización. |
| `400` | [`invalid_voice_consent_fields`](/errors#invalid_voice_consent_fields) | En consentimiento de voz faltan `to`, `status`, `source` o `captured_at`, o no son válidos. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Pedir consentimiento por WhatsApp {#send-consent-flow}

<p class="endpoint"><span class="method post">POST</span><code>/v1/consent</code><span class="scope">Permiso: <code>messages:write</code></span></p>

Con `mode`, la misma ruta envía el Flow de Easyhook para aceptar (`opt_in`) o dejar de recibir (`opt_out`) mensajes. Necesita la ventana de 24 horas abierta y el consentimiento [activado](#enable-consent). La respuesta del cliente se guarda sola y llega como `consent.updated`.

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `from` | string · **obligatorio** | Número de WhatsApp de tu organización. El consentimiento se guarda por cuenta de WhatsApp Business: no se comparte entre cuentas. También acepta `phone_id` o `waba_id`. |
| `to` | string · **obligatorio** | Teléfono o BSUID del contacto. |
| `mode` | string · **obligatorio** | `opt_in` u `opt_out`. |
| `body` | string · opcional | Texto del mensaje solo para este envío. |
| `cta` | string · opcional | Texto del botón solo para este envío. |

### Ejemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/consent" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "to": "15550100003",
    "mode": "opt_in"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/consent", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "15550100002",
    "to": "15550100003",
    "mode": "opt_in"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/consent",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "15550100002",
        "to": "15550100003",
        "mode": "opt_in"
    },
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "ok": true,
  "accepted": true,
  "delivery_status": "pending",
  "wamid": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY"
}
```

`accepted` significa que Meta recibió el envío, no que el cliente ya lo vio.

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `409` | [`consent_not_enabled`](/errors#consent_not_enabled) | El consentimiento no está activo en esta cuenta. Actívalo con `POST /v1/consent/enable`. |
| `409` | [`customer_service_window_closed`](/errors#customer_service_window_closed) | Pasaron más de 24 horas desde el último mensaje del cliente, o no hay mensaje suyo. Manda una plantilla aprobada. |
| `404` | [`phone_not_found`](/errors#phone_not_found) | Ese número no está conectado a tu organización. Lista los tuyos con `GET /v1/senders`. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Consultar el consentimiento de un contacto {#get-consent-status}

<p class="endpoint"><span class="method get">GET</span><code>/v1/consent/status</code><span class="scope">Permiso: <code>messages:read</code></span></p>

Devuelve el estado de `service` y `marketing`: `opt_in`, `opt_out` o `unknown`. `unknown` significa que no hay registro, no que aceptó. No devuelve la evidencia.

### Parámetros de consulta

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `from` | string · **obligatorio** | Número de WhatsApp de tu organización. El consentimiento se guarda por cuenta de WhatsApp Business: no se comparte entre cuentas. También acepta `phone_id` o `waba_id`. |
| `contact` | string · **obligatorio** | Teléfono o BSUID del contacto. También acepta `to`. |

### Ejemplo

```bash
curl "https://api.easyhook.dev/v1/consent/status?from=15550100002&contact=15550100003" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/consent/status?from=15550100002&contact=15550100003", {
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
    "https://api.easyhook.dev/v1/consent/status?from=15550100002&contact=15550100003",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "consent": {
    "contact": "15550100003",
    "account": {
      "id": "109876543210987"
    },
    "service": {
      "status": "opt_in",
      "updated_at": "2027-01-08T18:00:00.000Z",
      "source": "whatsapp_flow",
      "pending_opt_out": false,
      "pending_opt_out_at": null,
      "pending_opt_out_expires_at": null
    },
    "marketing": {
      "status": "unknown",
      "updated_at": null,
      "source": null,
      "pending_opt_out": false,
      "pending_opt_out_at": null,
      "pending_opt_out_expires_at": null
    }
  }
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `404` | [`phone_not_found`](/errors#phone_not_found) | Ese número no está conectado a tu organización. Lista los tuyos con `GET /v1/senders`. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Activar los Flows de consentimiento {#enable-consent}

<p class="endpoint"><span class="method post">POST</span><code>/v1/consent/enable</code><span class="scope">Permiso: <code>flows:write</code></span></p>

Crea y publica en Meta dos Flows (uno para aceptar, otro para darse de baja) y activa el consentimiento en la cuenta de WhatsApp Business. Si cambias los textos, vuelve a llamarla: Meta no deja editar un Flow publicado y se crea una versión nueva.

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `from` | string · **obligatorio** | Número de WhatsApp de tu organización. El consentimiento se guarda por cuenta de WhatsApp Business: no se comparte entre cuentas. También acepta `phone_id` o `waba_id`. |
| `copy` | object · opcional | Textos del Flow: `language` (`es`, `en`, `pt-BR`), `business_name`, `opt_in_message_body`, `opt_in_message_cta`, `opt_in_screen_title`, `opt_in_heading`, `opt_in_body`, los mismos con `opt_out_` y `footer`. `{business_name}` se reemplaza. |
| `auto_opt_in_enabled` | boolean · opcional | Manda el Flow de opt-in 23 horas después del primer mensaje de cada contacto, si sigue abierta la ventana. |
| `custom_keywords` | array · opcional | Frases extra que inician una baja, además de las fijas de Easyhook. |

### Ejemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/consent/enable" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "copy": {
      "language": "es",
      "business_name": "Tienda Ejemplo"
    }
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/consent/enable", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "15550100002",
    "copy": {
      "language": "es",
      "business_name": "Tienda Ejemplo"
    }
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/consent/enable",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "15550100002",
        "copy": {
            "language": "es",
            "business_name": "Tienda Ejemplo"
        }
    },
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "ok": true,
  "config": {
    "id": "e1f2a3b4-c5d6-4e7f-8a9b-0c1d2e3f4a5b",
    "waba_id": "3c8e1f20-6a4b-4d7e-8f19-2b5c0d9a7e43",
    "enabled": true,
    "auto_opt_in_enabled": false,
    "flow_local_id": "9b7c2f0e-1d4a-4c55-8e2b-6a3f1c9d0e72",
    "flow_name": "easyhook_consent_preferences",
    "fixed_keywords": [
      "stop",
      "unsubscribe",
      "baja",
      "dame de baja",
      "no me contactes",
      "…"
    ],
    "custom_keywords": [
      "ya no me manden promociones"
    ],
    "copy": {
      "language": "es",
      "business_name": "Tienda Ejemplo"
    },
    "status": "active",
    "last_error": null
  }
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `404` | [`phone_not_found`](/errors#phone_not_found) | Ese número no está conectado a tu organización. Lista los tuyos con `GET /v1/senders`. |
| `404` | [`waba_not_found`](/errors#waba_not_found) | Esa cuenta de WhatsApp Business no es de tu organización. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Consultar la configuración {#get-consent-config}

<p class="endpoint"><span class="method get">GET</span><code>/v1/consent/config</code><span class="scope">Permiso: <code>flows:read</code></span></p>

Devuelve si el consentimiento está activo, los textos y las palabras de baja de la cuenta de WhatsApp Business.

### Parámetros de consulta

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `from` | string · **obligatorio** | Número de WhatsApp de tu organización. El consentimiento se guarda por cuenta de WhatsApp Business: no se comparte entre cuentas. También acepta `phone_id` o `waba_id`. |

### Ejemplo

```bash
curl "https://api.easyhook.dev/v1/consent/config?from=15550100002" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/consent/config?from=15550100002", {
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
    "https://api.easyhook.dev/v1/consent/config?from=15550100002",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "config": {
    "id": "e1f2a3b4-c5d6-4e7f-8a9b-0c1d2e3f4a5b",
    "waba_id": "3c8e1f20-6a4b-4d7e-8f19-2b5c0d9a7e43",
    "enabled": true,
    "auto_opt_in_enabled": false,
    "flow_local_id": "9b7c2f0e-1d4a-4c55-8e2b-6a3f1c9d0e72",
    "flow_name": "easyhook_consent_preferences",
    "fixed_keywords": [
      "stop",
      "unsubscribe",
      "baja",
      "dame de baja",
      "no me contactes",
      "…"
    ],
    "custom_keywords": [
      "ya no me manden promociones"
    ],
    "copy": {
      "language": "es",
      "business_name": "Tienda Ejemplo"
    },
    "status": "active",
    "last_error": null
  }
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `404` | [`phone_not_found`](/errors#phone_not_found) | Ese número no está conectado a tu organización. Lista los tuyos con `GET /v1/senders`. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Cambiar la configuración {#update-consent-config}

<p class="endpoint"><span class="method patch">PATCH</span><code>/v1/consent/config</code><span class="scope">Permiso: <code>flows:write</code></span></p>

Guarda textos, palabras de baja y el opt-in automático. Los Flows publicados no cambian hasta que llames a [Activar](#enable-consent) otra vez.

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `from` | string · **obligatorio** | Número de WhatsApp de tu organización. El consentimiento se guarda por cuenta de WhatsApp Business: no se comparte entre cuentas. También acepta `phone_id` o `waba_id`. |
| `copy` | object · opcional | Textos del Flow: `language` (`es`, `en`, `pt-BR`), `business_name`, `opt_in_message_body`, `opt_in_message_cta`, `opt_in_screen_title`, `opt_in_heading`, `opt_in_body`, los mismos con `opt_out_` y `footer`. `{business_name}` se reemplaza. |
| `auto_opt_in_enabled` | boolean · opcional | Manda el Flow de opt-in 23 horas después del primer mensaje de cada contacto, si sigue abierta la ventana. |
| `custom_keywords` | array · opcional | Frases extra que inician una baja, además de las fijas de Easyhook. |

### Ejemplo

```bash
curl -X PATCH "https://api.easyhook.dev/v1/consent/config" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "custom_keywords": [
      "ya no me manden promociones"
    ]
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/consent/config", {
  method: "PATCH",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "15550100002",
    "custom_keywords": [
      "ya no me manden promociones"
    ]
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.patch(
    "https://api.easyhook.dev/v1/consent/config",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "15550100002",
        "custom_keywords": [
            "ya no me manden promociones"
        ]
    },
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "ok": true,
  "config": {
    "id": "e1f2a3b4-c5d6-4e7f-8a9b-0c1d2e3f4a5b",
    "waba_id": "3c8e1f20-6a4b-4d7e-8f19-2b5c0d9a7e43",
    "enabled": true,
    "auto_opt_in_enabled": false,
    "flow_local_id": "9b7c2f0e-1d4a-4c55-8e2b-6a3f1c9d0e72",
    "flow_name": "easyhook_consent_preferences",
    "fixed_keywords": [
      "stop",
      "unsubscribe",
      "baja",
      "dame de baja",
      "no me contactes",
      "…"
    ],
    "custom_keywords": [
      "ya no me manden promociones"
    ],
    "copy": {
      "language": "es",
      "business_name": "Tienda Ejemplo"
    },
    "status": "active",
    "last_error": null
  }
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `404` | [`phone_not_found`](/errors#phone_not_found) | Ese número no está conectado a tu organización. Lista los tuyos con `GET /v1/senders`. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

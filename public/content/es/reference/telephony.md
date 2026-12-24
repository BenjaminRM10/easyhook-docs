# Telefonía

Números propios para SMS, MMS y llamadas, y llamadas por WhatsApp. Las respuestas no cambian según el proveedor. Para enviar SMS usa [Enviar un texto](/reference/messages#send-text) con tu número en `from`. Precios, compra de números y llamadas con IA están en [Telefonía](/telecom).

Las llaves antiguas con `messages:read` o `messages:write` siguen funcionando. Si falta el permiso, estas rutas responden `401 invalid_api_key_or_scope`.

## Consultar capacidades {#telecom-capabilities}

<p class="endpoint"><span class="method get">GET</span><code>/v1/telecom/capabilities</code><span class="scope">Permiso: <code>telephony:read</code></span></p>

Dice qué proveedores de telefonía y llamadas de WhatsApp están disponibles y con qué capacidades.

### Ejemplo

```bash
curl "https://api.easyhook.dev/v1/telecom/capabilities" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/telecom/capabilities", {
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
    "https://api.easyhook.dev/v1/telecom/capabilities",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "providers": [
    {
      "provider": "telnyx",
      "configured": true,
      "webrtc_authorization_configured": true,
      "capabilities": [
        "number.search",
        "sms.outbound",
        "mms.outbound",
        "voice.inbound",
        "voice.outbound",
        "voice.webrtc"
      ],
      "portability": "country_and_number_dependent"
    }
  ],
  "whatsapp_calling": {
    "configured": true,
    "capabilities": [
      "voice.inbound",
      "voice.outbound",
      "voice.webrtc"
    ]
  },
  "routing": {
    "strategy": "assigned_then_round_robin",
    "single_active_offer": true,
    "default_ring_timeout_seconds": 20
  },
  "contract": {
    "numbers": "v1",
    "messages": "v1",
    "calls": "v1",
    "call_endpoints": "v1"
  }
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | La llave falta o no tiene `telephony:*` ni `messages:*`; `required_any` dice cuáles sirven. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Listar tus números {#list-numbers}

<p class="endpoint"><span class="method get">GET</span><code>/v1/telecom/numbers</code><span class="scope">Permiso: <code>telephony:read</code></span></p>

Devuelve los números de telefonía de tu organización con sus capacidades.

### Ejemplo

```bash
curl "https://api.easyhook.dev/v1/telecom/numbers" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/telecom/numbers", {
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
    "https://api.easyhook.dev/v1/telecom/numbers",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "numbers": [
    {
      "id": "8e7d6c5b-4a39-4281-9f0e-1d2c3b4a5968",
      "provider": "telnyx",
      "phone_number": "+13125550100",
      "display_name": "Ventas Chicago",
      "status": "active",
      "capabilities": [
        "sms.outbound",
        "sms.inbound",
        "voice.inbound",
        "voice.outbound"
      ],
      "messaging_profile_id": "1f2e3d4c-5b6a-4798-8a9b-0c1d2e3f4a5b",
      "channel_id": "9a8b7c6d-5e4f-4a3b-2c1d-0e9f8a7b6c5d",
      "created_at": "2027-01-02T18:00:00.000Z",
      "updated_at": "2027-01-02T18:00:00.000Z"
    }
  ]
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | La llave falta o no tiene `telephony:*` ni `messages:*`; `required_any` dice cuáles sirven. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Buscar números disponibles {#search-numbers}

<p class="endpoint"><span class="method get">GET</span><code>/v1/telecom/numbers/available</code><span class="scope">Permiso: <code>telephony:read</code></span></p>

Busca números para comprar, con su precio en la moneda de tu saldo. Buscar no compra nada; el precio y la disponibilidad pueden cambiar antes de la orden.

### Parámetros de consulta

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `country_code` | string · **obligatorio** | `US`, `CA` o `MX`. |
| `area_code` | string · opcional | Lada, por ejemplo `312`. |
| `contains` | string · opcional | Dígitos que debe contener. |
| `number_type` | string · opcional | `local` (por defecto), `toll_free` o `mobile`. |
| `capabilities` | string · opcional | Repite el parámetro: `sms.outbound`, `voice.outbound`… |
| `limit` | integer · opcional | Máximo de resultados. |

### Ejemplo

```bash
curl "https://api.easyhook.dev/v1/telecom/numbers/available?country_code=US&area_code=312" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/telecom/numbers/available?country_code=US&area_code=312", {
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
    "https://api.easyhook.dev/v1/telecom/numbers/available?country_code=US&area_code=312",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "numbers": [
    {
      "phone_number": "+13125550142",
      "country_code": "US",
      "number_type": "local",
      "capabilities": [
        "sms.outbound",
        "voice.outbound"
      ],
      "activation_price": {
        "amount": "20",
        "currency": "MXN",
        "amount_millicents": 2000000
      },
      "initial_period_price": {
        "amount": "6.45",
        "currency": "MXN",
        "amount_millicents": 645000
      },
      "monthly_price": {
        "amount": "25",
        "currency": "MXN",
        "amount_millicents": 2500000
      },
      "due_today": {
        "amount": "26.45",
        "currency": "MXN",
        "amount_millicents": 2645000
      },
      "next_renewal_at": "2027-02-01T00:00:00.000Z"
    }
  ],
  "pricing": {
    "initial_period_policy": "inclusive_utc_calendar_days_until_next_month",
    "usage_is_estimated": true,
    "usage_varies_by": [
      "destination",
      "operator",
      "message_segments",
      "duration"
    ],
    "incoming_usage_is_billable": true,
    "prices_include_exchange_protection": true
  }
}
```

Recortado: cada número trae también `initial_period` y `usage_estimates`.

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | La llave falta o no tiene `telephony:*` ni `messages:*`; `required_any` dice cuáles sirven. |
| `400` | [`invalid_country_code`](/errors#invalid_country_code) | `country_code` debe ser `US`, `CA` o `MX` (`allowed_values`). |
| `503` | [`telecom_provider_not_configured`](/errors#telecom_provider_not_configured) | La telefonía no está disponible en este momento. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Comprar un número {#order-number}

<p class="endpoint"><span class="method post">POST</span><code>/v1/telecom/numbers/orders</code><span class="scope">Permiso: <code>telephony:write</code></span></p>

Compra un número con cargo a tu saldo: activación, el resto del mes y renta mensual. Manda los importes que te dio la búsqueda; si cambiaron, la orden se rechaza y no se cobra.

- `Idempotency-Key` es obligatorio.

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `phone_number` | string · **obligatorio** | Número de la búsqueda, en E.164. |
| `country_code` | string · **obligatorio** | País del número. |
| `expected_currency` | string · **obligatorio** | Moneda de la búsqueda. |
| `expected_due_today_amount_millicents` | integer · **obligatorio** | `due_today.amount_millicents` de la búsqueda. |
| `expected_activation_amount_millicents` | integer · **obligatorio** | `activation_price.amount_millicents`. |
| `expected_initial_period_amount_millicents` | integer · **obligatorio** | `initial_period_price.amount_millicents`. |
| `expected_monthly_amount_millicents` | integer · **obligatorio** | `monthly_price.amount_millicents`. |
| `messaging_profile_id` | string · opcional | Perfil de mensajería para SMS. Si falta, el de la organización. |

### Ejemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/telecom/numbers/orders" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Idempotency-Key: compra-13125550142" \
  -H "Content-Type: application/json" \
  -d '{
    "phone_number": "+13125550142",
    "country_code": "US",
    "expected_currency": "MXN",
    "expected_due_today_amount_millicents": 2645000,
    "expected_activation_amount_millicents": 2000000,
    "expected_initial_period_amount_millicents": 645000,
    "expected_monthly_amount_millicents": 2500000
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/telecom/numbers/orders", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Idempotency-Key": "compra-13125550142",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "phone_number": "+13125550142",
    "country_code": "US",
    "expected_currency": "MXN",
    "expected_due_today_amount_millicents": 2645000,
    "expected_activation_amount_millicents": 2000000,
    "expected_initial_period_amount_millicents": 645000,
    "expected_monthly_amount_millicents": 2500000
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/telecom/numbers/orders",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}", "Idempotency-Key": "compra-13125550142"},
    json={
        "phone_number": "+13125550142",
        "country_code": "US",
        "expected_currency": "MXN",
        "expected_due_today_amount_millicents": 2645000,
        "expected_activation_amount_millicents": 2000000,
        "expected_initial_period_amount_millicents": 645000,
        "expected_monthly_amount_millicents": 2500000
    },
)
print(response.status_code, response.json())
```

### Respuesta `202`

```json
{
  "number": {
    "id": "8e7d6c5b-4a39-4281-9f0e-1d2c3b4a5968",
    "provider": "telnyx",
    "phone_number": "+13125550142",
    "display_name": null,
    "status": "provisioning",
    "capabilities": [
      "sms.outbound",
      "voice.outbound"
    ],
    "messaging_profile_id": null,
    "channel_id": null,
    "created_at": "2027-01-09T18:00:00.000Z",
    "updated_at": "2027-01-09T18:00:00.000Z"
  },
  "activation_price": {
    "amount": "20",
    "currency": "MXN",
    "amount_millicents": 2000000
  },
  "initial_period_price": {
    "amount": "6.45",
    "currency": "MXN",
    "amount_millicents": 645000
  },
  "monthly_price": {
    "amount": "25",
    "currency": "MXN",
    "amount_millicents": 2500000
  },
  "due_today": {
    "amount": "26.45",
    "currency": "MXN",
    "amount_millicents": 2645000
  },
  "initial_period": {
    "starts_at": "2027-01-09",
    "ends_at": "2027-01-31"
  },
  "next_renewal_at": "2027-02-01T00:00:00.000Z"
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | La llave falta o no tiene `telephony:*` ni `messages:*`; `required_any` dice cuáles sirven. |
| `400` | [`idempotency_key_required`](/errors#idempotency_key_required) | Esta ruta exige el encabezado `Idempotency-Key`. |
| `400` | [`invalid_number_order_fields`](/errors#invalid_number_order_fields) | Faltan campos de la orden o no tienen el formato esperado. |
| `409` | [`telecom_price_changed`](/errors#telecom_price_changed) | El precio cambió desde la búsqueda. La respuesta trae los precios actuales; no se cobró nada. |
| `409` | [`telecom_number_no_longer_available`](/errors#telecom_number_no_longer_available) | Alguien más compró el número. Busca otro. |
| `409` | [`telecom_regulatory_requirements_required`](/errors#telecom_regulatory_requirements_required) | El país pide documentos regulatorios antes de comprar. Complétalos en el portal. |
| `409` | [`telecom_messaging_profile_required`](/errors#telecom_messaging_profile_required) | Un número con SMS necesita un perfil de mensajería activo para ese país. |
| `402` | [`insufficient_balance`](/errors#insufficient_balance) | El saldo no alcanza para la operación. Recarga en el portal y reintenta. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Consultar el reparto de llamadas {#get-call-routing}

<p class="endpoint"><span class="method get">GET</span><code>/v1/call-routing</code><span class="scope">Permiso: <code>telephony:read</code></span></p>

Devuelve cómo se reparten las llamadas entrantes de un número entre tu equipo.

### Parámetros de consulta

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `phone_id` | string · **obligatorio** | ID del número de telefonía, o del número de WhatsApp con `channel=whatsapp`. |
| `channel` | string · opcional | `whatsapp` para un número de WhatsApp. |

### Ejemplo

```bash
curl "https://api.easyhook.dev/v1/call-routing?phone_id=8e7d6c5b-4a39-4281-9f0e-1d2c3b4a5968" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/call-routing?phone_id=8e7d6c5b-4a39-4281-9f0e-1d2c3b4a5968", {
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
    "https://api.easyhook.dev/v1/call-routing?phone_id=8e7d6c5b-4a39-4281-9f0e-1d2c3b4a5968",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "strategy": "assigned_then_round_robin",
  "ring_timeout_seconds": 20,
  "max_attempts": 5,
  "owner_admin_fallback": true,
  "external_phone_strategy": "round_robin",
  "destinations": [
    {
      "kind": "portal_app",
      "label": "Equipo",
      "phone_number": null,
      "priority": 1
    }
  ],
  "single_active_offer": true,
  "updated_at": "2027-01-09T18:00:00.000Z"
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | La llave falta o no tiene `telephony:*` ni `messages:*`; `required_any` dice cuáles sirven. |
| `404` | [`call_routing_number_not_found`](/errors#call_routing_number_not_found) | Ese número de Telefonía no es de tu organización. |
| `404` | [`whatsapp_phone_not_found`](/errors#whatsapp_phone_not_found) | Ese número de WhatsApp no es de tu organización. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Cambiar el reparto de llamadas {#update-call-routing}

<p class="endpoint"><span class="method patch">PATCH</span><code>/v1/call-routing</code><span class="scope">Permiso: <code>telephony:write</code></span></p>

Define a quién suena primero, cuánto tiempo y cuántos intentos. En WhatsApp solo hay destinos del portal y la app.

### Parámetros de consulta

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `phone_id` | string · **obligatorio** | ID del número. |
| `channel` | string · opcional | `whatsapp` para un número de WhatsApp. |

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `strategy` | string · opcional | `assigned_then_round_robin`, `round_robin` o `api_only`. |
| `ring_timeout_seconds` | integer · opcional | De 8 a 30. |
| `max_attempts` | integer · opcional | De 1 a 20. |
| `owner_admin_fallback` | boolean · opcional | Si nadie contesta, suena a dueños y administradores. |
| `destinations` | array · opcional | Destinos ordenados `{ "kind", "label", "phone_number", "priority" }`. Un teléfono externo usa `kind: "external_phone"`. |
| `external_phone_strategy` | string · opcional | `round_robin` o `random`. |

### Ejemplo

```bash
curl -X PATCH "https://api.easyhook.dev/v1/call-routing?phone_id=8e7d6c5b-4a39-4281-9f0e-1d2c3b4a5968" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "strategy": "round_robin",
    "ring_timeout_seconds": 20,
    "destinations": [
      {
        "kind": "portal_app",
        "label": "Equipo",
        "priority": 1
      }
    ]
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/call-routing?phone_id=8e7d6c5b-4a39-4281-9f0e-1d2c3b4a5968", {
  method: "PATCH",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "strategy": "round_robin",
    "ring_timeout_seconds": 20,
    "destinations": [
      {
        "kind": "portal_app",
        "label": "Equipo",
        "priority": 1
      }
    ]
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.patch(
    "https://api.easyhook.dev/v1/call-routing?phone_id=8e7d6c5b-4a39-4281-9f0e-1d2c3b4a5968",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "strategy": "round_robin",
        "ring_timeout_seconds": 20,
        "destinations": [
            {
                "kind": "portal_app",
                "label": "Equipo",
                "priority": 1
            }
        ]
    },
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "strategy": "round_robin",
  "ring_timeout_seconds": 20,
  "max_attempts": 5,
  "owner_admin_fallback": true,
  "external_phone_strategy": "round_robin",
  "destinations": [
    {
      "kind": "portal_app",
      "label": "Equipo",
      "phone_number": null,
      "priority": 1
    }
  ],
  "single_active_offer": true,
  "updated_at": "2027-01-09T18:00:00.000Z"
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | La llave falta o no tiene `telephony:*` ni `messages:*`; `required_any` dice cuáles sirven. |
| `400` | [`invalid_call_routing_strategy`](/errors#invalid_call_routing_strategy) | `strategy` debe ser `assigned_then_round_robin`, `round_robin` o `api_only`. |
| `400` | [`invalid_external_phone_strategy`](/errors#invalid_external_phone_strategy) | `external_phone_strategy` debe ser `round_robin` o `random`. |
| `400` | [`invalid_inbound_call_destinations`](/errors#invalid_inbound_call_destinations) | `destinations` falta, tiene más de 22 o algún destino no es válido. |
| `400` | [`whatsapp_call_routing_external_phone_unsupported`](/errors#whatsapp_call_routing_external_phone_unsupported) | En WhatsApp no se puede desviar a un teléfono externo. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Consultar las llamadas de WhatsApp {#get-whatsapp-calling-settings}

<p class="endpoint"><span class="method get">GET</span><code>/v1/whatsapp/calling/settings</code><span class="scope">Permiso: <code>telephony:read</code></span></p>

Devuelve la configuración de llamadas del número en Meta: si están activas, si se ve el ícono y si se aceptan solicitudes de devolución de llamada.

### Parámetros de consulta

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `from` | string · opcional | Número de WhatsApp de tu organización. Usa `from` o `phone_id`. |
| `phone_id` | string · opcional | ID de Easyhook del número. |

### Ejemplo

```bash
curl "https://api.easyhook.dev/v1/whatsapp/calling/settings?from=15550100002" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/whatsapp/calling/settings?from=15550100002", {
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
    "https://api.easyhook.dev/v1/whatsapp/calling/settings?from=15550100002",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "phone_id": "7a1c9e40-2b6d-4f8a-9c3e-5d1b0a7f6e21",
  "meta_phone_number_id": "109876543210987",
  "calling": {
    "status": "ENABLED",
    "call_icon_visibility": "DEFAULT",
    "callback_permission_status": "ENABLED"
  }
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | La llave falta o no tiene `telephony:*` ni `messages:*`; `required_any` dice cuáles sirven. |
| `404` | [`whatsapp_phone_not_found`](/errors#whatsapp_phone_not_found) | Ese número de WhatsApp no es de tu organización. |
| `502` | [`whatsapp_calling_settings_failed`](/errors#whatsapp_calling_settings_failed) | Meta rechazó el cambio; `meta` trae el detalle. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Activar o apagar las llamadas de WhatsApp {#update-whatsapp-calling-settings}

<p class="endpoint"><span class="method patch">PATCH</span><code>/v1/whatsapp/calling/settings</code><span class="scope">Permiso: <code>telephony:write</code></span></p>

Cambia la configuración de llamadas del número en Meta. Los campos que no mandes toman el valor por defecto, no el actual.

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `from` | string · opcional | Número de WhatsApp de tu organización. Usa `from` o `phone_id`. |
| `phone_id` | string · opcional | ID de Easyhook del número. |
| `status` | string · opcional | `ENABLED` (por defecto) o `DISABLED`. |
| `call_icon_visibility` | string · opcional | `DEFAULT` (por defecto) o `DISABLE_ALL` para ocultar el ícono. |
| `callback_permission_status` | string · opcional | `ENABLED` (por defecto) o `DISABLED`. |

### Ejemplo

```bash
curl -X PATCH "https://api.easyhook.dev/v1/whatsapp/calling/settings" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "status": "ENABLED",
    "call_icon_visibility": "DEFAULT",
    "callback_permission_status": "ENABLED"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/whatsapp/calling/settings", {
  method: "PATCH",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "15550100002",
    "status": "ENABLED",
    "call_icon_visibility": "DEFAULT",
    "callback_permission_status": "ENABLED"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.patch(
    "https://api.easyhook.dev/v1/whatsapp/calling/settings",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "15550100002",
        "status": "ENABLED",
        "call_icon_visibility": "DEFAULT",
        "callback_permission_status": "ENABLED"
    },
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "ok": true,
  "phone_id": "7a1c9e40-2b6d-4f8a-9c3e-5d1b0a7f6e21",
  "meta_phone_number_id": "109876543210987",
  "calling": {
    "status": "ENABLED",
    "call_icon_visibility": "DEFAULT",
    "callback_permission_status": "ENABLED"
  }
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | La llave falta o no tiene `telephony:*` ni `messages:*`; `required_any` dice cuáles sirven. |
| `400` | [`invalid_whatsapp_calling_settings`](/errors#invalid_whatsapp_calling_settings) | Algún valor de `status`, `call_icon_visibility` o `callback_permission_status` no es válido. |
| `404` | [`whatsapp_phone_not_found`](/errors#whatsapp_phone_not_found) | Ese número de WhatsApp no es de tu organización. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Consultar el permiso para llamar {#get-whatsapp-calling-permission}

<p class="endpoint"><span class="method get">GET</span><code>/v1/whatsapp/calling/permissions</code><span class="scope">Permiso: <code>telephony:read</code></span></p>

Devuelve si puedes llamar a un contacto por WhatsApp y qué acciones permite Meta ahora. Llama solo si `start_call` está permitido.

### Parámetros de consulta

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `from` | string · opcional | Número de WhatsApp de tu organización. Usa `from` o `phone_id`. |
| `phone_id` | string · opcional | ID de Easyhook del número. |
| `to` | string · **obligatorio** | Teléfono del contacto. |

### Ejemplo

```bash
curl "https://api.easyhook.dev/v1/whatsapp/calling/permissions?from=15550100002&to=15550100003" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/whatsapp/calling/permissions?from=15550100002&to=15550100003", {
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
    "https://api.easyhook.dev/v1/whatsapp/calling/permissions?from=15550100002&to=15550100003",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "phone_id": "7a1c9e40-2b6d-4f8a-9c3e-5d1b0a7f6e21",
  "to": "15550100003",
  "permission": {
    "permission": {
      "status": "granted",
      "expiration_time": 1736467200
    },
    "actions": [
      {
        "action_name": "start_call",
        "can_perform_action": true
      },
      {
        "action_name": "send_call_permission_request",
        "can_perform_action": false
      }
    ]
  }
}
```

`permission` es la respuesta de Meta sin cambios.

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | La llave falta o no tiene `telephony:*` ni `messages:*`; `required_any` dice cuáles sirven. |
| `400` | [`invalid_call_permission_query`](/errors#invalid_call_permission_query) | Falta `to`. |
| `404` | [`whatsapp_phone_not_found`](/errors#whatsapp_phone_not_found) | Ese número de WhatsApp no es de tu organización. |
| `422` | [`whatsapp_call_permission_lookup_failed`](/errors#whatsapp_call_permission_lookup_failed) | Meta no devolvió el permiso; `meta` trae el detalle. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Pedir permiso para llamar {#request-whatsapp-calling-permission}

<p class="endpoint"><span class="method post">POST</span><code>/v1/whatsapp/calling/permissions</code><span class="scope">Permiso: <code>telephony:write</code></span></p>

Envía la solicitud de Meta para que el contacto acepte llamadas de tu negocio. La respuesta llega por webhook.

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `from` | string · opcional | Número de WhatsApp de tu organización. Usa `from` o `phone_id`. |
| `phone_id` | string · opcional | ID de Easyhook del número. |
| `to` | string · **obligatorio** | Teléfono del contacto. |
| `body` | string · **obligatorio** | Texto que acompaña la solicitud, hasta 1,024 caracteres. |

### Ejemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/whatsapp/calling/permissions" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "to": "15550100003",
    "body": "¿Podemos llamarte para ayudarte con tu pedido?"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/whatsapp/calling/permissions", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "15550100002",
    "to": "15550100003",
    "body": "¿Podemos llamarte para ayudarte con tu pedido?"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/whatsapp/calling/permissions",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "15550100002",
        "to": "15550100003",
        "body": "¿Podemos llamarte para ayudarte con tu pedido?"
    },
)
print(response.status_code, response.json())
```

### Respuesta `202`

```json
{
  "id": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY",
  "status": "accepted",
  "provider": "whatsapp",
  "type": "call_permission_request"
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | La llave falta o no tiene `telephony:*` ni `messages:*`; `required_any` dice cuáles sirven. |
| `400` | [`invalid_call_permission_request`](/errors#invalid_call_permission_request) | Falta `to` o `body`, o `body` pasa de 1,024 caracteres. |
| `404` | [`whatsapp_phone_not_found`](/errors#whatsapp_phone_not_found) | Ese número de WhatsApp no es de tu organización. |
| `422` | [`whatsapp_call_permission_request_failed`](/errors#whatsapp_call_permission_request_failed) | Meta rechazó la solicitud (por ejemplo, por límite de envíos); `meta` trae el detalle. No se cobra. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Registrar un punto de atención {#register-call-endpoint}

<p class="endpoint"><span class="method post">POST</span><code>/v1/call-endpoints</code><span class="scope">Permiso: <code>telephony:write</code></span></p>

Registra o renueva un navegador, app, servidor o dirección SIP que contesta llamadas. Web, Android e iOS reciben un token WebRTC.

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `endpoint_key` | string · **obligatorio** | Tu ID estable del dispositivo o proceso. |
| `kind` | string · **obligatorio** | `web`, `android`, `ios`, `api` o `sip`. |
| `user_id` | string · opcional | Miembro de la organización. Usa este o `external_agent_id`. |
| `external_agent_id` | string · opcional | Tu ID de agente externo. |
| `status` | string · opcional | `available` o `unavailable`. |
| `provider_address` | string · opcional | Con `sip`: dirección como `sip:agente@example.com`. |

### Ejemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/call-endpoints" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "endpoint_key": "laptop-ana",
    "kind": "web",
    "external_agent_id": "agente-ana",
    "status": "available"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/call-endpoints", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "endpoint_key": "laptop-ana",
    "kind": "web",
    "external_agent_id": "agente-ana",
    "status": "available"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/call-endpoints",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "endpoint_key": "laptop-ana",
        "kind": "web",
        "external_agent_id": "agente-ana",
        "status": "available"
    },
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "endpoint": {
    "id": "4b2d8f6e-9a1c-4e3b-a7d5-0c9e8f7a6b54",
    "endpoint_key": "laptop-ana",
    "kind": "web",
    "status": "available"
  },
  "webrtc": {
    "token": "eyJhbGciOi…",
    "expires_in_seconds": 86400
  }
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | La llave falta o no tiene `telephony:*` ni `messages:*`; `required_any` dice cuáles sirven. |
| `400` | [`invalid_call_endpoint`](/errors#invalid_call_endpoint) | Manda exactamente uno de `user_id` o `external_agent_id`. |
| `400` | [`invalid_provider_address`](/errors#invalid_provider_address) | `provider_address` debe ser `sip:usuario@host`. |
| `400` | [`provider_address_required`](/errors#provider_address_required) | Un punto `sip` necesita `provider_address`. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Renovar el token WebRTC {#issue-call-endpoint-token}

<p class="endpoint"><span class="method post">POST</span><code>/v1/call-endpoints/{endpointId}/token</code><span class="scope">Permiso: <code>telephony:write</code></span></p>

Entrega un token WebRTC nuevo para un punto de atención existente. Dura 24 horas.

### Parámetros de ruta

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `endpointId` | string · **obligatorio** | `endpoint.id`. |

### Ejemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/call-endpoints/4b2d8f6e-9a1c-4e3b-a7d5-0c9e8f7a6b54/token" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{}'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/call-endpoints/4b2d8f6e-9a1c-4e3b-a7d5-0c9e8f7a6b54/token", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({}),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/call-endpoints/4b2d8f6e-9a1c-4e3b-a7d5-0c9e8f7a6b54/token",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={},
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "token": "eyJhbGciOi…",
  "expires_in_seconds": 86400
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | La llave falta o no tiene `telephony:*` ni `messages:*`; `required_any` dice cuáles sirven. |
| `404` | [`call_endpoint_not_found`](/errors#call_endpoint_not_found) | No hay un punto de atención con ese ID en tu organización. |
| `409` | [`call_endpoint_has_no_webrtc_credential`](/errors#call_endpoint_has_no_webrtc_credential) | Ese punto de atención no usa WebRTC (por ejemplo, `sip`). |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Iniciar una llamada {#start-call}

<p class="endpoint"><span class="method post">POST</span><code>/v1/calls</code><span class="scope">Permiso: <code>telephony:write</code></span></p>

Llama por teléfono (`channel: "phone"`) o por WhatsApp (`channel: "whatsapp"`). Se reserva el costo máximo de `max_duration_seconds` y se cobra lo hablado. Con `handler: "ai"` contesta tu agente de voz; necesita opt-in de voz registrado.

- Manda `Idempotency-Key`.

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `from` | string · **obligatorio** | Tu número en E.164, o tu número de WhatsApp. |
| `to` | string · **obligatorio** | Destino. |
| `max_duration_seconds` | integer · **obligatorio** | De 30 a 14,400. |
| `channel` | string · opcional | `phone` o `whatsapp`, si `from` existe en los dos. |
| `endpoint_id` | string · opcional | Punto de atención que hace la llamada (teléfono). |
| `handler` | string · opcional | `human` (por defecto) o `ai`. |
| `context` | object · opcional | Con `ai`: datos simples que recibe el agente. |
| `session` | object · opcional | WhatsApp: `{ "sdp_type": "offer", "sdp" }` de tu cliente WebRTC. |

### Ejemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/calls" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Idempotency-Key: llamada-crm-1842" \
  -H "Content-Type: application/json" \
  -d '{
    "channel": "phone",
    "from": "+13125550100",
    "to": "+13125550199",
    "endpoint_id": "4b2d8f6e-9a1c-4e3b-a7d5-0c9e8f7a6b54",
    "max_duration_seconds": 1800
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/calls", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Idempotency-Key": "llamada-crm-1842",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "channel": "phone",
    "from": "+13125550100",
    "to": "+13125550199",
    "endpoint_id": "4b2d8f6e-9a1c-4e3b-a7d5-0c9e8f7a6b54",
    "max_duration_seconds": 1800
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/calls",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}", "Idempotency-Key": "llamada-crm-1842"},
    json={
        "channel": "phone",
        "from": "+13125550100",
        "to": "+13125550199",
        "endpoint_id": "4b2d8f6e-9a1c-4e3b-a7d5-0c9e8f7a6b54",
        "max_duration_seconds": 1800
    },
)
print(response.status_code, response.json())
```

### Respuesta `202`

```json
{
  "call": {
    "id": "6c1e9a3f-2b7d-4e5a-8f10-3d2c1b0a9e87",
    "number_id": "8e7d6c5b-4a39-4281-9f0e-1d2c3b4a5968",
    "whatsapp_phone_id": null,
    "provider": "telnyx",
    "direction": "outbound",
    "from": "+13125550100",
    "to": "+13125550199",
    "status": "initiated",
    "assigned_user_id": null,
    "accepted_endpoint_id": "4b2d8f6e-9a1c-4e3b-a7d5-0c9e8f7a6b54",
    "duration_seconds": null,
    "failure_code": null,
    "started_at": "2027-01-09T18:00:00.000Z",
    "answered_at": null,
    "ended_at": null,
    "created_at": "2027-01-09T18:00:00.000Z",
    "updated_at": "2027-01-09T18:00:00.000Z"
  },
  "maximum_reserved_cost": {
    "amount": "54",
    "currency": "MXN",
    "amount_millicents": 5400000
  },
  "webrtc": {
    "token": "eyJhbGciOi…",
    "expires_in_seconds": 86400
  }
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | La llave falta o no tiene `telephony:*` ni `messages:*`; `required_any` dice cuáles sirven. |
| `400` | [`invalid_or_missing_call_fields`](/errors#invalid_or_missing_call_fields) | Faltan `from`, `to` o `max_duration_seconds`, o no son válidos. |
| `404` | [`call_endpoint_not_found`](/errors#call_endpoint_not_found) | No hay un punto de atención con ese ID en tu organización. |
| `402` | [`insufficient_balance`](/errors#insufficient_balance) | El saldo no alcanza para la operación. Recarga en el portal y reintenta. |
| `409` | [`voice_ai_consent_required`](/errors#voice_ai_consent_required) | No hay opt-in de voz para ese número y destino. Regístralo con `POST /v1/consent` y `channel: "voice"`. |
| `409` | [`voice_ai_contact_opted_out`](/errors#voice_ai_contact_opted_out) | El contacto pidió no recibir llamadas con IA. |
| `429` | [`voice_ai_outreach_too_soon`](/errors#voice_ai_outreach_too_soon) | Ya hubo una llamada con IA a ese contacto en la última hora. |
| `429` | [`voice_ai_outreach_daily_limit`](/errors#voice_ai_outreach_daily_limit) | Ya hubo tres llamadas con IA a ese contacto en 24 horas. |
| `409` | [`voice_ai_outbound_agent_not_configured`](/errors#voice_ai_outbound_agent_not_configured) | El número no tiene agente de voz de salida. Configúralo en el portal. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Consultar una llamada {#get-call}

<p class="endpoint"><span class="method get">GET</span><code>/v1/calls/{callId}</code><span class="scope">Permiso: <code>telephony:read</code></span></p>

Devuelve estado, duración, quién contestó y el motivo de una falla.

### Parámetros de ruta

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `callId` | string · **obligatorio** | `call.id`. |

### Ejemplo

```bash
curl "https://api.easyhook.dev/v1/calls/6c1e9a3f-2b7d-4e5a-8f10-3d2c1b0a9e87" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/calls/6c1e9a3f-2b7d-4e5a-8f10-3d2c1b0a9e87", {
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
    "https://api.easyhook.dev/v1/calls/6c1e9a3f-2b7d-4e5a-8f10-3d2c1b0a9e87",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "call": {
    "id": "6c1e9a3f-2b7d-4e5a-8f10-3d2c1b0a9e87",
    "number_id": "8e7d6c5b-4a39-4281-9f0e-1d2c3b4a5968",
    "whatsapp_phone_id": null,
    "provider": "telnyx",
    "direction": "outbound",
    "from": "+13125550100",
    "to": "+13125550199",
    "status": "completed",
    "assigned_user_id": null,
    "accepted_endpoint_id": "4b2d8f6e-9a1c-4e3b-a7d5-0c9e8f7a6b54",
    "duration_seconds": 184,
    "failure_code": null,
    "started_at": "2027-01-09T18:00:00.000Z",
    "answered_at": "2027-01-09T18:00:09.000Z",
    "ended_at": "2027-01-09T18:03:13.000Z",
    "created_at": "2027-01-09T18:00:00.000Z",
    "updated_at": "2027-01-09T18:00:00.000Z"
  }
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | La llave falta o no tiene `telephony:*` ni `messages:*`; `required_any` dice cuáles sirven. |
| `404` | [`call_not_found`](/errors#call_not_found) | No hay una llamada con ese ID en tu organización. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Leer la señalización de WhatsApp {#get-call-signaling}

<p class="endpoint"><span class="method get">GET</span><code>/v1/calls/{callId}/signaling</code><span class="scope">Permiso: <code>telephony:read</code></span></p>

En una llamada saliente de WhatsApp, devuelve la respuesta SDP de Meta cuando llega.

### Parámetros de ruta

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `callId` | string · **obligatorio** | `call.id`. |

### Ejemplo

```bash
curl "https://api.easyhook.dev/v1/calls/6c1e9a3f-2b7d-4e5a-8f10-3d2c1b0a9e87/signaling" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/calls/6c1e9a3f-2b7d-4e5a-8f10-3d2c1b0a9e87/signaling", {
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
    "https://api.easyhook.dev/v1/calls/6c1e9a3f-2b7d-4e5a-8f10-3d2c1b0a9e87/signaling",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "call": {
    "id": "6c1e9a3f-2b7d-4e5a-8f10-3d2c1b0a9e87",
    "number_id": null,
    "whatsapp_phone_id": "7a1c9e40-2b6d-4f8a-9c3e-5d1b0a7f6e21",
    "provider": "whatsapp",
    "direction": "outbound",
    "from": "15550100002",
    "to": "15550100003",
    "status": "initiated",
    "assigned_user_id": null,
    "accepted_endpoint_id": "4b2d8f6e-9a1c-4e3b-a7d5-0c9e8f7a6b54",
    "duration_seconds": null,
    "failure_code": null,
    "started_at": "2027-01-09T18:00:00.000Z",
    "answered_at": null,
    "ended_at": null,
    "created_at": "2027-01-09T18:00:00.000Z",
    "updated_at": "2027-01-09T18:00:00.000Z"
  },
  "session": {
    "ready": true,
    "sdp_type": "answer",
    "sdp": "v=0\r\n…",
    "expires_at": "2027-01-09T18:01:00.000Z"
  }
}
```

Mientras no llega, `session` es `{ "ready": false }`.

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | La llave falta o no tiene `telephony:*` ni `messages:*`; `required_any` dice cuáles sirven. |
| `404` | [`call_not_found`](/errors#call_not_found) | No hay una llamada con ese ID en tu organización. |
| `409` | [`call_signaling_not_available`](/errors#call_signaling_not_available) | Solo las llamadas salientes de WhatsApp tienen señalización. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Tomar una llamada {#claim-call}

<p class="endpoint"><span class="method post">POST</span><code>/v1/calls/{callId}/actions/claim</code><span class="scope">Permiso: <code>telephony:write</code></span></p>

Reserva una llamada entrante para un punto de atención. Solo uno gana. En WhatsApp devuelve la oferta SDP de Meta.

### Parámetros de ruta

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `callId` | string · **obligatorio** | `call.id`. |

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `endpoint_id` | string · **obligatorio** | ID del punto de atención que [registraste](#register-call-endpoint). |

### Ejemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/calls/6c1e9a3f-2b7d-4e5a-8f10-3d2c1b0a9e87/actions/claim" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "endpoint_id": "4b2d8f6e-9a1c-4e3b-a7d5-0c9e8f7a6b54"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/calls/6c1e9a3f-2b7d-4e5a-8f10-3d2c1b0a9e87/actions/claim", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "endpoint_id": "4b2d8f6e-9a1c-4e3b-a7d5-0c9e8f7a6b54"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/calls/6c1e9a3f-2b7d-4e5a-8f10-3d2c1b0a9e87/actions/claim",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "endpoint_id": "4b2d8f6e-9a1c-4e3b-a7d5-0c9e8f7a6b54"
    },
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "ok": true,
  "call_id": "6c1e9a3f-2b7d-4e5a-8f10-3d2c1b0a9e87",
  "endpoint_id": "4b2d8f6e-9a1c-4e3b-a7d5-0c9e8f7a6b54",
  "idempotent": false,
  "session": {
    "sdp_type": "offer",
    "sdp": "v=0\r\n…"
  }
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | La llave falta o no tiene `telephony:*` ni `messages:*`; `required_any` dice cuáles sirven. |
| `404` | [`call_or_endpoint_not_found`](/errors#call_or_endpoint_not_found) | La llamada o el punto de atención no existen en tu organización. |
| `409` | [`call_already_claimed`](/errors#call_already_claimed) | Otro punto de atención ya tomó la llamada. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Preaceptar una llamada de WhatsApp {#pre-accept-call}

<p class="endpoint"><span class="method post">POST</span><code>/v1/calls/{callId}/actions/pre-accept</code><span class="scope">Permiso: <code>telephony:write</code></span></p>

Manda tu respuesta SDP antes de aceptar, para que el audio no se corte al inicio. Después llama a [Aceptar](#accept-call) con el mismo SDP.

### Parámetros de ruta

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `callId` | string · **obligatorio** | `call.id`. |

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `endpoint_id` | string · **obligatorio** | ID del punto de atención que [registraste](#register-call-endpoint). |
| `sdp` | string · **obligatorio** | Respuesta SDP de tu cliente WebRTC. |

### Ejemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/calls/6c1e9a3f-2b7d-4e5a-8f10-3d2c1b0a9e87/actions/pre-accept" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "endpoint_id": "4b2d8f6e-9a1c-4e3b-a7d5-0c9e8f7a6b54",
    "sdp": "v=0\r\n…"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/calls/6c1e9a3f-2b7d-4e5a-8f10-3d2c1b0a9e87/actions/pre-accept", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "endpoint_id": "4b2d8f6e-9a1c-4e3b-a7d5-0c9e8f7a6b54",
    "sdp": "v=0\r\n…"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/calls/6c1e9a3f-2b7d-4e5a-8f10-3d2c1b0a9e87/actions/pre-accept",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "endpoint_id": "4b2d8f6e-9a1c-4e3b-a7d5-0c9e8f7a6b54",
        "sdp": "v=0\r\n…"
    },
)
print(response.status_code, response.json())
```

### Respuesta `202`

```json
{
  "call_id": "6c1e9a3f-2b7d-4e5a-8f10-3d2c1b0a9e87",
  "status": "pre_accepted"
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | La llave falta o no tiene `telephony:*` ni `messages:*`; `required_any` dice cuáles sirven. |
| `404` | [`call_or_endpoint_not_found`](/errors#call_or_endpoint_not_found) | La llamada o el punto de atención no existen en tu organización. |
| `409` | [`call_not_claimed_by_endpoint`](/errors#call_not_claimed_by_endpoint) | Primero [toma la llamada](/reference/telephony#claim-call) con ese `endpoint_id`. |
| `400` | [`sdp_answer_required`](/errors#sdp_answer_required) | Falta `sdp`. |
| `409` | [`action_managed_by_provider_webrtc_sdk`](/errors#action_managed_by_provider_webrtc_sdk) | En llamadas telefónicas, aceptar se hace en el SDK WebRTC, no por API. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Aceptar una llamada de WhatsApp {#accept-call}

<p class="endpoint"><span class="method post">POST</span><code>/v1/calls/{callId}/actions/accept</code><span class="scope">Permiso: <code>telephony:write</code></span></p>

Acepta una llamada que tomaste, con el mismo SDP de la preaceptación.

### Parámetros de ruta

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `callId` | string · **obligatorio** | `call.id`. |

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `endpoint_id` | string · **obligatorio** | ID del punto de atención que [registraste](#register-call-endpoint). |
| `sdp` | string · **obligatorio** | Respuesta SDP de tu cliente WebRTC. |

### Ejemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/calls/6c1e9a3f-2b7d-4e5a-8f10-3d2c1b0a9e87/actions/accept" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "endpoint_id": "4b2d8f6e-9a1c-4e3b-a7d5-0c9e8f7a6b54",
    "sdp": "v=0\r\n…"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/calls/6c1e9a3f-2b7d-4e5a-8f10-3d2c1b0a9e87/actions/accept", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "endpoint_id": "4b2d8f6e-9a1c-4e3b-a7d5-0c9e8f7a6b54",
    "sdp": "v=0\r\n…"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/calls/6c1e9a3f-2b7d-4e5a-8f10-3d2c1b0a9e87/actions/accept",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "endpoint_id": "4b2d8f6e-9a1c-4e3b-a7d5-0c9e8f7a6b54",
        "sdp": "v=0\r\n…"
    },
)
print(response.status_code, response.json())
```

### Respuesta `202`

```json
{
  "call_id": "6c1e9a3f-2b7d-4e5a-8f10-3d2c1b0a9e87",
  "status": "answered"
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | La llave falta o no tiene `telephony:*` ni `messages:*`; `required_any` dice cuáles sirven. |
| `404` | [`call_or_endpoint_not_found`](/errors#call_or_endpoint_not_found) | La llamada o el punto de atención no existen en tu organización. |
| `409` | [`call_not_claimed_by_endpoint`](/errors#call_not_claimed_by_endpoint) | Primero [toma la llamada](/reference/telephony#claim-call) con ese `endpoint_id`. |
| `400` | [`sdp_answer_required`](/errors#sdp_answer_required) | Falta `sdp`. |
| `409` | [`whatsapp_call_sdp_answer_mismatch`](/errors#whatsapp_call_sdp_answer_mismatch) | `accept` debe usar el mismo SDP que `pre-accept`. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Rechazar una llamada {#decline-call}

<p class="endpoint"><span class="method post">POST</span><code>/v1/calls/{callId}/actions/decline</code><span class="scope">Permiso: <code>telephony:write</code></span></p>

Este punto de atención no contesta; la llamada pasa al siguiente disponible.

### Parámetros de ruta

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `callId` | string · **obligatorio** | `call.id`. |

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `endpoint_id` | string · **obligatorio** | ID del punto de atención que [registraste](#register-call-endpoint). |

### Ejemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/calls/6c1e9a3f-2b7d-4e5a-8f10-3d2c1b0a9e87/actions/decline" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "endpoint_id": "4b2d8f6e-9a1c-4e3b-a7d5-0c9e8f7a6b54"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/calls/6c1e9a3f-2b7d-4e5a-8f10-3d2c1b0a9e87/actions/decline", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "endpoint_id": "4b2d8f6e-9a1c-4e3b-a7d5-0c9e8f7a6b54"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/calls/6c1e9a3f-2b7d-4e5a-8f10-3d2c1b0a9e87/actions/decline",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "endpoint_id": "4b2d8f6e-9a1c-4e3b-a7d5-0c9e8f7a6b54"
    },
)
print(response.status_code, response.json())
```

### Respuesta `202`

```json
{
  "ok": true,
  "call_id": "6c1e9a3f-2b7d-4e5a-8f10-3d2c1b0a9e87",
  "rerouted": true,
  "next_endpoint_id": "9f8e7d6c-5b4a-4392-8170-6f5e4d3c2b1a"
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | La llave falta o no tiene `telephony:*` ni `messages:*`; `required_any` dice cuáles sirven. |
| `404` | [`call_or_endpoint_not_found`](/errors#call_or_endpoint_not_found) | La llamada o el punto de atención no existen en tu organización. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Colgar una llamada {#hangup-call}

<p class="endpoint"><span class="method post">POST</span><code>/v1/calls/{callId}/actions/hangup</code><span class="scope">Permiso: <code>telephony:write</code></span></p>

Termina la llamada con el proveedor que corresponda.

### Parámetros de ruta

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `callId` | string · **obligatorio** | `call.id`. |

### Ejemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/calls/6c1e9a3f-2b7d-4e5a-8f10-3d2c1b0a9e87/actions/hangup" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{}'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/calls/6c1e9a3f-2b7d-4e5a-8f10-3d2c1b0a9e87/actions/hangup", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({}),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/calls/6c1e9a3f-2b7d-4e5a-8f10-3d2c1b0a9e87/actions/hangup",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={},
)
print(response.status_code, response.json())
```

### Respuesta `202`

```json
{
  "call_id": "6c1e9a3f-2b7d-4e5a-8f10-3d2c1b0a9e87",
  "status": "hangup_requested"
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | La llave falta o no tiene `telephony:*` ni `messages:*`; `required_any` dice cuáles sirven. |
| `404` | [`call_not_found`](/errors#call_not_found) | No hay una llamada con ese ID en tu organización. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

# Telephony

Your own numbers for SMS, MMS and calls, plus WhatsApp calling. Responses do not change with the provider. To send SMS use [Send a text](/reference/messages#send-text) with your number in `from`. Pricing, number purchases and AI calls are in [Telephony](/telecom).

Older keys with `messages:read` or `messages:write` still work. Without the permission, these routes answer `401 invalid_api_key_or_scope`.

## Get capabilities {#telecom-capabilities}

<p class="endpoint"><span class="method get">GET</span><code>/v1/telecom/capabilities</code><span class="scope">Permission: <code>telephony:read</code></span></p>

Tells which telephony providers and WhatsApp calling are available, with their capabilities.

### Example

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

### Response `200`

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

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | The key is missing or has neither `telephony:*` nor `messages:*`; `required_any` lists what works. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## List your numbers {#list-numbers}

<p class="endpoint"><span class="method get">GET</span><code>/v1/telecom/numbers</code><span class="scope">Permission: <code>telephony:read</code></span></p>

Returns your organization's telephony numbers with their capabilities.

### Example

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

### Response `200`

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

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | The key is missing or has neither `telephony:*` nor `messages:*`; `required_any` lists what works. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Search available numbers {#search-numbers}

<p class="endpoint"><span class="method get">GET</span><code>/v1/telecom/numbers/available</code><span class="scope">Permission: <code>telephony:read</code></span></p>

Searches numbers to buy, priced in your wallet currency. Searching buys nothing; price and availability can change before ordering.

### Query parameters

| Field | Type | Description |
| --- | --- | --- |
| `country_code` | string · **required** | `US`, `CA` or `MX`. |
| `area_code` | string · optional | Area code, for example `312`. |
| `contains` | string · optional | Digits it must contain. |
| `number_type` | string · optional | `local` (default), `toll_free` or `mobile`. |
| `capabilities` | string · optional | Repeat the parameter: `sms.outbound`, `voice.outbound`… |
| `limit` | integer · optional | Maximum results. |

### Example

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

### Response `200`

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

Trimmed: each number also has `initial_period` and `usage_estimates`.

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | The key is missing or has neither `telephony:*` nor `messages:*`; `required_any` lists what works. |
| `400` | [`invalid_country_code`](/errors#invalid_country_code) | `country_code` must be `US`, `CA` or `MX` (`allowed_values`). |
| `503` | [`telecom_provider_not_configured`](/errors#telecom_provider_not_configured) | Telephony is not available right now. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Buy a number {#order-number}

<p class="endpoint"><span class="method post">POST</span><code>/v1/telecom/numbers/orders</code><span class="scope">Permission: <code>telephony:write</code></span></p>

Buys a number charged to your wallet: activation, the rest of the month and monthly rent. Send the amounts the search gave you; if they changed, the order is rejected and nothing is charged.

- `Idempotency-Key` is required.

### Body

| Field | Type | Description |
| --- | --- | --- |
| `phone_number` | string · **required** | Number from the search, in E.164. |
| `country_code` | string · **required** | Number country. |
| `expected_currency` | string · **required** | Currency from the search. |
| `expected_due_today_amount_millicents` | integer · **required** | `due_today.amount_millicents` from the search. |
| `expected_activation_amount_millicents` | integer · **required** | `activation_price.amount_millicents`. |
| `expected_initial_period_amount_millicents` | integer · **required** | `initial_period_price.amount_millicents`. |
| `expected_monthly_amount_millicents` | integer · **required** | `monthly_price.amount_millicents`. |
| `messaging_profile_id` | string · optional | Messaging profile for SMS. Defaults to the organization's. |

### Example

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

### Response `202`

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

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | The key is missing or has neither `telephony:*` nor `messages:*`; `required_any` lists what works. |
| `400` | [`idempotency_key_required`](/errors#idempotency_key_required) | This route requires the `Idempotency-Key` header. |
| `400` | [`invalid_number_order_fields`](/errors#invalid_number_order_fields) | Order fields are missing or malformed. |
| `409` | [`telecom_price_changed`](/errors#telecom_price_changed) | The price changed since the search. The response has current prices; nothing was charged. |
| `409` | [`telecom_number_no_longer_available`](/errors#telecom_number_no_longer_available) | Someone else bought the number. Search again. |
| `409` | [`telecom_regulatory_requirements_required`](/errors#telecom_regulatory_requirements_required) | The country requires regulatory documents before buying. Complete them in the portal. |
| `409` | [`telecom_messaging_profile_required`](/errors#telecom_messaging_profile_required) | An SMS number needs an active messaging profile for that country. |
| `402` | [`insufficient_balance`](/errors#insufficient_balance) | The balance does not cover the operation. Top up in the portal and retry. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Get call routing {#get-call-routing}

<p class="endpoint"><span class="method get">GET</span><code>/v1/call-routing</code><span class="scope">Permission: <code>telephony:read</code></span></p>

Returns how a number's inbound calls are distributed across your team.

### Query parameters

| Field | Type | Description |
| --- | --- | --- |
| `phone_id` | string · **required** | Telephony number ID, or WhatsApp number ID with `channel=whatsapp`. |
| `channel` | string · optional | `whatsapp` for a WhatsApp number. |

### Example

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

### Response `200`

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

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | The key is missing or has neither `telephony:*` nor `messages:*`; `required_any` lists what works. |
| `404` | [`call_routing_number_not_found`](/errors#call_routing_number_not_found) | That Telephony number does not belong to your organization. |
| `404` | [`whatsapp_phone_not_found`](/errors#whatsapp_phone_not_found) | That WhatsApp number does not belong to your organization. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Update call routing {#update-call-routing}

<p class="endpoint"><span class="method patch">PATCH</span><code>/v1/call-routing</code><span class="scope">Permission: <code>telephony:write</code></span></p>

Sets who rings first, for how long and how many attempts. WhatsApp only allows portal and app destinations.

### Query parameters

| Field | Type | Description |
| --- | --- | --- |
| `phone_id` | string · **required** | Number ID. |
| `channel` | string · optional | `whatsapp` for a WhatsApp number. |

### Body

| Field | Type | Description |
| --- | --- | --- |
| `strategy` | string · optional | `assigned_then_round_robin`, `round_robin` or `api_only`. |
| `ring_timeout_seconds` | integer · optional | 8 to 30. |
| `max_attempts` | integer · optional | 1 to 20. |
| `owner_admin_fallback` | boolean · optional | If nobody answers, ring owners and admins. |
| `destinations` | array · optional | Ordered destinations `{ "kind", "label", "phone_number", "priority" }`. An external phone uses `kind: "external_phone"`. |
| `external_phone_strategy` | string · optional | `round_robin` or `random`. |

### Example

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

### Response `200`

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

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | The key is missing or has neither `telephony:*` nor `messages:*`; `required_any` lists what works. |
| `400` | [`invalid_call_routing_strategy`](/errors#invalid_call_routing_strategy) | `strategy` must be `assigned_then_round_robin`, `round_robin` or `api_only`. |
| `400` | [`invalid_external_phone_strategy`](/errors#invalid_external_phone_strategy) | `external_phone_strategy` must be `round_robin` or `random`. |
| `400` | [`invalid_inbound_call_destinations`](/errors#invalid_inbound_call_destinations) | `destinations` is missing, has more than 22 entries, or one is invalid. |
| `400` | [`whatsapp_call_routing_external_phone_unsupported`](/errors#whatsapp_call_routing_external_phone_unsupported) | WhatsApp calls cannot be forwarded to an external phone. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Get WhatsApp calling settings {#get-whatsapp-calling-settings}

<p class="endpoint"><span class="method get">GET</span><code>/v1/whatsapp/calling/settings</code><span class="scope">Permission: <code>telephony:read</code></span></p>

Returns the number's calling settings in Meta: whether calls are on, the call icon visibility and whether callback requests are accepted.

### Query parameters

| Field | Type | Description |
| --- | --- | --- |
| `from` | string · optional | WhatsApp number in your organization. Use `from` or `phone_id`. |
| `phone_id` | string · optional | Easyhook ID of the number. |

### Example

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

### Response `200`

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

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | The key is missing or has neither `telephony:*` nor `messages:*`; `required_any` lists what works. |
| `404` | [`whatsapp_phone_not_found`](/errors#whatsapp_phone_not_found) | That WhatsApp number does not belong to your organization. |
| `502` | [`whatsapp_calling_settings_failed`](/errors#whatsapp_calling_settings_failed) | Meta rejected the change; `meta` has the details. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Turn WhatsApp calling on or off {#update-whatsapp-calling-settings}

<p class="endpoint"><span class="method patch">PATCH</span><code>/v1/whatsapp/calling/settings</code><span class="scope">Permission: <code>telephony:write</code></span></p>

Changes the number's calling settings in Meta. Fields you omit take the default, not the current value.

### Body

| Field | Type | Description |
| --- | --- | --- |
| `from` | string · optional | WhatsApp number in your organization. Use `from` or `phone_id`. |
| `phone_id` | string · optional | Easyhook ID of the number. |
| `status` | string · optional | `ENABLED` (default) or `DISABLED`. |
| `call_icon_visibility` | string · optional | `DEFAULT` (default) or `DISABLE_ALL` to hide the icon. |
| `callback_permission_status` | string · optional | `ENABLED` (default) or `DISABLED`. |

### Example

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

### Response `200`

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

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | The key is missing or has neither `telephony:*` nor `messages:*`; `required_any` lists what works. |
| `400` | [`invalid_whatsapp_calling_settings`](/errors#invalid_whatsapp_calling_settings) | A `status`, `call_icon_visibility` or `callback_permission_status` value is invalid. |
| `404` | [`whatsapp_phone_not_found`](/errors#whatsapp_phone_not_found) | That WhatsApp number does not belong to your organization. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Get calling permission {#get-whatsapp-calling-permission}

<p class="endpoint"><span class="method get">GET</span><code>/v1/whatsapp/calling/permissions</code><span class="scope">Permission: <code>telephony:read</code></span></p>

Returns whether you can call a contact on WhatsApp and which actions Meta allows now. Call only if `start_call` is allowed.

### Query parameters

| Field | Type | Description |
| --- | --- | --- |
| `from` | string · optional | WhatsApp number in your organization. Use `from` or `phone_id`. |
| `phone_id` | string · optional | Easyhook ID of the number. |
| `to` | string · **required** | Contact phone. |

### Example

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

### Response `200`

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

`permission` is Meta's response unchanged.

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | The key is missing or has neither `telephony:*` nor `messages:*`; `required_any` lists what works. |
| `400` | [`invalid_call_permission_query`](/errors#invalid_call_permission_query) | `to` is missing. |
| `404` | [`whatsapp_phone_not_found`](/errors#whatsapp_phone_not_found) | That WhatsApp number does not belong to your organization. |
| `422` | [`whatsapp_call_permission_lookup_failed`](/errors#whatsapp_call_permission_lookup_failed) | Meta did not return the permission; `meta` has the details. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Request calling permission {#request-whatsapp-calling-permission}

<p class="endpoint"><span class="method post">POST</span><code>/v1/whatsapp/calling/permissions</code><span class="scope">Permission: <code>telephony:write</code></span></p>

Sends Meta's request for the contact to accept calls from your business. The answer arrives by webhook.

### Body

| Field | Type | Description |
| --- | --- | --- |
| `from` | string · optional | WhatsApp number in your organization. Use `from` or `phone_id`. |
| `phone_id` | string · optional | Easyhook ID of the number. |
| `to` | string · **required** | Contact phone. |
| `body` | string · **required** | Text sent with the request, up to 1,024 characters. |

### Example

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

### Response `202`

```json
{
  "id": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY",
  "status": "accepted",
  "provider": "whatsapp",
  "type": "call_permission_request"
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | The key is missing or has neither `telephony:*` nor `messages:*`; `required_any` lists what works. |
| `400` | [`invalid_call_permission_request`](/errors#invalid_call_permission_request) | `to` or `body` is missing, or `body` exceeds 1,024 characters. |
| `404` | [`whatsapp_phone_not_found`](/errors#whatsapp_phone_not_found) | That WhatsApp number does not belong to your organization. |
| `422` | [`whatsapp_call_permission_request_failed`](/errors#whatsapp_call_permission_request_failed) | Meta rejected the request (for example, a sending limit); `meta` has the details. Not charged. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Register an answering endpoint {#register-call-endpoint}

<p class="endpoint"><span class="method post">POST</span><code>/v1/call-endpoints</code><span class="scope">Permission: <code>telephony:write</code></span></p>

Registers or refreshes a browser, app, server or SIP address that answers calls. Web, Android and iOS get a WebRTC token.

### Body

| Field | Type | Description |
| --- | --- | --- |
| `endpoint_key` | string · **required** | Your stable device or worker ID. |
| `kind` | string · **required** | `web`, `android`, `ios`, `api` or `sip`. |
| `user_id` | string · optional | Organization member. Use this or `external_agent_id`. |
| `external_agent_id` | string · optional | Your external agent ID. |
| `status` | string · optional | `available` or `unavailable`. |
| `provider_address` | string · optional | With `sip`: address like `sip:agente@example.com`. |

### Example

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

### Response `200`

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

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | The key is missing or has neither `telephony:*` nor `messages:*`; `required_any` lists what works. |
| `400` | [`invalid_call_endpoint`](/errors#invalid_call_endpoint) | Send exactly one of `user_id` or `external_agent_id`. |
| `400` | [`invalid_provider_address`](/errors#invalid_provider_address) | `provider_address` must be `sip:user@host`. |
| `400` | [`provider_address_required`](/errors#provider_address_required) | A `sip` endpoint needs `provider_address`. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Refresh the WebRTC token {#issue-call-endpoint-token}

<p class="endpoint"><span class="method post">POST</span><code>/v1/call-endpoints/{endpointId}/token</code><span class="scope">Permission: <code>telephony:write</code></span></p>

Issues a new WebRTC token for an existing endpoint. It lasts 24 hours.

### Path parameters

| Field | Type | Description |
| --- | --- | --- |
| `endpointId` | string · **required** | `endpoint.id`. |

### Example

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

### Response `200`

```json
{
  "token": "eyJhbGciOi…",
  "expires_in_seconds": 86400
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | The key is missing or has neither `telephony:*` nor `messages:*`; `required_any` lists what works. |
| `404` | [`call_endpoint_not_found`](/errors#call_endpoint_not_found) | No answering endpoint with that ID exists in your organization. |
| `409` | [`call_endpoint_has_no_webrtc_credential`](/errors#call_endpoint_has_no_webrtc_credential) | That endpoint does not use WebRTC (for example, `sip`). |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Start a call {#start-call}

<p class="endpoint"><span class="method post">POST</span><code>/v1/calls</code><span class="scope">Permission: <code>telephony:write</code></span></p>

Calls by phone (`channel: "phone"`) or WhatsApp (`channel: "whatsapp"`). The maximum cost of `max_duration_seconds` is held and the talk time is charged. With `handler: "ai"` your voice agent talks; it needs a recorded voice opt-in.

- Send `Idempotency-Key`.

### Body

| Field | Type | Description |
| --- | --- | --- |
| `from` | string · **required** | Your number in E.164, or your WhatsApp number. |
| `to` | string · **required** | Destination. |
| `max_duration_seconds` | integer · **required** | 30 to 14,400. |
| `channel` | string · optional | `phone` or `whatsapp`, when `from` exists on both. |
| `endpoint_id` | string · optional | Answering endpoint placing the call (phone). |
| `handler` | string · optional | `human` (default) or `ai`. |
| `context` | object · optional | With `ai`: simple values the agent receives. |
| `session` | object · optional | WhatsApp: `{ "sdp_type": "offer", "sdp" }` from your WebRTC client. |

### Example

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

### Response `202`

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

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | The key is missing or has neither `telephony:*` nor `messages:*`; `required_any` lists what works. |
| `400` | [`invalid_or_missing_call_fields`](/errors#invalid_or_missing_call_fields) | `from`, `to` or `max_duration_seconds` are missing or invalid. |
| `404` | [`call_endpoint_not_found`](/errors#call_endpoint_not_found) | No answering endpoint with that ID exists in your organization. |
| `402` | [`insufficient_balance`](/errors#insufficient_balance) | The balance does not cover the operation. Top up in the portal and retry. |
| `409` | [`voice_ai_consent_required`](/errors#voice_ai_consent_required) | There is no voice opt-in for that number and destination. Record it with `POST /v1/consent` and `channel: "voice"`. |
| `409` | [`voice_ai_contact_opted_out`](/errors#voice_ai_contact_opted_out) | The contact opted out of AI calls. |
| `429` | [`voice_ai_outreach_too_soon`](/errors#voice_ai_outreach_too_soon) | There was already an AI call to that contact in the last hour. |
| `429` | [`voice_ai_outreach_daily_limit`](/errors#voice_ai_outreach_daily_limit) | There were already three AI calls to that contact in 24 hours. |
| `409` | [`voice_ai_outbound_agent_not_configured`](/errors#voice_ai_outbound_agent_not_configured) | The number has no outbound voice agent. Set one up in the portal. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Get a call {#get-call}

<p class="endpoint"><span class="method get">GET</span><code>/v1/calls/{callId}</code><span class="scope">Permission: <code>telephony:read</code></span></p>

Returns status, duration, who answered and the failure reason.

### Path parameters

| Field | Type | Description |
| --- | --- | --- |
| `callId` | string · **required** | `call.id`. |

### Example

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

### Response `200`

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

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | The key is missing or has neither `telephony:*` nor `messages:*`; `required_any` lists what works. |
| `404` | [`call_not_found`](/errors#call_not_found) | No call with that ID exists in your organization. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Read WhatsApp signaling {#get-call-signaling}

<p class="endpoint"><span class="method get">GET</span><code>/v1/calls/{callId}/signaling</code><span class="scope">Permission: <code>telephony:read</code></span></p>

On an outbound WhatsApp call, returns Meta's SDP answer once it arrives.

### Path parameters

| Field | Type | Description |
| --- | --- | --- |
| `callId` | string · **required** | `call.id`. |

### Example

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

### Response `200`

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

Until it arrives, `session` is `{ "ready": false }`.

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | The key is missing or has neither `telephony:*` nor `messages:*`; `required_any` lists what works. |
| `404` | [`call_not_found`](/errors#call_not_found) | No call with that ID exists in your organization. |
| `409` | [`call_signaling_not_available`](/errors#call_signaling_not_available) | Only outbound WhatsApp calls have signaling. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Claim a call {#claim-call}

<p class="endpoint"><span class="method post">POST</span><code>/v1/calls/{callId}/actions/claim</code><span class="scope">Permission: <code>telephony:write</code></span></p>

Reserves an inbound call for one endpoint. Only one wins. On WhatsApp it returns Meta's SDP offer.

### Path parameters

| Field | Type | Description |
| --- | --- | --- |
| `callId` | string · **required** | `call.id`. |

### Body

| Field | Type | Description |
| --- | --- | --- |
| `endpoint_id` | string · **required** | ID of the answering endpoint you [registered](#register-call-endpoint). |

### Example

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

### Response `200`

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

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | The key is missing or has neither `telephony:*` nor `messages:*`; `required_any` lists what works. |
| `404` | [`call_or_endpoint_not_found`](/errors#call_or_endpoint_not_found) | The call or the endpoint does not exist in your organization. |
| `409` | [`call_already_claimed`](/errors#call_already_claimed) | Another endpoint already claimed the call. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Pre-accept a WhatsApp call {#pre-accept-call}

<p class="endpoint"><span class="method post">POST</span><code>/v1/calls/{callId}/actions/pre-accept</code><span class="scope">Permission: <code>telephony:write</code></span></p>

Sends your SDP answer before accepting so audio is not clipped at the start. Then call [Accept](#accept-call) with the same SDP.

### Path parameters

| Field | Type | Description |
| --- | --- | --- |
| `callId` | string · **required** | `call.id`. |

### Body

| Field | Type | Description |
| --- | --- | --- |
| `endpoint_id` | string · **required** | ID of the answering endpoint you [registered](#register-call-endpoint). |
| `sdp` | string · **required** | SDP answer from your WebRTC client. |

### Example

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

### Response `202`

```json
{
  "call_id": "6c1e9a3f-2b7d-4e5a-8f10-3d2c1b0a9e87",
  "status": "pre_accepted"
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | The key is missing or has neither `telephony:*` nor `messages:*`; `required_any` lists what works. |
| `404` | [`call_or_endpoint_not_found`](/errors#call_or_endpoint_not_found) | The call or the endpoint does not exist in your organization. |
| `409` | [`call_not_claimed_by_endpoint`](/errors#call_not_claimed_by_endpoint) | First [claim the call](/reference/telephony#claim-call) with that `endpoint_id`. |
| `400` | [`sdp_answer_required`](/errors#sdp_answer_required) | `sdp` is missing. |
| `409` | [`action_managed_by_provider_webrtc_sdk`](/errors#action_managed_by_provider_webrtc_sdk) | For phone calls, accepting happens in the WebRTC SDK, not via API. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Accept a WhatsApp call {#accept-call}

<p class="endpoint"><span class="method post">POST</span><code>/v1/calls/{callId}/actions/accept</code><span class="scope">Permission: <code>telephony:write</code></span></p>

Accepts a call you claimed, with the same SDP used to pre-accept.

### Path parameters

| Field | Type | Description |
| --- | --- | --- |
| `callId` | string · **required** | `call.id`. |

### Body

| Field | Type | Description |
| --- | --- | --- |
| `endpoint_id` | string · **required** | ID of the answering endpoint you [registered](#register-call-endpoint). |
| `sdp` | string · **required** | SDP answer from your WebRTC client. |

### Example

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

### Response `202`

```json
{
  "call_id": "6c1e9a3f-2b7d-4e5a-8f10-3d2c1b0a9e87",
  "status": "answered"
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | The key is missing or has neither `telephony:*` nor `messages:*`; `required_any` lists what works. |
| `404` | [`call_or_endpoint_not_found`](/errors#call_or_endpoint_not_found) | The call or the endpoint does not exist in your organization. |
| `409` | [`call_not_claimed_by_endpoint`](/errors#call_not_claimed_by_endpoint) | First [claim the call](/reference/telephony#claim-call) with that `endpoint_id`. |
| `400` | [`sdp_answer_required`](/errors#sdp_answer_required) | `sdp` is missing. |
| `409` | [`whatsapp_call_sdp_answer_mismatch`](/errors#whatsapp_call_sdp_answer_mismatch) | `accept` must reuse the SDP sent in `pre-accept`. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Decline a call {#decline-call}

<p class="endpoint"><span class="method post">POST</span><code>/v1/calls/{callId}/actions/decline</code><span class="scope">Permission: <code>telephony:write</code></span></p>

This endpoint does not answer; the call moves to the next available one.

### Path parameters

| Field | Type | Description |
| --- | --- | --- |
| `callId` | string · **required** | `call.id`. |

### Body

| Field | Type | Description |
| --- | --- | --- |
| `endpoint_id` | string · **required** | ID of the answering endpoint you [registered](#register-call-endpoint). |

### Example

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

### Response `202`

```json
{
  "ok": true,
  "call_id": "6c1e9a3f-2b7d-4e5a-8f10-3d2c1b0a9e87",
  "rerouted": true,
  "next_endpoint_id": "9f8e7d6c-5b4a-4392-8170-6f5e4d3c2b1a"
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | The key is missing or has neither `telephony:*` nor `messages:*`; `required_any` lists what works. |
| `404` | [`call_or_endpoint_not_found`](/errors#call_or_endpoint_not_found) | The call or the endpoint does not exist in your organization. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Hang up a call {#hangup-call}

<p class="endpoint"><span class="method post">POST</span><code>/v1/calls/{callId}/actions/hangup</code><span class="scope">Permission: <code>telephony:write</code></span></p>

Ends the call through the right provider.

### Path parameters

| Field | Type | Description |
| --- | --- | --- |
| `callId` | string · **required** | `call.id`. |

### Example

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

### Response `202`

```json
{
  "call_id": "6c1e9a3f-2b7d-4e5a-8f10-3d2c1b0a9e87",
  "status": "hangup_requested"
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | The key is missing or has neither `telephony:*` nor `messages:*`; `required_any` lists what works. |
| `404` | [`call_not_found`](/errors#call_not_found) | No call with that ID exists in your organization. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

# Telefonia

Números próprios para SMS, MMS e chamadas, além de chamadas pelo WhatsApp. As respostas não mudam conforme o provedor. Para enviar SMS use [Enviar um texto](/reference/messages#send-text) com seu número em `from`. Preços, compra de números e chamadas com IA estão em [Telefonia](/telecom).

Chaves antigas com `messages:read` ou `messages:write` continuam funcionando. Sem a permissão, estas rotas respondem `401 invalid_api_key_or_scope`.

## Consultar capacidades {#telecom-capabilities}

<p class="endpoint"><span class="method get">GET</span><code>/v1/telecom/capabilities</code><span class="scope">Permissão: <code>telephony:read</code></span></p>

Diz quais provedores de telefonia e chamadas do WhatsApp estão disponíveis e com quais capacidades.

### Exemplo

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

### Resposta `200`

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

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | A chave falta ou não tem `telephony:*` nem `messages:*`; `required_any` diz quais servem. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Listar seus números {#list-numbers}

<p class="endpoint"><span class="method get">GET</span><code>/v1/telecom/numbers</code><span class="scope">Permissão: <code>telephony:read</code></span></p>

Devolve os números de telefonia da sua organização com as capacidades.

### Exemplo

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

### Resposta `200`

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

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | A chave falta ou não tem `telephony:*` nem `messages:*`; `required_any` diz quais servem. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Buscar números disponíveis {#search-numbers}

<p class="endpoint"><span class="method get">GET</span><code>/v1/telecom/numbers/available</code><span class="scope">Permissão: <code>telephony:read</code></span></p>

Busca números para comprar, com preço na moeda do seu saldo. Buscar não compra nada; preço e disponibilidade podem mudar antes do pedido.

### Parâmetros de consulta

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `country_code` | string · **obrigatório** | `US`, `CA` ou `MX`. |
| `area_code` | string · opcional | Código de área, por exemplo `312`. |
| `contains` | string · opcional | Dígitos que deve conter. |
| `number_type` | string · opcional | `local` (padrão), `toll_free` ou `mobile`. |
| `capabilities` | string · opcional | Repita o parâmetro: `sms.outbound`, `voice.outbound`… |
| `limit` | integer · opcional | Máximo de resultados. |

### Exemplo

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

### Resposta `200`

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

Resumido: cada número também traz `initial_period` e `usage_estimates`.

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | A chave falta ou não tem `telephony:*` nem `messages:*`; `required_any` diz quais servem. |
| `400` | [`invalid_country_code`](/errors#invalid_country_code) | `country_code` deve ser `US`, `CA` ou `MX` (`allowed_values`). |
| `503` | [`telecom_provider_not_configured`](/errors#telecom_provider_not_configured) | A telefonia não está disponível no momento. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Comprar um número {#order-number}

<p class="endpoint"><span class="method post">POST</span><code>/v1/telecom/numbers/orders</code><span class="scope">Permissão: <code>telephony:write</code></span></p>

Compra um número com cobrança no saldo: ativação, o resto do mês e aluguel mensal. Envie os valores que a busca devolveu; se mudaram, o pedido é recusado e nada é cobrado.

- `Idempotency-Key` é obrigatório.

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `phone_number` | string · **obrigatório** | Número da busca, em E.164. |
| `country_code` | string · **obrigatório** | País do número. |
| `expected_currency` | string · **obrigatório** | Moeda da busca. |
| `expected_due_today_amount_millicents` | integer · **obrigatório** | `due_today.amount_millicents` da busca. |
| `expected_activation_amount_millicents` | integer · **obrigatório** | `activation_price.amount_millicents`. |
| `expected_initial_period_amount_millicents` | integer · **obrigatório** | `initial_period_price.amount_millicents`. |
| `expected_monthly_amount_millicents` | integer · **obrigatório** | `monthly_price.amount_millicents`. |
| `messaging_profile_id` | string · opcional | Perfil de mensagens para SMS. Se faltar, o da organização. |

### Exemplo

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

### Resposta `202`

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

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | A chave falta ou não tem `telephony:*` nem `messages:*`; `required_any` diz quais servem. |
| `400` | [`idempotency_key_required`](/errors#idempotency_key_required) | Esta rota exige o cabeçalho `Idempotency-Key`. |
| `400` | [`invalid_number_order_fields`](/errors#invalid_number_order_fields) | Faltam campos do pedido ou estão mal formatados. |
| `409` | [`telecom_price_changed`](/errors#telecom_price_changed) | O preço mudou desde a busca. A resposta traz os preços atuais; nada foi cobrado. |
| `409` | [`telecom_number_no_longer_available`](/errors#telecom_number_no_longer_available) | Outra pessoa comprou o número. Busque outro. |
| `409` | [`telecom_regulatory_requirements_required`](/errors#telecom_regulatory_requirements_required) | O país exige documentos regulatórios antes da compra. Complete no portal. |
| `409` | [`telecom_messaging_profile_required`](/errors#telecom_messaging_profile_required) | Um número com SMS precisa de um perfil de mensagens ativo para esse país. |
| `402` | [`insufficient_balance`](/errors#insufficient_balance) | O saldo não cobre a operação. Recarregue no portal e tente de novo. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Consultar a distribuição de chamadas {#get-call-routing}

<p class="endpoint"><span class="method get">GET</span><code>/v1/call-routing</code><span class="scope">Permissão: <code>telephony:read</code></span></p>

Devolve como as chamadas recebidas de um número são distribuídas na sua equipe.

### Parâmetros de consulta

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `phone_id` | string · **obrigatório** | ID do número de telefonia, ou do número de WhatsApp com `channel=whatsapp`. |
| `channel` | string · opcional | `whatsapp` para um número de WhatsApp. |

### Exemplo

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

### Resposta `200`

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

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | A chave falta ou não tem `telephony:*` nem `messages:*`; `required_any` diz quais servem. |
| `404` | [`call_routing_number_not_found`](/errors#call_routing_number_not_found) | Esse número de Telefonia não é da sua organização. |
| `404` | [`whatsapp_phone_not_found`](/errors#whatsapp_phone_not_found) | Esse número de WhatsApp não é da sua organização. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Alterar a distribuição de chamadas {#update-call-routing}

<p class="endpoint"><span class="method patch">PATCH</span><code>/v1/call-routing</code><span class="scope">Permissão: <code>telephony:write</code></span></p>

Define quem toca primeiro, por quanto tempo e quantas tentativas. No WhatsApp só há destinos do portal e do app.

### Parâmetros de consulta

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `phone_id` | string · **obrigatório** | ID do número. |
| `channel` | string · opcional | `whatsapp` para um número de WhatsApp. |

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `strategy` | string · opcional | `assigned_then_round_robin`, `round_robin` ou `api_only`. |
| `ring_timeout_seconds` | integer · opcional | De 8 a 30. |
| `max_attempts` | integer · opcional | De 1 a 20. |
| `owner_admin_fallback` | boolean · opcional | Se ninguém atender, toca para donos e administradores. |
| `destinations` | array · opcional | Destinos ordenados `{ "kind", "label", "phone_number", "priority" }`. Um telefone externo usa `kind: "external_phone"`. |
| `external_phone_strategy` | string · opcional | `round_robin` ou `random`. |

### Exemplo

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

### Resposta `200`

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

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | A chave falta ou não tem `telephony:*` nem `messages:*`; `required_any` diz quais servem. |
| `400` | [`invalid_call_routing_strategy`](/errors#invalid_call_routing_strategy) | `strategy` deve ser `assigned_then_round_robin`, `round_robin` ou `api_only`. |
| `400` | [`invalid_external_phone_strategy`](/errors#invalid_external_phone_strategy) | `external_phone_strategy` deve ser `round_robin` ou `random`. |
| `400` | [`invalid_inbound_call_destinations`](/errors#invalid_inbound_call_destinations) | `destinations` falta, tem mais de 22 ou algum destino é inválido. |
| `400` | [`whatsapp_call_routing_external_phone_unsupported`](/errors#whatsapp_call_routing_external_phone_unsupported) | Chamadas do WhatsApp não podem ser desviadas para um telefone externo. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Consultar as chamadas do WhatsApp {#get-whatsapp-calling-settings}

<p class="endpoint"><span class="method get">GET</span><code>/v1/whatsapp/calling/settings</code><span class="scope">Permissão: <code>telephony:read</code></span></p>

Devolve a configuração de chamadas do número na Meta: se estão ativas, se o ícone aparece e se pedidos de retorno são aceitos.

### Parâmetros de consulta

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `from` | string · opcional | Número de WhatsApp da sua organização. Use `from` ou `phone_id`. |
| `phone_id` | string · opcional | ID do número no Easyhook. |

### Exemplo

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

### Resposta `200`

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

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | A chave falta ou não tem `telephony:*` nem `messages:*`; `required_any` diz quais servem. |
| `404` | [`whatsapp_phone_not_found`](/errors#whatsapp_phone_not_found) | Esse número de WhatsApp não é da sua organização. |
| `502` | [`whatsapp_calling_settings_failed`](/errors#whatsapp_calling_settings_failed) | A Meta recusou a mudança; `meta` traz o detalhe. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Ativar ou desativar as chamadas do WhatsApp {#update-whatsapp-calling-settings}

<p class="endpoint"><span class="method patch">PATCH</span><code>/v1/whatsapp/calling/settings</code><span class="scope">Permissão: <code>telephony:write</code></span></p>

Altera a configuração de chamadas do número na Meta. Os campos omitidos recebem o valor padrão, não o atual.

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `from` | string · opcional | Número de WhatsApp da sua organização. Use `from` ou `phone_id`. |
| `phone_id` | string · opcional | ID do número no Easyhook. |
| `status` | string · opcional | `ENABLED` (padrão) ou `DISABLED`. |
| `call_icon_visibility` | string · opcional | `DEFAULT` (padrão) ou `DISABLE_ALL` para ocultar o ícone. |
| `callback_permission_status` | string · opcional | `ENABLED` (padrão) ou `DISABLED`. |

### Exemplo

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

### Resposta `200`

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

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | A chave falta ou não tem `telephony:*` nem `messages:*`; `required_any` diz quais servem. |
| `400` | [`invalid_whatsapp_calling_settings`](/errors#invalid_whatsapp_calling_settings) | Algum valor de `status`, `call_icon_visibility` ou `callback_permission_status` é inválido. |
| `404` | [`whatsapp_phone_not_found`](/errors#whatsapp_phone_not_found) | Esse número de WhatsApp não é da sua organização. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Consultar a permissão para ligar {#get-whatsapp-calling-permission}

<p class="endpoint"><span class="method get">GET</span><code>/v1/whatsapp/calling/permissions</code><span class="scope">Permissão: <code>telephony:read</code></span></p>

Devolve se você pode ligar para um contato pelo WhatsApp e quais ações a Meta permite agora. Ligue só se `start_call` estiver permitido.

### Parâmetros de consulta

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `from` | string · opcional | Número de WhatsApp da sua organização. Use `from` ou `phone_id`. |
| `phone_id` | string · opcional | ID do número no Easyhook. |
| `to` | string · **obrigatório** | Telefone do contato. |

### Exemplo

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

### Resposta `200`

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

`permission` é a resposta da Meta sem mudanças.

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | A chave falta ou não tem `telephony:*` nem `messages:*`; `required_any` diz quais servem. |
| `400` | [`invalid_call_permission_query`](/errors#invalid_call_permission_query) | Falta `to`. |
| `404` | [`whatsapp_phone_not_found`](/errors#whatsapp_phone_not_found) | Esse número de WhatsApp não é da sua organização. |
| `422` | [`whatsapp_call_permission_lookup_failed`](/errors#whatsapp_call_permission_lookup_failed) | A Meta não devolveu a permissão; `meta` traz o detalhe. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Pedir permissão para ligar {#request-whatsapp-calling-permission}

<p class="endpoint"><span class="method post">POST</span><code>/v1/whatsapp/calling/permissions</code><span class="scope">Permissão: <code>telephony:write</code></span></p>

Envia o pedido da Meta para o contato aceitar chamadas do seu negócio. A resposta chega por webhook.

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `from` | string · opcional | Número de WhatsApp da sua organização. Use `from` ou `phone_id`. |
| `phone_id` | string · opcional | ID do número no Easyhook. |
| `to` | string · **obrigatório** | Telefone do contato. |
| `body` | string · **obrigatório** | Texto que acompanha o pedido, até 1.024 caracteres. |

### Exemplo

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

### Resposta `202`

```json
{
  "id": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY",
  "status": "accepted",
  "provider": "whatsapp",
  "type": "call_permission_request"
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | A chave falta ou não tem `telephony:*` nem `messages:*`; `required_any` diz quais servem. |
| `400` | [`invalid_call_permission_request`](/errors#invalid_call_permission_request) | Falta `to` ou `body`, ou `body` passa de 1.024 caracteres. |
| `404` | [`whatsapp_phone_not_found`](/errors#whatsapp_phone_not_found) | Esse número de WhatsApp não é da sua organização. |
| `422` | [`whatsapp_call_permission_request_failed`](/errors#whatsapp_call_permission_request_failed) | A Meta recusou o pedido (por exemplo, limite de envios); `meta` traz o detalhe. Não é cobrado. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Registrar um ponto de atendimento {#register-call-endpoint}

<p class="endpoint"><span class="method post">POST</span><code>/v1/call-endpoints</code><span class="scope">Permissão: <code>telephony:write</code></span></p>

Registra ou renova um navegador, app, servidor ou endereço SIP que atende chamadas. Web, Android e iOS recebem um token WebRTC.

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `endpoint_key` | string · **obrigatório** | Seu ID estável do dispositivo ou processo. |
| `kind` | string · **obrigatório** | `web`, `android`, `ios`, `api` ou `sip`. |
| `user_id` | string · opcional | Membro da organização. Use este ou `external_agent_id`. |
| `external_agent_id` | string · opcional | Seu ID de agente externo. |
| `status` | string · opcional | `available` ou `unavailable`. |
| `provider_address` | string · opcional | Com `sip`: endereço como `sip:agente@example.com`. |

### Exemplo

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

### Resposta `200`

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

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | A chave falta ou não tem `telephony:*` nem `messages:*`; `required_any` diz quais servem. |
| `400` | [`invalid_call_endpoint`](/errors#invalid_call_endpoint) | Envie exatamente um de `user_id` ou `external_agent_id`. |
| `400` | [`invalid_provider_address`](/errors#invalid_provider_address) | `provider_address` deve ser `sip:usuario@host`. |
| `400` | [`provider_address_required`](/errors#provider_address_required) | Um ponto `sip` precisa de `provider_address`. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Renovar o token WebRTC {#issue-call-endpoint-token}

<p class="endpoint"><span class="method post">POST</span><code>/v1/call-endpoints/{endpointId}/token</code><span class="scope">Permissão: <code>telephony:write</code></span></p>

Emite um token WebRTC novo para um ponto de atendimento existente. Dura 24 horas.

### Parâmetros de rota

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `endpointId` | string · **obrigatório** | `endpoint.id`. |

### Exemplo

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

### Resposta `200`

```json
{
  "token": "eyJhbGciOi…",
  "expires_in_seconds": 86400
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | A chave falta ou não tem `telephony:*` nem `messages:*`; `required_any` diz quais servem. |
| `404` | [`call_endpoint_not_found`](/errors#call_endpoint_not_found) | Não há ponto de atendimento com esse ID na sua organização. |
| `409` | [`call_endpoint_has_no_webrtc_credential`](/errors#call_endpoint_has_no_webrtc_credential) | Esse ponto de atendimento não usa WebRTC (por exemplo, `sip`). |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Iniciar uma chamada {#start-call}

<p class="endpoint"><span class="method post">POST</span><code>/v1/calls</code><span class="scope">Permissão: <code>telephony:write</code></span></p>

Liga por telefone (`channel: "phone"`) ou WhatsApp (`channel: "whatsapp"`). O custo máximo de `max_duration_seconds` é reservado e o tempo falado é cobrado. Com `handler: "ai"` seu agente de voz atende; precisa de opt-in de voz registrado.

- Envie `Idempotency-Key`.

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `from` | string · **obrigatório** | Seu número em E.164, ou seu número de WhatsApp. |
| `to` | string · **obrigatório** | Destino. |
| `max_duration_seconds` | integer · **obrigatório** | De 30 a 14.400. |
| `channel` | string · opcional | `phone` ou `whatsapp`, se `from` existir nos dois. |
| `endpoint_id` | string · opcional | Ponto de atendimento que faz a chamada (telefone). |
| `handler` | string · opcional | `human` (padrão) ou `ai`. |
| `context` | object · opcional | Com `ai`: valores simples que o agente recebe. |
| `session` | object · opcional | WhatsApp: `{ "sdp_type": "offer", "sdp" }` do seu cliente WebRTC. |

### Exemplo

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

### Resposta `202`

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

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | A chave falta ou não tem `telephony:*` nem `messages:*`; `required_any` diz quais servem. |
| `400` | [`invalid_or_missing_call_fields`](/errors#invalid_or_missing_call_fields) | `from`, `to` ou `max_duration_seconds` faltam ou são inválidos. |
| `404` | [`call_endpoint_not_found`](/errors#call_endpoint_not_found) | Não há ponto de atendimento com esse ID na sua organização. |
| `402` | [`insufficient_balance`](/errors#insufficient_balance) | O saldo não cobre a operação. Recarregue no portal e tente de novo. |
| `409` | [`voice_ai_consent_required`](/errors#voice_ai_consent_required) | Não há opt-in de voz para esse número e destino. Registre com `POST /v1/consent` e `channel: "voice"`. |
| `409` | [`voice_ai_contact_opted_out`](/errors#voice_ai_contact_opted_out) | O contato pediu para não receber chamadas com IA. |
| `429` | [`voice_ai_outreach_too_soon`](/errors#voice_ai_outreach_too_soon) | Já houve uma chamada com IA para esse contato na última hora. |
| `429` | [`voice_ai_outreach_daily_limit`](/errors#voice_ai_outreach_daily_limit) | Já houve três chamadas com IA para esse contato em 24 horas. |
| `409` | [`voice_ai_outbound_agent_not_configured`](/errors#voice_ai_outbound_agent_not_configured) | O número não tem agente de voz de saída. Configure no portal. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Consultar uma chamada {#get-call}

<p class="endpoint"><span class="method get">GET</span><code>/v1/calls/{callId}</code><span class="scope">Permissão: <code>telephony:read</code></span></p>

Devolve status, duração, quem atendeu e o motivo de uma falha.

### Parâmetros de rota

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `callId` | string · **obrigatório** | `call.id`. |

### Exemplo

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

### Resposta `200`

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

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | A chave falta ou não tem `telephony:*` nem `messages:*`; `required_any` diz quais servem. |
| `404` | [`call_not_found`](/errors#call_not_found) | Não há chamada com esse ID na sua organização. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Ler a sinalização do WhatsApp {#get-call-signaling}

<p class="endpoint"><span class="method get">GET</span><code>/v1/calls/{callId}/signaling</code><span class="scope">Permissão: <code>telephony:read</code></span></p>

Numa chamada de saída do WhatsApp, devolve a resposta SDP da Meta quando chega.

### Parâmetros de rota

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `callId` | string · **obrigatório** | `call.id`. |

### Exemplo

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

### Resposta `200`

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

Enquanto não chega, `session` é `{ "ready": false }`.

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | A chave falta ou não tem `telephony:*` nem `messages:*`; `required_any` diz quais servem. |
| `404` | [`call_not_found`](/errors#call_not_found) | Não há chamada com esse ID na sua organização. |
| `409` | [`call_signaling_not_available`](/errors#call_signaling_not_available) | Só chamadas de saída do WhatsApp têm sinalização. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Assumir uma chamada {#claim-call}

<p class="endpoint"><span class="method post">POST</span><code>/v1/calls/{callId}/actions/claim</code><span class="scope">Permissão: <code>telephony:write</code></span></p>

Reserva uma chamada recebida para um ponto de atendimento. Só um ganha. No WhatsApp devolve a oferta SDP da Meta.

### Parâmetros de rota

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `callId` | string · **obrigatório** | `call.id`. |

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `endpoint_id` | string · **obrigatório** | ID do ponto de atendimento que você [registrou](#register-call-endpoint). |

### Exemplo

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

### Resposta `200`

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

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | A chave falta ou não tem `telephony:*` nem `messages:*`; `required_any` diz quais servem. |
| `404` | [`call_or_endpoint_not_found`](/errors#call_or_endpoint_not_found) | A chamada ou o ponto de atendimento não existem na sua organização. |
| `409` | [`call_already_claimed`](/errors#call_already_claimed) | Outro ponto de atendimento já assumiu a chamada. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Pré-aceitar uma chamada do WhatsApp {#pre-accept-call}

<p class="endpoint"><span class="method post">POST</span><code>/v1/calls/{callId}/actions/pre-accept</code><span class="scope">Permissão: <code>telephony:write</code></span></p>

Envia sua resposta SDP antes de aceitar, para o áudio não cortar no início. Depois chame [Aceitar](#accept-call) com o mesmo SDP.

### Parâmetros de rota

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `callId` | string · **obrigatório** | `call.id`. |

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `endpoint_id` | string · **obrigatório** | ID do ponto de atendimento que você [registrou](#register-call-endpoint). |
| `sdp` | string · **obrigatório** | Resposta SDP do seu cliente WebRTC. |

### Exemplo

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

### Resposta `202`

```json
{
  "call_id": "6c1e9a3f-2b7d-4e5a-8f10-3d2c1b0a9e87",
  "status": "pre_accepted"
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | A chave falta ou não tem `telephony:*` nem `messages:*`; `required_any` diz quais servem. |
| `404` | [`call_or_endpoint_not_found`](/errors#call_or_endpoint_not_found) | A chamada ou o ponto de atendimento não existem na sua organização. |
| `409` | [`call_not_claimed_by_endpoint`](/errors#call_not_claimed_by_endpoint) | Primeiro [assuma a chamada](/reference/telephony#claim-call) com esse `endpoint_id`. |
| `400` | [`sdp_answer_required`](/errors#sdp_answer_required) | Falta `sdp`. |
| `409` | [`action_managed_by_provider_webrtc_sdk`](/errors#action_managed_by_provider_webrtc_sdk) | Em chamadas telefônicas, aceitar é feito no SDK WebRTC, não pela API. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Aceitar uma chamada do WhatsApp {#accept-call}

<p class="endpoint"><span class="method post">POST</span><code>/v1/calls/{callId}/actions/accept</code><span class="scope">Permissão: <code>telephony:write</code></span></p>

Aceita uma chamada assumida, com o mesmo SDP da pré-aceitação.

### Parâmetros de rota

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `callId` | string · **obrigatório** | `call.id`. |

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `endpoint_id` | string · **obrigatório** | ID do ponto de atendimento que você [registrou](#register-call-endpoint). |
| `sdp` | string · **obrigatório** | Resposta SDP do seu cliente WebRTC. |

### Exemplo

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

### Resposta `202`

```json
{
  "call_id": "6c1e9a3f-2b7d-4e5a-8f10-3d2c1b0a9e87",
  "status": "answered"
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | A chave falta ou não tem `telephony:*` nem `messages:*`; `required_any` diz quais servem. |
| `404` | [`call_or_endpoint_not_found`](/errors#call_or_endpoint_not_found) | A chamada ou o ponto de atendimento não existem na sua organização. |
| `409` | [`call_not_claimed_by_endpoint`](/errors#call_not_claimed_by_endpoint) | Primeiro [assuma a chamada](/reference/telephony#claim-call) com esse `endpoint_id`. |
| `400` | [`sdp_answer_required`](/errors#sdp_answer_required) | Falta `sdp`. |
| `409` | [`whatsapp_call_sdp_answer_mismatch`](/errors#whatsapp_call_sdp_answer_mismatch) | `accept` deve usar o mesmo SDP do `pre-accept`. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Recusar uma chamada {#decline-call}

<p class="endpoint"><span class="method post">POST</span><code>/v1/calls/{callId}/actions/decline</code><span class="scope">Permissão: <code>telephony:write</code></span></p>

Este ponto de atendimento não atende; a chamada passa para o próximo disponível.

### Parâmetros de rota

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `callId` | string · **obrigatório** | `call.id`. |

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `endpoint_id` | string · **obrigatório** | ID do ponto de atendimento que você [registrou](#register-call-endpoint). |

### Exemplo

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

### Resposta `202`

```json
{
  "ok": true,
  "call_id": "6c1e9a3f-2b7d-4e5a-8f10-3d2c1b0a9e87",
  "rerouted": true,
  "next_endpoint_id": "9f8e7d6c-5b4a-4392-8170-6f5e4d3c2b1a"
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | A chave falta ou não tem `telephony:*` nem `messages:*`; `required_any` diz quais servem. |
| `404` | [`call_or_endpoint_not_found`](/errors#call_or_endpoint_not_found) | A chamada ou o ponto de atendimento não existem na sua organização. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Desligar uma chamada {#hangup-call}

<p class="endpoint"><span class="method post">POST</span><code>/v1/calls/{callId}/actions/hangup</code><span class="scope">Permissão: <code>telephony:write</code></span></p>

Encerra a chamada pelo provedor certo.

### Parâmetros de rota

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `callId` | string · **obrigatório** | `call.id`. |

### Exemplo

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

### Resposta `202`

```json
{
  "call_id": "6c1e9a3f-2b7d-4e5a-8f10-3d2c1b0a9e87",
  "status": "hangup_requested"
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `401` | [`invalid_api_key_or_scope`](/errors#invalid_api_key_or_scope) | A chave falta ou não tem `telephony:*` nem `messages:*`; `required_any` diz quais servem. |
| `404` | [`call_not_found`](/errors#call_not_found) | Não há chamada com esse ID na sua organização. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

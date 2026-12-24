# Consentimento

O Easyhook guarda se cada contato aceitou (`opt_in`) ou recusou (`opt_out`) mensagens de serviço e de marketing. Com opt-out, os modelos são bloqueados com `recipient_opted_out`. Você pode registrar o consentimento que já coletou no seu site ou CRM, ou usar os Flows do Easyhook para pedi-lo dentro do WhatsApp. O passo a passo está em [Consentimento](/guides/consent).

O registro do Easyhook é uma proteção operacional. Coletar uma permissão válida continua sendo responsabilidade da sua organização.

## Registrar consentimento {#record-consent}

<p class="endpoint"><span class="method post">POST</span><code>/v1/consent</code><span class="scope">Permissão: <code>messages:write</code> ou <code>telephony:write</code></span></p>

Guarda um opt-in ou opt-out obtido fora do Easyhook. Um `opt_in` precisa de `evidence`: o que a pessoa aceitou e quando. Para consentimento de chamadas use `channel: "voice"` e a permissão `telephony:write`.

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `from` | string · **obrigatório** | Número de WhatsApp da sua organização. O consentimento é guardado por conta do WhatsApp Business e não é compartilhado entre contas. `phone_id` ou `waba_id` também funcionam. |
| `to` | string · **obrigatório** | Telefone ou BSUID do contato. |
| `scope` | string · **obrigatório** | `service` ou `marketing`. Outro valor responde `missing_required_fields`. |
| `status` | string · **obrigatório** | `opt_in`, `opt_out` ou `pending_opt_out`. |
| `evidence` | object · opcional | Obrigatório com `opt_in`. Por exemplo, versão do formulário, URL e horário. |
| `source` | string · opcional | De onde veio, por exemplo `customer_form`. |
| `captured_at` | string · opcional | Quando foi obtido (ISO 8601). |
| `channel` | string · opcional | `voice` para consentimento de chamadas. Padrão: WhatsApp. |

### Exemplo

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

### Resposta `200`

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

Esta resposta usa nomes em camelCase, diferente do resto da API. `changed: false` indica que o status já era esse.

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `400` | [`consent_evidence_required`](/errors#consent_evidence_required) | Um `opt_in` precisa de `evidence` com o que a pessoa aceitou e quando. |
| `404` | [`phone_not_found`](/errors#phone_not_found) | Esse número não está conectado à sua organização. Liste os seus com `GET /v1/senders`. |
| `404` | [`voice_sender_not_found`](/errors#voice_sender_not_found) | O número de `from` não é um número de Telefonia da sua organização. |
| `400` | [`invalid_voice_consent_fields`](/errors#invalid_voice_consent_fields) | No consentimento de voz faltam `to`, `status`, `source` ou `captured_at`, ou são inválidos. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Pedir consentimento pelo WhatsApp {#send-consent-flow}

<p class="endpoint"><span class="method post">POST</span><code>/v1/consent</code><span class="scope">Permissão: <code>messages:write</code></span></p>

Com `mode`, a mesma rota envia o Flow do Easyhook para aceitar (`opt_in`) ou deixar de receber (`opt_out`) mensagens. Precisa da janela de 24 horas aberta e do consentimento [ativado](#enable-consent). A resposta do cliente é guardada sozinha e chega como `consent.updated`.

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `from` | string · **obrigatório** | Número de WhatsApp da sua organização. O consentimento é guardado por conta do WhatsApp Business e não é compartilhado entre contas. `phone_id` ou `waba_id` também funcionam. |
| `to` | string · **obrigatório** | Telefone ou BSUID do contato. |
| `mode` | string · **obrigatório** | `opt_in` ou `opt_out`. |
| `body` | string · opcional | Texto da mensagem só para este envio. |
| `cta` | string · opcional | Texto do botão só para este envio. |

### Exemplo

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

### Resposta `200`

```json
{
  "ok": true,
  "accepted": true,
  "delivery_status": "pending",
  "wamid": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY"
}
```

`accepted` significa que a Meta recebeu o envio, não que o cliente já viu.

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `409` | [`consent_not_enabled`](/errors#consent_not_enabled) | O consentimento não está ativo nesta conta. Ative com `POST /v1/consent/enable`. |
| `409` | [`customer_service_window_closed`](/errors#customer_service_window_closed) | Passaram mais de 24 horas desde a última mensagem do cliente, ou não há nenhuma. Envie um modelo aprovado. |
| `404` | [`phone_not_found`](/errors#phone_not_found) | Esse número não está conectado à sua organização. Liste os seus com `GET /v1/senders`. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Consultar o consentimento de um contato {#get-consent-status}

<p class="endpoint"><span class="method get">GET</span><code>/v1/consent/status</code><span class="scope">Permissão: <code>messages:read</code></span></p>

Devolve o status de `service` e `marketing`: `opt_in`, `opt_out` ou `unknown`. `unknown` significa que não há registro, não que aceitou. A evidência não é devolvida.

### Parâmetros de consulta

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `from` | string · **obrigatório** | Número de WhatsApp da sua organização. O consentimento é guardado por conta do WhatsApp Business e não é compartilhado entre contas. `phone_id` ou `waba_id` também funcionam. |
| `contact` | string · **obrigatório** | Telefone ou BSUID do contato. `to` também funciona. |

### Exemplo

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

### Resposta `200`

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

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `404` | [`phone_not_found`](/errors#phone_not_found) | Esse número não está conectado à sua organização. Liste os seus com `GET /v1/senders`. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Ativar os Flows de consentimento {#enable-consent}

<p class="endpoint"><span class="method post">POST</span><code>/v1/consent/enable</code><span class="scope">Permissão: <code>flows:write</code></span></p>

Cria e publica na Meta dois Flows (um para aceitar, outro para descadastrar) e ativa o consentimento na conta do WhatsApp Business. Se mudar os textos, chame de novo: a Meta não deixa editar um Flow publicado e uma versão nova é criada.

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `from` | string · **obrigatório** | Número de WhatsApp da sua organização. O consentimento é guardado por conta do WhatsApp Business e não é compartilhado entre contas. `phone_id` ou `waba_id` também funcionam. |
| `copy` | object · opcional | Textos do Flow: `language` (`es`, `en`, `pt-BR`), `business_name`, `opt_in_message_body`, `opt_in_message_cta`, `opt_in_screen_title`, `opt_in_heading`, `opt_in_body`, os mesmos com `opt_out_` e `footer`. `{business_name}` é substituído. |
| `auto_opt_in_enabled` | boolean · opcional | Envia o Flow de opt-in 23 horas depois da primeira mensagem de cada contato, se a janela ainda estiver aberta. |
| `custom_keywords` | array · opcional | Frases extras que iniciam um descadastro, além das fixas do Easyhook. |

### Exemplo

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

### Resposta `200`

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

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `404` | [`phone_not_found`](/errors#phone_not_found) | Esse número não está conectado à sua organização. Liste os seus com `GET /v1/senders`. |
| `404` | [`waba_not_found`](/errors#waba_not_found) | Essa conta do WhatsApp Business não é da sua organização. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Consultar a configuração {#get-consent-config}

<p class="endpoint"><span class="method get">GET</span><code>/v1/consent/config</code><span class="scope">Permissão: <code>flows:read</code></span></p>

Devolve se o consentimento está ativo, os textos e as palavras de descadastro da conta do WhatsApp Business.

### Parâmetros de consulta

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `from` | string · **obrigatório** | Número de WhatsApp da sua organização. O consentimento é guardado por conta do WhatsApp Business e não é compartilhado entre contas. `phone_id` ou `waba_id` também funcionam. |

### Exemplo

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

### Resposta `200`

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

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `404` | [`phone_not_found`](/errors#phone_not_found) | Esse número não está conectado à sua organização. Liste os seus com `GET /v1/senders`. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Alterar a configuração {#update-consent-config}

<p class="endpoint"><span class="method patch">PATCH</span><code>/v1/consent/config</code><span class="scope">Permissão: <code>flows:write</code></span></p>

Salva textos, palavras de descadastro e o opt-in automático. Os Flows publicados não mudam até chamar [Ativar](#enable-consent) de novo.

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `from` | string · **obrigatório** | Número de WhatsApp da sua organização. O consentimento é guardado por conta do WhatsApp Business e não é compartilhado entre contas. `phone_id` ou `waba_id` também funcionam. |
| `copy` | object · opcional | Textos do Flow: `language` (`es`, `en`, `pt-BR`), `business_name`, `opt_in_message_body`, `opt_in_message_cta`, `opt_in_screen_title`, `opt_in_heading`, `opt_in_body`, os mesmos com `opt_out_` e `footer`. `{business_name}` é substituído. |
| `auto_opt_in_enabled` | boolean · opcional | Envia o Flow de opt-in 23 horas depois da primeira mensagem de cada contato, se a janela ainda estiver aberta. |
| `custom_keywords` | array · opcional | Frases extras que iniciam um descadastro, além das fixas do Easyhook. |

### Exemplo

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

### Resposta `200`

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

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `404` | [`phone_not_found`](/errors#phone_not_found) | Esse número não está conectado à sua organização. Liste os seus com `GET /v1/senders`. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

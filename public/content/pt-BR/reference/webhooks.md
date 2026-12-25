# Webhooks

Uma assinatura envia para a sua URL os eventos dos canais escolhidos: mensagens recebidas, status de entrega, modelos, Flows, consentimento e mais. Cada entrega é assinada. Como verificar a assinatura e responder está em [Receber mensagens](/guides/webhooks); o formato de cada evento, em [Eventos de webhook](/webhooks).

A chave define a organização. Uma chave limitada a alguns remetentes só vê e administra as próprias assinaturas.

## Consultar opções {#webhook-options}

<p class="endpoint"><span class="method get">GET</span><code>/v1/webhooks/options</code><span class="scope">Permissão: <code>webhooks:read</code></span></p>

Devolve os provedores, eventos, tipos de escopo e remetentes válidos para criar uma assinatura. Use `scope_identifiers[].value` como está em `scope.from`.

### Parâmetros de consulta

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `provider` | string · opcional | `whatsapp`, `messenger`, `instagram`, `telegram`, `gmail`, `outlook`, `imap_smtp`, `mercadolibre`, `tiktok`, `sms`, `voice` ou `*` (padrão). |
| `scope_type` | string · opcional | `organization` (padrão), `waba`, `phone` ou `channel`. |

### Exemplo

```bash
curl "https://api.easyhook.dev/v1/webhooks/options?provider=whatsapp&scope_type=phone" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/webhooks/options?provider=whatsapp&scope_type=phone", {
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
    "https://api.easyhook.dev/v1/webhooks/options?provider=whatsapp&scope_type=phone",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Resposta `200`

```json
{
  "providers": [
    {
      "name": "WhatsApp",
      "value": "whatsapp"
    }
  ],
  "events": [
    {
      "name": "Messages",
      "value": "message.*",
      "description": "Inbound messages for every supported content type, including button and interactive responses."
    },
    {
      "name": "Text messages",
      "value": "message.text",
      "description": "Inbound text messages."
    }
  ],
  "scope_types": [
    {
      "name": "Entire organization",
      "value": "organization"
    },
    {
      "name": "WhatsApp Business Account",
      "value": "waba"
    },
    {
      "name": "WhatsApp number",
      "value": "phone"
    }
  ],
  "scope_identifiers": [
    {
      "name": "Vendas · 15550100002 · Loja",
      "value": "15550100002"
    }
  ]
}
```

Resumido: a resposta traz todos os provedores e eventos.

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `400` | [`invalid_provider`](/errors#invalid_provider) | `provider` não é um canal conhecido. |
| `400` | [`invalid_scope_type`](/errors#invalid_scope_type) | `scope_type` deve ser `organization`, `waba`, `phone` ou `channel`. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Criar uma assinatura {#create-webhook}

<p class="endpoint"><span class="method post">POST</span><code>/v1/webhooks</code><span class="scope">Permissão: <code>webhooks:write</code></span></p>

Cria a assinatura e devolve `secret` uma única vez. Guarde: com ele você verifica a assinatura `X-Easyhook-Signature`. Responde `201`.

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `name` | string · **obrigatório** | Nome para reconhecê-la. |
| `url` | string · **obrigatório** | URL HTTPS pública que recebe os eventos. |
| `providers` | array · **obrigatório** | Canais, por exemplo `["whatsapp"]`. `["*"]` para todos. |
| `events` | array · **obrigatório** | Filtros de evento, por exemplo `message.*` e `status.*`. `["*"]` para todos. Veja [filtros](/webhooks#filters). |
| `scope` | object · opcional | `{ "type": "organization" }` (padrão), `{ "type": "waba", "from" }`, `{ "type": "phone", "from" }` ou `{ "type": "channel", "from" }`. |
| `auth_type` | string · opcional | `hmac` (padrão), `bearer`, `custom_header` ou `none`. |
| `auth_header_name` | string · opcional | Só com `custom_header`: nome do cabeçalho. Não pode ser `Authorization` nem começar com `X-Easyhook-`. |

### Exemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/webhooks" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "CRM de produção",
    "url": "https://crm.example.com/webhooks/easyhook",
    "providers": [
      "whatsapp"
    ],
    "events": [
      "message.*",
      "status.*"
    ],
    "auth_type": "hmac",
    "scope": {
      "type": "organization"
    }
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/webhooks", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "name": "CRM de produção",
    "url": "https://crm.example.com/webhooks/easyhook",
    "providers": [
      "whatsapp"
    ],
    "events": [
      "message.*",
      "status.*"
    ],
    "auth_type": "hmac",
    "scope": {
      "type": "organization"
    }
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/webhooks",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "name": "CRM de produção",
        "url": "https://crm.example.com/webhooks/easyhook",
        "providers": [
            "whatsapp"
        ],
        "events": [
            "message.*",
            "status.*"
        ],
        "auth_type": "hmac",
        "scope": {
            "type": "organization"
        }
    },
)
print(response.status_code, response.json())
```

### Resposta `201`

```json
{
  "webhook": {
    "id": "15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f",
    "name": "CRM de produção",
    "url": "https://crm.example.com/webhooks/easyhook",
    "events": [
      "message.*",
      "status.*"
    ],
    "providers": [
      "whatsapp"
    ],
    "scope": {
      "type": "organization",
      "ref": null
    },
    "auth": {
      "type": "hmac",
      "header_name": null
    },
    "status": "active",
    "created_at": "2027-01-08T18:00:00.000Z",
    "updated_at": "2027-01-08T18:00:00.000Z"
  },
  "secret": "whsec_3f9c2a71d8e4b6…"
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `400` | [`invalid_hook_url`](/errors#invalid_hook_url) | `url` deve ser HTTPS e pública. |
| `400` | [`invalid_webhook_scope`](/errors#invalid_webhook_scope) | O escopo não existe ou não pôde ser resolvido. Use um valor de `GET /v1/webhooks/options`. |
| `400` | [`invalid_webhook_events`](/errors#invalid_webhook_events) | Algum evento não existe ou não é compatível com os canais; `invalid` os lista. |
| `400` | [`webhook_events_required`](/errors#webhook_events_required) | `events` não pode ser vazio. |
| `400` | [`webhook_providers_required`](/errors#webhook_providers_required) | `providers` não pode ser vazio. |
| `400` | [`all_events_must_be_selected_alone`](/errors#all_events_must_be_selected_alone) | `*` em `events` vai sozinho, sem outros eventos. |
| `400` | [`all_providers_must_be_selected_alone`](/errors#all_providers_must_be_selected_alone) | `*` em `providers` vai sozinho, sem outros canais. |
| `400` | [`invalid_auth_header_name`](/errors#invalid_auth_header_name) | `auth_header_name` é inválido ou reservado (`Authorization`, `X-Easyhook-*`). |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Listar assinaturas {#list-webhooks}

<p class="endpoint"><span class="method get">GET</span><code>/v1/webhooks</code><span class="scope">Permissão: <code>webhooks:read</code></span></p>

Devolve as assinaturas da organização que esta chave pode ver. Nunca inclui o segredo.

### Exemplo

```bash
curl "https://api.easyhook.dev/v1/webhooks" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/webhooks", {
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
    "https://api.easyhook.dev/v1/webhooks",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Resposta `200`

```json
{
  "webhooks": [
    {
      "id": "15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f",
      "name": "CRM de produção",
      "url": "https://crm.example.com/webhooks/easyhook",
      "events": [
        "message.*",
        "status.*"
      ],
      "providers": [
        "whatsapp"
      ],
      "scope": {
        "type": "organization",
        "ref": null
      },
      "auth": {
        "type": "hmac",
        "header_name": null
      },
      "status": "active",
      "created_at": "2027-01-08T18:00:00.000Z",
      "updated_at": "2027-01-08T18:00:00.000Z"
    }
  ]
}
```

## Consultar uma assinatura {#get-webhook}

<p class="endpoint"><span class="method get">GET</span><code>/v1/webhooks/{hookId}</code><span class="scope">Permissão: <code>webhooks:read</code></span></p>

Devolve uma assinatura, com `paused_at` e `pause_reason` se estiver pausada.

### Parâmetros de rota

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `hookId` | string · **obrigatório** | `id` da assinatura. |

### Exemplo

```bash
curl "https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f", {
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
    "https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Resposta `200`

```json
{
  "webhook": {
    "id": "15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f",
    "name": "CRM de produção",
    "url": "https://crm.example.com/webhooks/easyhook",
    "events": [
      "message.*",
      "status.*"
    ],
    "providers": [
      "whatsapp"
    ],
    "scope": {
      "type": "organization",
      "ref": null
    },
    "auth": {
      "type": "hmac",
      "header_name": null
    },
    "status": "active",
    "created_at": "2027-01-08T18:00:00.000Z",
    "updated_at": "2027-01-08T18:00:00.000Z"
  }
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `404` | [`webhook_not_found`](/errors#webhook_not_found) | Não há assinatura com esse ID visível para esta chave. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Alterar os eventos {#update-webhook}

<p class="endpoint"><span class="method patch">PATCH</span><code>/v1/webhooks/{hookId}</code><span class="scope">Permissão: <code>webhooks:write</code></span></p>

Substitui a lista de eventos. URL, segredo, autenticação, canais e escopo não mudam.

### Parâmetros de rota

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `hookId` | string · **obrigatório** | `id` da assinatura. |

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `events` | array · **obrigatório** | Nova lista de filtros. Não pode ser vazia. |

### Exemplo

```bash
curl -X PATCH "https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "events": [
      "message.*",
      "status.*",
      "consent.updated"
    ]
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f", {
  method: "PATCH",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "events": [
      "message.*",
      "status.*",
      "consent.updated"
    ]
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.patch(
    "https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "events": [
            "message.*",
            "status.*",
            "consent.updated"
        ]
    },
)
print(response.status_code, response.json())
```

### Resposta `200`

```json
{
  "webhook": {
    "id": "15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f",
    "name": "CRM de produção",
    "url": "https://crm.example.com/webhooks/easyhook",
    "events": [
      "message.*",
      "status.*",
      "consent.updated"
    ],
    "providers": [
      "whatsapp"
    ],
    "scope": {
      "type": "organization",
      "ref": null
    },
    "auth": {
      "type": "hmac",
      "header_name": null
    },
    "status": "active",
    "created_at": "2027-01-08T18:00:00.000Z",
    "updated_at": "2027-01-08T18:00:00.000Z"
  }
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `404` | [`webhook_not_found`](/errors#webhook_not_found) | Não há assinatura com esse ID visível para esta chave. |
| `400` | [`invalid_webhook_events`](/errors#invalid_webhook_events) | Algum evento não existe ou não é compatível com os canais; `invalid` os lista. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Pausar uma assinatura {#pause-webhook}

<p class="endpoint"><span class="method post">POST</span><code>/v1/webhooks/{hookId}/pause</code><span class="scope">Permissão: <code>webhooks:write</code></span></p>

Para de entregar eventos sem apagar a assinatura. Os eventos da pausa não são entregues depois; para recuperá-los use [reenviar falhas](#replay-webhook) ou [reenviar histórico](#start-history-replay).

### Parâmetros de rota

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `hookId` | string · **obrigatório** | `id` da assinatura. |

### Exemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f/pause" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f/pause", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
  },
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f/pause",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Resposta `200`

```json
{
  "ok": true,
  "webhook": {
    "id": "15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f",
    "name": "CRM de produção",
    "url": "https://crm.example.com/webhooks/easyhook",
    "events": [
      "message.*",
      "status.*"
    ],
    "providers": [
      "whatsapp"
    ],
    "scope": {
      "type": "organization",
      "ref": null
    },
    "auth": {
      "type": "hmac",
      "header_name": null
    },
    "status": "paused",
    "created_at": "2027-01-08T18:00:00.000Z",
    "updated_at": "2027-01-08T18:00:00.000Z",
    "paused_at": "2027-01-09T10:00:00.000Z",
    "pause_reason": "manual"
  }
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `404` | [`webhook_not_found`](/errors#webhook_not_found) | Não há assinatura com esse ID visível para esta chave. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Retomar uma assinatura {#resume-webhook}

<p class="endpoint"><span class="method post">POST</span><code>/v1/webhooks/{hookId}/resume</code><span class="scope">Permissão: <code>webhooks:write</code></span></p>

Volta a entregar eventos. Também serve para uma assinatura que o Easyhook pausou sozinho porque a sua URL respondeu `404` ou `410` muitas vezes seguidas.

### Parâmetros de rota

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `hookId` | string · **obrigatório** | `id` da assinatura. |

### Exemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f/resume" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f/resume", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
  },
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f/resume",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Resposta `200`

```json
{
  "ok": true,
  "webhook": {
    "id": "15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f",
    "name": "CRM de produção",
    "url": "https://crm.example.com/webhooks/easyhook",
    "events": [
      "message.*",
      "status.*"
    ],
    "providers": [
      "whatsapp"
    ],
    "scope": {
      "type": "organization",
      "ref": null
    },
    "auth": {
      "type": "hmac",
      "header_name": null
    },
    "status": "active",
    "created_at": "2027-01-08T18:00:00.000Z",
    "updated_at": "2027-01-08T18:00:00.000Z",
    "resumed_at": "2027-01-09T11:00:00.000Z"
  }
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `404` | [`webhook_not_found`](/errors#webhook_not_found) | Não há assinatura com esse ID visível para esta chave. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Apagar uma assinatura {#delete-webhook}

<p class="endpoint"><span class="method delete">DELETE</span><code>/v1/webhooks/{hookId}</code><span class="scope">Permissão: <code>webhooks:write</code></span></p>

Apaga a assinatura. Para pará-la por um tempo, [pause](#pause-webhook).

### Parâmetros de rota

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `hookId` | string · **obrigatório** | `id` da assinatura. |

### Exemplo

```bash
curl -X DELETE "https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f", {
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
    "https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Resposta `200`

```json
{
  "ok": true
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `404` | [`webhook_not_found`](/errors#webhook_not_found) | Não há assinatura com esse ID visível para esta chave. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Reenviar entregas com falha {#replay-webhook}

<p class="endpoint"><span class="method post">POST</span><code>/v1/webhooks/{hookId}/replay</code><span class="scope">Permissão: <code>webhooks:write</code></span></p>

Recoloca na fila até 100 entregas com falha desta assinatura, das mais antigas para as mais novas. Não cria eventos novos: mantêm o ID, então seu servidor pode descartar duplicados.

### Parâmetros de rota

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `hookId` | string · **obrigatório** | `id` da assinatura. |

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `limit` | integer · opcional | Máximo de entregas, até 100. |
| `sync_id` | string · opcional | Só as entregas de uma sincronização de histórico. |

### Exemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f/replay" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "limit": 100
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f/replay", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "limit": 100
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f/replay",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "limit": 100
    },
)
print(response.status_code, response.json())
```

### Resposta `202`

```json
{
  "replayed": 2,
  "outbox_ids": [
    "a4c1e7f0-…",
    "b9d2f3a1-…"
  ]
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `404` | [`webhook_not_found`](/errors#webhook_not_found) | Não há assinatura com esse ID visível para esta chave. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Reenviar o histórico {#start-history-replay}

<p class="endpoint"><span class="method post">POST</span><code>/v1/webhooks/{hookId}/history-replays</code><span class="scope">Permissão: <code>webhooks:write</code></span></p>

Reenvia para esta assinatura as mensagens (`history`) ou contatos (`contacts`) importados do app WhatsApp Business de um número. Serve para carregar um CRM novo.

### Parâmetros de rota

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `hookId` | string · **obrigatório** | `id` da assinatura. |

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `phone_id` | string · **obrigatório** | ID do número no Easyhook (UUID). `GET /v1/senders` não o devolve: pegue em `scope.ref` de um webhook com escopo `phone` ou no portal. |
| `replay_type` | string · opcional | `history` (padrão) ou `contacts`. |
| `max_events` | integer · opcional | De 1 a 100.000. |

### Exemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f/history-replays" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "phone_id": "7a1c9e40-2b6d-4f8a-9c3e-5d1b0a7f6e21",
    "replay_type": "history"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f/history-replays", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "phone_id": "7a1c9e40-2b6d-4f8a-9c3e-5d1b0a7f6e21",
    "replay_type": "history"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f/history-replays",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "phone_id": "7a1c9e40-2b6d-4f8a-9c3e-5d1b0a7f6e21",
        "replay_type": "history"
    },
)
print(response.status_code, response.json())
```

### Resposta `202`

```json
{
  "replay": {
    "id": "c3e8a1f2-5b4d-4c7e-9a0f-1d2b3c4e5f60",
    "status": "queued",
    "replay_type": "history",
    "event_count": 0,
    "batch_count": 0,
    "max_events": null,
    "last_error": null,
    "created_at": "2027-01-09T12:00:00.000Z",
    "updated_at": "2027-01-09T12:00:00.000Z",
    "completed_at": null
  }
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `404` | [`webhook_not_found`](/errors#webhook_not_found) | Não há assinatura com esse ID visível para esta chave. |
| `404` | [`phone_not_found`](/errors#phone_not_found) | Esse número não está conectado à sua organização. Liste os seus com `GET /v1/senders`. |
| `400` | [`invalid_replay_type`](/errors#invalid_replay_type) | `replay_type` deve ser `history` ou `contacts`. |
| `400` | [`invalid_max_events`](/errors#invalid_max_events) | `max_events` deve estar entre 1 e 100.000. |
| `400` | [`sync_replay_scope_mismatch`](/errors#sync_replay_scope_mismatch) | A assinatura não cobre esse número ou esse tipo de evento. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Consultar um reenvio de histórico {#get-history-replay}

<p class="endpoint"><span class="method get">GET</span><code>/v1/webhooks/{hookId}/history-replays/{replayId}</code><span class="scope">Permissão: <code>webhooks:read</code></span></p>

Devolve o andamento: `status`, eventos e lotes enviados e o último erro.

### Parâmetros de rota

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `hookId` | string · **obrigatório** | `id` da assinatura. |
| `replayId` | string · **obrigatório** | `replay.id`. |

### Exemplo

```bash
curl "https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f/history-replays/c3e8a1f2-5b4d-4c7e-9a0f-1d2b3c4e5f60" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f/history-replays/c3e8a1f2-5b4d-4c7e-9a0f-1d2b3c4e5f60", {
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
    "https://api.easyhook.dev/v1/webhooks/15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f/history-replays/c3e8a1f2-5b4d-4c7e-9a0f-1d2b3c4e5f60",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Resposta `200`

```json
{
  "replay": {
    "id": "c3e8a1f2-5b4d-4c7e-9a0f-1d2b3c4e5f60",
    "status": "completed",
    "replay_type": "history",
    "event_count": 1840,
    "batch_count": 19,
    "max_events": null,
    "last_error": null,
    "created_at": "2027-01-09T12:00:00.000Z",
    "updated_at": "2027-01-09T12:04:10.000Z",
    "completed_at": "2027-01-09T12:04:10.000Z"
  }
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `404` | [`webhook_not_found`](/errors#webhook_not_found) | Não há assinatura com esse ID visível para esta chave. |
| `404` | [`history_replay_not_found`](/errors#history_replay_not_found) | Não há reenvio com esse ID para esta assinatura. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

# Conta e remetentes

Um remetente é cada número ou canal conectado à sua organização: um número de WhatsApp, uma página do Messenger, uma caixa do Gmail. O `account_id` ou o número dele é o que você envia em `from`.

## Testar a chave {#get-me}

<p class="endpoint"><span class="method get">GET</span><code>/v1/me</code><span class="scope">Permissão: qualquer chave válida</span></p>

Devolve a organização, o ID e as permissões da chave. Se a chave estiver limitada a alguns remetentes, inclui `allowed_numbers` e `allowed_channel_ids`. Não é cobrado.

### Exemplo

```bash
curl "https://api.easyhook.dev/v1/me" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/me", {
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
    "https://api.easyhook.dev/v1/me",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Resposta `200`

```json
{
  "ok": true,
  "tenant_id": "00000000-0000-4000-8000-000000000001",
  "api_key_id": "a1b2c3d4-0000-4000-8000-00000000000a",
  "scopes": [
    "messages:read",
    "messages:write",
    "webhooks:read",
    "webhooks:write"
  ]
}
```

## Listar remetentes {#list-senders}

<p class="endpoint"><span class="method get">GET</span><code>/v1/senders</code><span class="scope">Permissão: qualquer chave válida</span></p>

Devolve os números e canais que esta chave pode usar, com a saúde de cada um. No WhatsApp, `account_id` é o Phone Number ID da Meta e `address` é o número; os dois servem como `from`.

### Exemplo

```bash
curl "https://api.easyhook.dev/v1/senders" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/senders", {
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
    "https://api.easyhook.dev/v1/senders",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Resposta `200`

```json
{
  "senders": [
    {
      "provider": "whatsapp",
      "account_id": "109876543210987",
      "name": "Ventas",
      "address": "15550100002",
      "health": {
        "status": "connected",
        "action_required": false,
        "checked_at": "2027-01-09T09:00:00.000Z",
        "code": null,
        "message": null
      }
    },
    {
      "provider": "gmail",
      "account_id": "ventas@example.com",
      "name": "ventas@example.com",
      "address": null,
      "health": {
        "status": "connected",
        "action_required": false,
        "checked_at": "2027-01-09T09:00:00.000Z",
        "code": null,
        "message": null
      }
    }
  ]
}
```

## Consultar a saúde de um remetente {#sender-health}

<p class="endpoint"><span class="method get">GET</span><code>/v1/senders/{accountId}/health</code><span class="scope">Permissão: qualquer chave válida</span></p>

Devolve o último estado conhecido: `connected`, `unreachable`, `reauthorization_required` ou `unknown`. Com `reauthorization_required`, `action_required` é `true`: é preciso reconectar no portal. É informativo: não confirma entregas.

### Parâmetros de rota

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `accountId` | string · **obrigatório** | `account_id` de `GET /v1/senders`. No WhatsApp o número também serve. |

### Exemplo

```bash
curl "https://api.easyhook.dev/v1/senders/15550100002/health" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/senders/15550100002/health", {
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
    "https://api.easyhook.dev/v1/senders/15550100002/health",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Resposta `200`

```json
{
  "provider": "whatsapp",
  "account_id": "109876543210987",
  "name": "Ventas",
  "address": "15550100002",
  "health": {
    "status": "connected",
    "action_required": false,
    "checked_at": "2027-01-09T09:00:00.000Z",
    "code": null,
    "message": null
  }
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `404` | [`sender_not_found`](/errors#sender_not_found) | Não há remetente com esse `account_id` na sua organização. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Desconectar um remetente {#disconnect-sender}

<p class="endpoint"><span class="method delete">DELETE</span><code>/v1/senders/{accountId}</code><span class="scope">Permissão: <code>onboarding:write</code></span></p>

Desconecta o número ou canal da sua organização. As mensagens guardadas não são apagadas. Se já estava desconectado, responde `already_disconnected: true`.

- Sem `onboarding:write`, esta rota responde `401 missing_required_scope`. Chaves antigas com `messages:write` continuam funcionando.

### Parâmetros de rota

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `accountId` | string · **obrigatório** | `account_id` de `GET /v1/senders`. No WhatsApp o número também serve. |

### Exemplo

```bash
curl -X DELETE "https://api.easyhook.dev/v1/senders/1784140173180435" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/senders/1784140173180435", {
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
    "https://api.easyhook.dev/v1/senders/1784140173180435",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Resposta `200`

```json
{
  "ok": true,
  "provider": "messenger",
  "account_id": "1784140173180435",
  "disconnected": true,
  "secret_removed": true
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `409` | [`ambiguous_sender`](/errors#ambiguous_sender) | O mesmo `from` existe em vários canais. Repita com `channel` usando um de `available_channels`. |
| `502` | [`channel_disconnect_failed`](/errors#channel_disconnect_failed) | Não foi possível desconectar o canal. Tente de novo. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Salvar o nome de um contato {#upsert-contact}

<p class="endpoint"><span class="method put">PUT</span><code>/v1/contacts</code><span class="scope">Permissão: <code>messages:write</code></span></p>

Cria ou atualiza o nome de um contato do WhatsApp no Easyhook. Uma mudança emite `contact.updated`; repetir o mesmo valor não faz nada. A Meta não permite escrever na agenda do app WhatsApp Business: `target: "provider"` responde `422 provider_contact_write_unsupported`.

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `from` | string · **obrigatório** | Número de WhatsApp da sua organização. |
| `contact` | string · **obrigatório** | Telefone ou BSUID do contato. |
| `target` | string · **obrigatório** | `easyhook`. |
| `full_name` | string · opcional | Nome completo, até 200 caracteres. Envie este, `preferred_name` ou os dois. |
| `preferred_name` | string · opcional | Como prefere ser chamado. |

### Exemplo

```bash
curl -X PUT "https://api.easyhook.dev/v1/contacts" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Idempotency-Key: crm-contacto-15550100003-v2" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "contact": "15550100003",
    "target": "easyhook",
    "full_name": "Ana García",
    "preferred_name": "Ana"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/contacts", {
  method: "PUT",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Idempotency-Key": "crm-contacto-15550100003-v2",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "15550100002",
    "contact": "15550100003",
    "target": "easyhook",
    "full_name": "Ana García",
    "preferred_name": "Ana"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.put(
    "https://api.easyhook.dev/v1/contacts",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}", "Idempotency-Key": "crm-contacto-15550100003-v2"},
    json={
        "from": "15550100002",
        "contact": "15550100003",
        "target": "easyhook",
        "full_name": "Ana García",
        "preferred_name": "Ana"
    },
)
print(response.status_code, response.json())
```

### Resposta `200`

```json
{
  "ok": true,
  "changed": true,
  "target": "easyhook",
  "provider_contact_book_updated": false,
  "account": {
    "id": "109876543210987",
    "phone": "15550100002"
  },
  "contact": {
    "id": "15550100003",
    "phone": "15550100003",
    "user_id": null,
    "full_name": "Ana García",
    "preferred_name": "Ana",
    "name": "Ana",
    "updated_at": "2027-01-09T18:30:00.000Z"
  }
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `400` | [`invalid_target`](/errors#invalid_target) | `target` deve ser `easyhook` ou `provider`. |
| `400` | [`contact_name_too_long`](/errors#contact_name_too_long) | O nome passa de 200 caracteres. |
| `422` | [`provider_contact_write_unsupported`](/errors#provider_contact_write_unsupported) | A Meta não permite escrever na agenda do app WhatsApp Business. Use `target: "easyhook"`. |
| `404` | [`phone_not_found`](/errors#phone_not_found) | Esse número não está conectado à sua organização. Liste os seus com `GET /v1/senders`. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

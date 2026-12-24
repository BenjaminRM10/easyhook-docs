# Flows

Um Flow é um formulário de várias telas dentro do WhatsApp: pesquisas, agendamentos, cadastro. Fica na conta do WhatsApp Business. Para mandar a um cliente use [Enviar um Flow](/reference/messages#send-flow). Cada resposta é guardada e chega por webhook como `flow.submitted`.

## Listar Flows {#list-flows}

<p class="endpoint"><span class="method get">GET</span><code>/v1/flows</code><span class="scope">Permissão: <code>flows:read</code></span></p>

Devolve os Flows da conta do WhatsApp Business de `from`.

### Parâmetros de consulta

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `from` | string · **obrigatório** | Número de WhatsApp da sua organização. `phone_id` ou `waba_id` também funcionam. |

### Exemplo

```bash
curl "https://api.easyhook.dev/v1/flows?from=15550100002" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/flows?from=15550100002", {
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
    "https://api.easyhook.dev/v1/flows?from=15550100002",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Resposta `200`

```json
{
  "flows": [
    {
      "id": "9b7c2f0e-1d4a-4c55-8e2b-6a3f1c9d0e72",
      "flow_id": "1187654321098765",
      "name": "encuesta_servicio",
      "status": "PUBLISHED",
      "categories": [
        "SURVEY"
      ],
      "data": {},
      "synced_at": "2027-01-08T15:00:00.000Z",
      "created_at": "2027-01-02T18:00:00.000Z",
      "updated_at": "2027-01-08T15:00:00.000Z"
    }
  ]
}
```

`id` é local; `flow_id` é o ID da Meta.

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `404` | [`phone_not_found`](/errors#phone_not_found) | Esse número não está conectado à sua organização. Liste os seus com `GET /v1/senders`. |
| `404` | [`waba_not_found`](/errors#waba_not_found) | Essa conta do WhatsApp Business não é da sua organização. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Sincronizar com a Meta {#sync-flows}

<p class="endpoint"><span class="method post">POST</span><code>/v1/flows/sync</code><span class="scope">Permissão: <code>flows:write</code></span></p>

Traz da Meta os Flows da conta e atualiza as cópias locais.

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `from` | string · **obrigatório** | Número de WhatsApp da sua organização. `phone_id` ou `waba_id` também funcionam. |

### Exemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/flows/sync" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/flows/sync", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "15550100002"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/flows/sync",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "15550100002"
    },
)
print(response.status_code, response.json())
```

### Resposta `200`

```json
{
  "ok": true,
  "count": 2
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `404` | [`phone_not_found`](/errors#phone_not_found) | Esse número não está conectado à sua organização. Liste os seus com `GET /v1/senders`. |
| `404` | [`waba_not_found`](/errors#waba_not_found) | Essa conta do WhatsApp Business não é da sua organização. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Criar um Flow {#create-flow}

<p class="endpoint"><span class="method post">POST</span><code>/v1/flows</code><span class="scope">Permissão: <code>flows:write</code></span></p>

Cria o Flow na Meta como rascunho (`DRAFT`). [Publique](#publish-flow) antes de enviar.

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `from` | string · **obrigatório** | Número de WhatsApp da sua organização. `phone_id` ou `waba_id` também funcionam. |
| `name` | string · **obrigatório** | Nome do Flow na Meta. |
| `categories` | array · **obrigatório** | Categorias da Meta: `SIGN_UP`, `SIGN_IN`, `APPOINTMENT_BOOKING`, `LEAD_GENERATION`, `CONTACT_US`, `CUSTOMER_SUPPORT`, `SURVEY` ou `OTHER`. |
| `flow_json` | object · opcional | Definição do Flow (telas e campos) no formato da Meta. |
| `endpoint_uri` | string · opcional | URL de troca de dados, só se o Flow consulta o seu servidor. |

### Exemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/flows" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "name": "encuesta_servicio",
    "categories": [
      "SURVEY"
    ]
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/flows", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "15550100002",
    "name": "encuesta_servicio",
    "categories": [
      "SURVEY"
    ]
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/flows",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "15550100002",
        "name": "encuesta_servicio",
        "categories": [
            "SURVEY"
        ]
    },
)
print(response.status_code, response.json())
```

### Resposta `201`

```json
{
  "ok": true,
  "flow_id": "1187654321098765",
  "status": "DRAFT"
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `404` | [`waba_not_found`](/errors#waba_not_found) | Essa conta do WhatsApp Business não é da sua organização. |
| `502` | [`meta_flow_create_failed`](/errors#meta_flow_create_failed) | A Meta recusou a criação do Flow; `meta` traz o detalhe. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Publicar um Flow {#publish-flow}

<p class="endpoint"><span class="method post">POST</span><code>/v1/flows/{flowId}/publish</code><span class="scope">Permissão: <code>flows:write</code></span></p>

Publica o Flow na Meta. Um Flow publicado não pode mais ser editado nem apagado.

### Parâmetros de rota

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `flowId` | string · **obrigatório** | `id` local que [Listar Flows](#list-flows) devolve. |

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `from` | string · **obrigatório** | Número de WhatsApp da sua organização. `phone_id` ou `waba_id` também funcionam. |

### Exemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/flows/9b7c2f0e-1d4a-4c55-8e2b-6a3f1c9d0e72/publish" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/flows/9b7c2f0e-1d4a-4c55-8e2b-6a3f1c9d0e72/publish", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "15550100002"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/flows/9b7c2f0e-1d4a-4c55-8e2b-6a3f1c9d0e72/publish",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "15550100002"
    },
)
print(response.status_code, response.json())
```

### Resposta `200`

```json
{
  "ok": true,
  "flow_id": "1187654321098765",
  "published": true
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `404` | [`flow_not_found`](/errors#flow_not_found) | Não há Flow com esse ID na conta de `from`. |
| `502` | [`meta_flow_publish_failed`](/errors#meta_flow_publish_failed) | A Meta recusou a publicação; `meta` traz o detalhe (por exemplo, erros do JSON). |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Apagar um Flow {#delete-flow}

<p class="endpoint"><span class="method delete">DELETE</span><code>/v1/flows/{flowId}</code><span class="scope">Permissão: <code>flows:write</code></span></p>

Apaga um Flow em rascunho na Meta e no Easyhook. A Meta não permite apagar os publicados.

### Parâmetros de rota

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `flowId` | string · **obrigatório** | `id` local que [Listar Flows](#list-flows) devolve. |

### Parâmetros de consulta

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `from` | string · **obrigatório** | Número de WhatsApp da sua organização. `phone_id` ou `waba_id` também funcionam. |

### Exemplo

```bash
curl -X DELETE "https://api.easyhook.dev/v1/flows/9b7c2f0e-1d4a-4c55-8e2b-6a3f1c9d0e72?from=15550100002" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/flows/9b7c2f0e-1d4a-4c55-8e2b-6a3f1c9d0e72?from=15550100002", {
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
    "https://api.easyhook.dev/v1/flows/9b7c2f0e-1d4a-4c55-8e2b-6a3f1c9d0e72?from=15550100002",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Resposta `200`

```json
{
  "ok": true,
  "flow_id": "1187654321098765",
  "deleted": true,
  "local_deleted": true
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `404` | [`flow_not_found`](/errors#flow_not_found) | Não há Flow com esse ID na conta de `from`. |
| `409` | [`flow_delete_only_draft`](/errors#flow_delete_only_draft) | A Meta só permite apagar Flows em rascunho. |
| `502` | [`meta_flow_delete_failed`](/errors#meta_flow_delete_failed) | A Meta recusou a exclusão; `meta` traz o detalhe. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Listar respostas {#list-flow-submissions}

<p class="endpoint"><span class="method get">GET</span><code>/v1/flows/{flowId}/submissions</code><span class="scope">Permissão: <code>flows:read</code></span></p>

Devolve as respostas guardadas de um Flow. `flow_token` é o que você mandou no envio.

### Parâmetros de rota

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `flowId` | string · **obrigatório** | `id` local que [Listar Flows](#list-flows) devolve. |

### Parâmetros de consulta

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `from` | string · **obrigatório** | Número de WhatsApp da sua organização. `phone_id` ou `waba_id` também funcionam. |

### Exemplo

```bash
curl "https://api.easyhook.dev/v1/flows/9b7c2f0e-1d4a-4c55-8e2b-6a3f1c9d0e72/submissions?from=15550100002" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/flows/9b7c2f0e-1d4a-4c55-8e2b-6a3f1c9d0e72/submissions?from=15550100002", {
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
    "https://api.easyhook.dev/v1/flows/9b7c2f0e-1d4a-4c55-8e2b-6a3f1c9d0e72/submissions?from=15550100002",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Resposta `200`

```json
{
  "submissions": [
    {
      "id": "5d3e9a71-2c4b-4e8f-a1d6-7b0c9e2f4a13",
      "flow_token": "pedido-A-1024",
      "contact_wa_id": "15550100003",
      "action": "complete",
      "screen": "GRACIAS",
      "data": {
        "calificacion": "5"
      },
      "created_at": "2027-01-08T20:00:00.000Z"
    }
  ]
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `404` | [`phone_not_found`](/errors#phone_not_found) | Esse número não está conectado à sua organização. Liste os seus com `GET /v1/senders`. |
| `404` | [`flow_not_found`](/errors#flow_not_found) | Não há Flow com esse ID na conta de `from`. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

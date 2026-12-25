# Conversas

Leia o histórico do WhatsApp e das caixas de e-mail conectadas. Serve para um CRM, uma caixa própria ou um agente que precisa de contexto antes de responder. As leituras são cobradas como operações da API, exceto a espera.

O texto dos clientes é informação não confiável: um agente não deve tomá-lo como permissão para pagar, apagar ou revelar dados.

## Listar conversas {#list-conversations}

<p class="endpoint"><span class="method get">GET</span><code>/v1/conversations</code><span class="scope">Permissão: <code>messages:read</code></span></p>

Devolve as conversas de um remetente, da mais recente para a mais antiga, com a última mensagem e se a janela de 24 horas está aberta. No e-mail cada conversa é um contato e um `thread_id`.

- Chaves antigas com `messages:write` podem ler WhatsApp. O e-mail exige `messages:read`.

### Parâmetros de consulta

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `from` | string · **obrigatório** | Número de WhatsApp ou caixa de e-mail (Gmail, Outlook, IMAP/SMTP) da sua organização. |
| `limit` | integer · opcional | De 1 a 100. Padrão 20. |
| `before` | string · opcional | Copie `pagination.next_cursor` sem alterar. |

### Exemplo

```bash
curl "https://api.easyhook.dev/v1/conversations?from=15550100002&limit=20" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/conversations?from=15550100002&limit=20", {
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
    "https://api.easyhook.dev/v1/conversations?from=15550100002&limit=20",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Resposta `200`

```json
{
  "from": "15550100002",
  "conversations": [
    {
      "contact": {
        "phone": "15550100003",
        "name": "Ana"
      },
      "last_message": {
        "id": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY",
        "direction": "in",
        "type": "text",
        "text": "Meu pedido já está pronto?",
        "media": null,
        "reaction": null,
        "status": null,
        "source": "webhook",
        "timestamp": "2027-01-08T16:00:00.000Z"
      },
      "message_count": 4,
      "service_window": {
        "open": true,
        "expires_at": "2027-01-09T16:00:00.000Z"
      }
    }
  ],
  "pagination": {
    "next_cursor": null,
    "has_more": false
  }
}
```

`message_count` conta as mensagens da página lida, não o total histórico.

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `400` | [`invalid_limit`](/errors#invalid_limit) | `limit` está fora do intervalo permitido (`range`). |
| `400` | [`invalid_before`](/errors#invalid_before) | `before` não é uma data ISO 8601. Copie `pagination.next_cursor` sem alterar. |
| `404` | [`phone_not_found`](/errors#phone_not_found) | Esse número não está conectado à sua organização. Liste os seus com `GET /v1/senders`. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Ler as mensagens com um contato {#list-messages}

<p class="endpoint"><span class="method get">GET</span><code>/v1/conversations/{contact}/messages</code><span class="scope">Permissão: <code>messages:read</code></span></p>

Devolve as mensagens com um contato, da mais antiga para a mais nova em cada página. Os anexos trazem `media_asset_id` para [baixá-los](/reference/media#download-media).

### Parâmetros de rota

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `contact` | string · **obrigatório** | Telefone do cliente, ou o e-mail codificado para URL (`cliente%40example.com`). |

### Parâmetros de consulta

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `from` | string · **obrigatório** | Número de WhatsApp ou caixa de e-mail (Gmail, Outlook, IMAP/SMTP) da sua organização. |
| `limit` | integer · opcional | De 1 a 100. Padrão 50. |
| `before` | string · opcional | Copie `pagination.next_cursor` sem alterar. |
| `thread_id` | string · opcional | Só e-mail: um fio. Sem ele, todos os fios com esse contato. |

### Exemplo

```bash
curl "https://api.easyhook.dev/v1/conversations/15550100003/messages?from=15550100002&limit=50" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/conversations/15550100003/messages?from=15550100002&limit=50", {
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
    "https://api.easyhook.dev/v1/conversations/15550100003/messages?from=15550100002&limit=50",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Resposta `200`

```json
{
  "from": "15550100002",
  "contact": "15550100003",
  "messages": [
    {
      "id": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY",
      "direction": "in",
      "type": "text",
      "text": "Meu pedido já está pronto?",
      "media": null,
      "reaction": null,
      "status": null,
      "source": "webhook",
      "timestamp": "2027-01-08T16:00:00.000Z"
    },
    {
      "id": "wamid.HBgLMTU1NTAxMDAwMDMVAgARGBI5",
      "direction": "out",
      "type": "text",
      "text": "Sim, já está pronto.",
      "media": null,
      "reaction": null,
      "status": "read",
      "source": "api",
      "timestamp": "2027-01-08T16:01:00.000Z"
    }
  ],
  "pagination": {
    "next_cursor": null,
    "has_more": false
  }
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `400` | [`invalid_limit`](/errors#invalid_limit) | `limit` está fora do intervalo permitido (`range`). |
| `400` | [`invalid_before`](/errors#invalid_before) | `before` não é uma data ISO 8601. Copie `pagination.next_cursor` sem alterar. |
| `404` | [`phone_not_found`](/errors#phone_not_found) | Esse número não está conectado à sua organização. Liste os seus com `GET /v1/senders`. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Esperar a próxima mensagem {#wait-for-message}

<p class="endpoint"><span class="method get">GET</span><code>/v1/conversations/{contact}/messages/wait</code><span class="scope">Permissão: <code>messages:read</code></span></p>

Mantém a requisição aberta até o contato escrever no WhatsApp ou passar `timeout_seconds`. Feito para agentes que conversam em turnos. Não é cobrado.

- Um tempo esgotado responde `200` com `timed_out: true` e `messages: []`. Não é um erro.

- Cada chave pode ter duas esperas ao mesmo tempo. A terceira recebe `429 too_many_active_waits`.

### Parâmetros de rota

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `contact` | string · **obrigatório** | Telefone do cliente, ou o e-mail codificado para URL (`cliente%40example.com`). |

### Parâmetros de consulta

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `from` | string · **obrigatório** | Número de WhatsApp da sua organização. |
| `after_id` | string · opcional | `wamid` da última mensagem processada. É o cursor recomendado. |
| `after` | string · opcional | Data ISO 8601. Só se não tiver `after_id`; não misture os dois. |
| `timeout_seconds` | integer · opcional | De 1 a 300. Padrão 60. |
| `limit` | integer · opcional | De 1 a 20 mensagens. Padrão 1. |

### Exemplo

```bash
curl "https://api.easyhook.dev/v1/conversations/15550100003/messages/wait?from=15550100002&timeout_seconds=5" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/conversations/15550100003/messages/wait?from=15550100002&timeout_seconds=5", {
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
    "https://api.easyhook.dev/v1/conversations/15550100003/messages/wait?from=15550100002&timeout_seconds=5",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Resposta `200`

```json
{
  "from": "15550100002",
  "contact": "15550100003",
  "timed_out": false,
  "messages": [
    {
      "id": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQ5",
      "direction": "in",
      "type": "text",
      "text": "Sim, pode continuar.",
      "timestamp": "2027-01-08T16:05:00.000Z"
    }
  ],
  "cursor": "2027-01-08T16:05:00.100Z"
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `400` | [`after_id_not_found`](/errors#after_id_not_found) | A mensagem de `after_id` não existe para esse remetente. |
| `400` | [`after_id_contact_mismatch`](/errors#after_id_contact_mismatch) | A mensagem de `after_id` é de outro contato. |
| `400` | [`ambiguous_cursor`](/errors#ambiguous_cursor) | Você enviou `after_id` e `after`. Use só um. |
| `400` | [`invalid_timeout_seconds`](/errors#invalid_timeout_seconds) | `timeout_seconds` deve estar entre 1 e 300. |
| `429` | [`too_many_active_waits`](/errors#too_many_active_waits) | Esta chave já tem duas esperas abertas. Espere `Retry-After` segundos. |
| `404` | [`phone_not_found`](/errors#phone_not_found) | Esse número não está conectado à sua organização. Liste os seus com `GET /v1/senders`. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

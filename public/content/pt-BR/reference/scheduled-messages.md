# Envios agendados

Para agendar, envie `at` em [Enviar um texto](/reference/messages#send-text), [mídia](/reference/messages#send-media) ou [um modelo](/reference/messages#send-template). A API responde `202` com `scheduled_message.id`. Com esse ID você consulta ou cancela. O passo a passo está em [Agendar envios](/guides/scheduling).

## Consultar um envio agendado {#get-scheduled-message}

<p class="endpoint"><span class="method get">GET</span><code>/v1/scheduled-messages/{scheduledMessageId}</code><span class="scope">Permissão: <code>messages:read</code></span></p>

Devolve o status do envio: `scheduled`, `processing`, `sent`, `failed` ou `cancelled`. Um envio vencido fica `failed` com `error.code: "scheduled_message_expired"`. Depois de enviado, `message_id` traz o `wamid` e `provider_status` acompanha a entrega.

- Se falhou, `error.fallback_allowed: true` indica que é seguro mandar um modelo no lugar. Com `delivery_state: "unknown"` não faça: a mensagem pode ter chegado.

- Chaves antigas com `messages:write` também podem consultar.

### Parâmetros de rota

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `scheduledMessageId` | string · **obrigatório** | `scheduled_message.id` devolvido pelo envio. |

### Exemplo

```bash
curl "https://api.easyhook.dev/v1/scheduled-messages/8d4f2b6a-3e1c-4a7d-9f50-6c2b8e1a0d37" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/scheduled-messages/8d4f2b6a-3e1c-4a7d-9f50-6c2b8e1a0d37", {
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
    "https://api.easyhook.dev/v1/scheduled-messages/8d4f2b6a-3e1c-4a7d-9f50-6c2b8e1a0d37",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Resposta `200`

```json
{
  "scheduled_message": {
    "id": "8d4f2b6a-3e1c-4a7d-9f50-6c2b8e1a0d37",
    "client_reference": "recordatorio-cita-311",
    "kind": "whatsapp_template",
    "status": "sent",
    "scheduled_at": "2027-01-09T15:00:00.000Z",
    "expires_at": "2027-01-09T15:30:00.000Z",
    "attempt_count": 0,
    "message_id": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY",
    "provider_status": "delivered",
    "provider_status_at": "2027-01-09T15:00:03.000Z",
    "sent_at": "2027-01-09T15:00:01.000Z",
    "created_at": "2027-01-08T18:00:00.000Z",
    "updated_at": "2027-01-09T15:00:03.000Z"
  }
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `404` | [`scheduled_message_not_found`](/errors#scheduled_message_not_found) | Não há envio agendado com esse ID na sua organização. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Cancelar um envio agendado {#cancel-scheduled-message}

<p class="endpoint"><span class="method delete">DELETE</span><code>/v1/scheduled-messages/{scheduledMessageId}</code><span class="scope">Permissão: <code>messages:write</code></span></p>

Cancela um envio ainda em `scheduled`. Depois que o processamento começa, não dá mais.

### Parâmetros de rota

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `scheduledMessageId` | string · **obrigatório** | `scheduled_message.id` devolvido pelo envio. |

### Exemplo

```bash
curl -X DELETE "https://api.easyhook.dev/v1/scheduled-messages/8d4f2b6a-3e1c-4a7d-9f50-6c2b8e1a0d37" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/scheduled-messages/8d4f2b6a-3e1c-4a7d-9f50-6c2b8e1a0d37", {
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
    "https://api.easyhook.dev/v1/scheduled-messages/8d4f2b6a-3e1c-4a7d-9f50-6c2b8e1a0d37",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Resposta `200`

```json
{
  "ok": true,
  "scheduled_message": {
    "id": "8d4f2b6a-3e1c-4a7d-9f50-6c2b8e1a0d37",
    "status": "cancelled"
  }
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `404` | [`scheduled_message_not_found`](/errors#scheduled_message_not_found) | Não há envio agendado com esse ID na sua organização. |
| `409` | [`scheduled_message_not_cancellable`](/errors#scheduled_message_not_cancellable) | O envio já começou, foi enviado, falhou ou foi cancelado. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

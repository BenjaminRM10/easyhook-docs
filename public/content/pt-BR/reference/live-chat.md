# Live Chat

Live Chat é o chat do Easyhook para o seu site ou app. O navegador nunca usa sua chave de API: cria uma sessão com a chave pública do widget (`eh_chat_pk_…`) e um token do Turnstile, e depois usa o `access_token` dessa sessão. A configuração do widget está em [Live Chat](/live-chat).

As duas primeiras rotas são para o seu servidor, com chave de API. O navegador chama as demais.

## Criar um token de identidade {#create-identity-token}

<p class="endpoint"><span class="method post">POST</span><code>/v1/live-chat/identity-tokens</code><span class="scope">Permissão: <code>messages:write</code></span></p>

No seu servidor, assina a identidade de um usuário já logado no seu app. O token dura 5 minutos; passe para [Criar uma sessão](#create-session) como `identity_token`.

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `widget_id` | string · **obrigatório** | ID do widget no portal. |
| `external_user_id` | string · **obrigatório** | ID do usuário no seu sistema. |
| `display_name` | string · opcional | Nome que os agentes veem. |
| `email` | string · opcional | E-mail do usuário. |
| `roles` | array · opcional | Rótulos seus, por exemplo `["comprador"]`. O Easyhook não os interpreta. |
| `metadata` | object · opcional | Dados extras para o Inbox. |

### Exemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/live-chat/identity-tokens" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "widget_id": "2d7e9f10-3a4b-4c5d-8e6f-7a8b9c0d1e2f",
    "external_user_id": "usr_42",
    "display_name": "Ada",
    "roles": [
      "comprador"
    ]
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/live-chat/identity-tokens", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "widget_id": "2d7e9f10-3a4b-4c5d-8e6f-7a8b9c0d1e2f",
    "external_user_id": "usr_42",
    "display_name": "Ada",
    "roles": [
      "comprador"
    ]
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/live-chat/identity-tokens",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "widget_id": "2d7e9f10-3a4b-4c5d-8e6f-7a8b9c0d1e2f",
        "external_user_id": "usr_42",
        "display_name": "Ada",
        "roles": [
            "comprador"
        ]
    },
)
print(response.status_code, response.json())
```

### Resposta `201`

```json
{
  "identity_token": "eh_chat_id_eyJhbGciOi…",
  "expires_in": 300
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `404` | [`live_chat_widget_not_found`](/errors#live_chat_widget_not_found) | Não há widget ativo com esse `widget_id` na sua organização. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Criar uma conversa do app {#create-app-conversation}

<p class="endpoint"><span class="method post">POST</span><code>/v1/live-chat/app/conversations</code><span class="scope">Permissão: <code>messages:write</code></span></p>

No seu servidor, cria uma conversa direta ou um grupo entre usuários do seu app.

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `widget_id` | string · **obrigatório** | ID do widget. |
| `from` | string · **obrigatório** | `external_user_id` de quem cria. |
| `kind` | string · **obrigatório** | `direct` ou `group`. |
| `members` | array · **obrigatório** | `external_user_id` dos outros membros. |
| `title` | string · opcional | Nome do grupo. |

### Exemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/live-chat/app/conversations" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "widget_id": "2d7e9f10-3a4b-4c5d-8e6f-7a8b9c0d1e2f",
    "from": "usr_42",
    "kind": "direct",
    "members": [
      "usr_77"
    ]
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/live-chat/app/conversations", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "widget_id": "2d7e9f10-3a4b-4c5d-8e6f-7a8b9c0d1e2f",
    "from": "usr_42",
    "kind": "direct",
    "members": [
      "usr_77"
    ]
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/live-chat/app/conversations",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "widget_id": "2d7e9f10-3a4b-4c5d-8e6f-7a8b9c0d1e2f",
        "from": "usr_42",
        "kind": "direct",
        "members": [
            "usr_77"
        ]
    },
)
print(response.status_code, response.json())
```

### Resposta `201`

```json
{
  "id": "ehconv_4k2m9q7x1p3v8w5z",
  "kind": "direct",
  "title": null,
  "members": [
    "usr_42",
    "usr_77"
  ],
  "updated_at": "2027-01-09T18:00:00.000Z"
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `404` | [`live_chat_widget_not_found`](/errors#live_chat_widget_not_found) | Não há widget ativo com esse `widget_id` na sua organização. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Criar uma sessão {#create-session}

<p class="endpoint"><span class="method post">POST</span><code>/v1/live-chat/sessions</code><span class="scope">Permissão: chave pública do widget e <code>Origin</code></span></p>

O navegador abre uma sessão de visitante. Devolve um `access_token` de 15 minutos, um `refresh_token` de uso único e o `conversation_id`. Sem `identity_token`, o Easyhook cria um visitante anônimo novo.

- O `Origin` deve estar na lista de origens do widget.

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `public_key` | string · **obrigatório** | Chave pública do widget (`eh_chat_pk_…`). |
| `turnstile_token` | string · **obrigatório** | Resposta do Cloudflare Turnstile. |
| `identity_token` | string · opcional | De [Criar um token de identidade](#create-identity-token), para usuários logados. |
| `display_name` | string · opcional | Nome do visitante. |
| `email` | string · opcional | E-mail do visitante. |

### Exemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/live-chat/sessions" \
  -H "Origin: https://tienda.example.com" \
  -H "Content-Type: application/json" \
  -d '{
    "public_key": "eh_chat_pk_Q2xpZW50ZTQy_vB3kR8mN1pX6sT9wY2zA5cD7",
    "turnstile_token": "TURNSTILE_RESPONSE",
    "display_name": "Ada"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/live-chat/sessions", {
  method: "POST",
  headers: {
    "Origin": "https://tienda.example.com",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "public_key": "eh_chat_pk_Q2xpZW50ZTQy_vB3kR8mN1pX6sT9wY2zA5cD7",
    "turnstile_token": "TURNSTILE_RESPONSE",
    "display_name": "Ada"
  }),
});
console.log(response.status, await response.json());
```

```python
import requests

response = requests.post(
    "https://api.easyhook.dev/v1/live-chat/sessions",
    headers={"Origin": "https://tienda.example.com"},
    json={
        "public_key": "eh_chat_pk_Q2xpZW50ZTQy_vB3kR8mN1pX6sT9wY2zA5cD7",
        "turnstile_token": "TURNSTILE_RESPONSE",
        "display_name": "Ada"
    },
)
print(response.status_code, response.json())
```

### Resposta `201`

```json
{
  "access_token": "eh_chat_session_Tz8qW3nR6mK1vB4xP9sL2dF7gH5jC0aE",
  "expires_in": 900,
  "refresh_token": "eh_chat_refresh_Hq3nV8kP2xR7mT4wZ9bC6dF1gJ5sL0aE3uY8iO2",
  "visitor_id": "ehusr_7h3k1m9q2w5x",
  "user_id": "ehusr_7h3k1m9q2w5x",
  "conversation_id": "ehconv_4k2m9q7x1p3v8w5z",
  "channel": {
    "name": "Soporte Tienda"
  }
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `400` | [`invalid_live_chat_bootstrap`](/errors#invalid_live_chat_bootstrap) | Falta `Origin` ou `public_key`, ou a chave pública é inválida. |
| `403` | [`live_chat_origin_not_allowed`](/errors#live_chat_origin_not_allowed) | O `Origin` não está na lista do widget ou não é o da sessão. |
| `429` | [`live_chat_rate_limit_exceeded`](/errors#live_chat_rate_limit_exceeded) | Requisições demais. Espere `Retry-After` segundos. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Renovar a sessão {#refresh-session}

<p class="endpoint"><span class="method post">POST</span><code>/v1/live-chat/sessions/refresh</code><span class="scope">Permissão: chave pública do widget e <code>Origin</code></span></p>

Troca o `refresh_token` por um par novo antes do `access_token` vencer. Os dois tokens anteriores param de funcionar.

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `refresh_token` | string · **obrigatório** | O último `refresh_token` recebido. |

### Exemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/live-chat/sessions/refresh" \
  -H "Origin: https://tienda.example.com" \
  -H "Content-Type: application/json" \
  -d '{
    "refresh_token": "eh_chat_refresh_Hq3nV8kP2xR7mT4wZ9bC6dF1gJ5sL0aE3uY8iO2"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/live-chat/sessions/refresh", {
  method: "POST",
  headers: {
    "Origin": "https://tienda.example.com",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "refresh_token": "eh_chat_refresh_Hq3nV8kP2xR7mT4wZ9bC6dF1gJ5sL0aE3uY8iO2"
  }),
});
console.log(response.status, await response.json());
```

```python
import requests

response = requests.post(
    "https://api.easyhook.dev/v1/live-chat/sessions/refresh",
    headers={"Origin": "https://tienda.example.com"},
    json={
        "refresh_token": "eh_chat_refresh_Hq3nV8kP2xR7mT4wZ9bC6dF1gJ5sL0aE3uY8iO2"
    },
)
print(response.status_code, response.json())
```

### Resposta `200`

```json
{
  "access_token": "eh_chat_session_Mv5cX2bN8qL4kR7tW1zH6jD9fS3gA0pE",
  "expires_in": 900,
  "refresh_token": "eh_chat_refresh_Pw4mB7nQ1xK8vR3tZ6cH9dJ2fS5gL0aE7uY3iO6"
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `401` | [`invalid_live_chat_session`](/errors#invalid_live_chat_session) | O token de sessão falta, venceu ou foi substituído. [Renove a sessão](/reference/live-chat#refresh-session). |
| `429` | [`live_chat_rate_limit_exceeded`](/errors#live_chat_rate_limit_exceeded) | Requisições demais. Espere `Retry-After` segundos. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Enviar uma mensagem (visitante) {#session-send-message}

<p class="endpoint"><span class="method post">POST</span><code>/v1/live-chat/sessions/current/messages</code><span class="scope">Permissão: sessão do visitante</span></p>

O visitante escreve na conversa com a sua equipe. Chega ao Inbox e aos webhooks do canal Live Chat.

- Envie `Authorization: Bearer` com o `access_token` da sessão e o mesmo `Origin` usado para criá-la. Uma origem diferente responde `403 live_chat_origin_not_allowed`.

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `body` | string · opcional | Texto. Obrigatório se `type` for `text` (padrão). |
| `client_message_id` | string · **obrigatório** | Seu ID único da mensagem (8 a 128 caracteres). Repetir não duplica o envio. |
| `type` | string · opcional | `text`, `image`, `video`, `audio`, `document` ou `sticker`. Arquivos levam `file_name`, `file_type` e `file_base64`. |
| `reply_to` | string · opcional | ID da mensagem citada. |
| `forwarded_from` | string · opcional | ID da mensagem original ao encaminhar. |

### Exemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/live-chat/sessions/current/messages" \
  -H "Authorization: Bearer $LIVE_CHAT_ACCESS_TOKEN" \
  -H "Origin: https://tienda.example.com" \
  -H "Content-Type: application/json" \
  -d '{
    "body": "Necesito ayuda con mi pedido",
    "client_message_id": "web_01JABCDEF"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/live-chat/sessions/current/messages", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.LIVE_CHAT_ACCESS_TOKEN}`,
    "Origin": "https://tienda.example.com",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "body": "Necesito ayuda con mi pedido",
    "client_message_id": "web_01JABCDEF"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/live-chat/sessions/current/messages",
    headers={"Authorization": f"Bearer {os.environ['LIVE_CHAT_ACCESS_TOKEN']}", "Origin": "https://tienda.example.com"},
    json={
        "body": "Necesito ayuda con mi pedido",
        "client_message_id": "web_01JABCDEF"
    },
)
print(response.status_code, response.json())
```

### Resposta `201`

```json
{
  "id": "lc_9f3a2b7c1d4e5f60",
  "status": "received"
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `401` | [`invalid_live_chat_session`](/errors#invalid_live_chat_session) | O token de sessão falta, venceu ou foi substituído. [Renove a sessão](/reference/live-chat#refresh-session). |
| `403` | [`live_chat_origin_not_allowed`](/errors#live_chat_origin_not_allowed) | O `Origin` não está na lista do widget ou não é o da sessão. |
| `429` | [`live_chat_rate_limit_exceeded`](/errors#live_chat_rate_limit_exceeded) | Requisições demais. Espere `Retry-After` segundos. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Ler mensagens (visitante) {#session-list-messages}

<p class="endpoint"><span class="method get">GET</span><code>/v1/live-chat/sessions/current/messages</code><span class="scope">Permissão: sessão do visitante</span></p>

Devolve as mensagens da conversa do visitante, com edições, exclusões e reações.

- Envie `Authorization: Bearer` com o `access_token` da sessão e o mesmo `Origin` usado para criá-la. Uma origem diferente responde `403 live_chat_origin_not_allowed`.

### Parâmetros de consulta

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `after` | string · opcional | Data ISO 8601; copie `next_after` da resposta anterior. |
| `limit` | integer · opcional | De 1 a 100. Padrão 50. |

### Exemplo

```bash
curl "https://api.easyhook.dev/v1/live-chat/sessions/current/messages?after=2027-01-09T17%3A00%3A00.000Z&limit=50" \
  -H "Authorization: Bearer $LIVE_CHAT_ACCESS_TOKEN" \
  -H "Origin: https://tienda.example.com"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/live-chat/sessions/current/messages?after=2027-01-09T17%3A00%3A00.000Z&limit=50", {
  headers: {
    Authorization: `Bearer ${process.env.LIVE_CHAT_ACCESS_TOKEN}`,
    "Origin": "https://tienda.example.com",
  },
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.get(
    "https://api.easyhook.dev/v1/live-chat/sessions/current/messages?after=2027-01-09T17%3A00%3A00.000Z&limit=50",
    headers={"Authorization": f"Bearer {os.environ['LIVE_CHAT_ACCESS_TOKEN']}", "Origin": "https://tienda.example.com"},
)
print(response.status_code, response.json())
```

### Resposta `200`

```json
{
  "messages": [
    {
      "id": "lc_9f3a2b7c1d4e5f60",
      "from": "ehusr_7h3k1m9q2w5x",
      "to": "ehconv_4k2m9q7x1p3v8w5z",
      "direction": "in",
      "type": "text",
      "status": "received",
      "body": "Necesito ayuda con mi pedido",
      "media": null,
      "sent_at": "2027-01-09T18:00:00.000Z",
      "edited": false,
      "deleted": false,
      "reply_to": null,
      "forwarded_from": null,
      "reactions": []
    }
  ],
  "next_after": "2027-01-09T18:00:00.000Z"
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `401` | [`invalid_live_chat_session`](/errors#invalid_live_chat_session) | O token de sessão falta, venceu ou foi substituído. [Renove a sessão](/reference/live-chat#refresh-session). |
| `403` | [`live_chat_origin_not_allowed`](/errors#live_chat_origin_not_allowed) | O `Origin` não está na lista do widget ou não é o da sessão. |
| `429` | [`live_chat_rate_limit_exceeded`](/errors#live_chat_rate_limit_exceeded) | Requisições demais. Espere `Retry-After` segundos. |
| `400` | [`invalid_after`](/errors#invalid_after) | `after` não é uma data ISO 8601. |
| `400` | [`invalid_limit`](/errors#invalid_limit) | `limit` está fora do intervalo permitido (`range`). |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Editar, apagar, reagir, ler ou digitar (visitante) {#session-action}

<p class="endpoint"><span class="method post">POST</span><code>/v1/live-chat/sessions/current/actions</code><span class="scope">Permissão: sessão do visitante</span></p>

Aplica uma ação na conversa do visitante. Repetir o mesmo `client_action_id` não duplica.

- Envie `Authorization: Bearer` com o `access_token` da sessão e o mesmo `Origin` usado para criá-la. Uma origem diferente responde `403 live_chat_origin_not_allowed`.

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `action` | string · **obrigatório** | `edit`, `delete`, `reaction`, `read` ou `typing`. |
| `client_action_id` | string · **obrigatório** | Seu ID único da ação (8 a 128 caracteres). |
| `message_id` | string · opcional | Obrigatório em `edit`, `delete` e `reaction`. |
| `body` | string · opcional | Novo texto em `edit`, até 4.000 caracteres. |
| `emoji` | string · opcional | Em `reaction`; vazio remove a reação. |
| `active` | boolean · opcional | Em `typing`: `true` ao começar, `false` ao parar. |

### Exemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/live-chat/sessions/current/actions" \
  -H "Authorization: Bearer $LIVE_CHAT_ACCESS_TOKEN" \
  -H "Origin: https://tienda.example.com" \
  -H "Content-Type: application/json" \
  -d '{
    "action": "reaction",
    "message_id": "lc_9f3a2b7c1d4e5f60",
    "emoji": "❤️",
    "client_action_id": "action_01JABCDEF"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/live-chat/sessions/current/actions", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.LIVE_CHAT_ACCESS_TOKEN}`,
    "Origin": "https://tienda.example.com",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "action": "reaction",
    "message_id": "lc_9f3a2b7c1d4e5f60",
    "emoji": "❤️",
    "client_action_id": "action_01JABCDEF"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/live-chat/sessions/current/actions",
    headers={"Authorization": f"Bearer {os.environ['LIVE_CHAT_ACCESS_TOKEN']}", "Origin": "https://tienda.example.com"},
    json={
        "action": "reaction",
        "message_id": "lc_9f3a2b7c1d4e5f60",
        "emoji": "❤️",
        "client_action_id": "action_01JABCDEF"
    },
)
print(response.status_code, response.json())
```

### Resposta `200`

```json
{
  "ok": true,
  "action": "reaction"
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `401` | [`invalid_live_chat_session`](/errors#invalid_live_chat_session) | O token de sessão falta, venceu ou foi substituído. [Renove a sessão](/reference/live-chat#refresh-session). |
| `403` | [`live_chat_origin_not_allowed`](/errors#live_chat_origin_not_allowed) | O `Origin` não está na lista do widget ou não é o da sessão. |
| `429` | [`live_chat_rate_limit_exceeded`](/errors#live_chat_rate_limit_exceeded) | Requisições demais. Espere `Retry-After` segundos. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Ler o estado (visitante) {#session-state}

<p class="endpoint"><span class="method get">GET</span><code>/v1/live-chat/sessions/current/state</code><span class="scope">Permissão: sessão do visitante</span></p>

Diz se alguém está digitando e até onde cada lado leu.

- Envie `Authorization: Bearer` com o `access_token` da sessão e o mesmo `Origin` usado para criá-la. Uma origem diferente responde `403 live_chat_origin_not_allowed`.

### Exemplo

```bash
curl "https://api.easyhook.dev/v1/live-chat/sessions/current/state" \
  -H "Authorization: Bearer $LIVE_CHAT_ACCESS_TOKEN" \
  -H "Origin: https://tienda.example.com"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/live-chat/sessions/current/state", {
  headers: {
    Authorization: `Bearer ${process.env.LIVE_CHAT_ACCESS_TOKEN}`,
    "Origin": "https://tienda.example.com",
  },
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.get(
    "https://api.easyhook.dev/v1/live-chat/sessions/current/state",
    headers={"Authorization": f"Bearer {os.environ['LIVE_CHAT_ACCESS_TOKEN']}", "Origin": "https://tienda.example.com"},
)
print(response.status_code, response.json())
```

### Resposta `200`

```json
{
  "agent_typing": true,
  "visitor_typing": false,
  "visitor_last_read_at": "2027-01-09T18:00:00.000Z",
  "agent_last_read_at": "2027-01-09T18:00:05.000Z"
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `401` | [`invalid_live_chat_session`](/errors#invalid_live_chat_session) | O token de sessão falta, venceu ou foi substituído. [Renove a sessão](/reference/live-chat#refresh-session). |
| `403` | [`live_chat_origin_not_allowed`](/errors#live_chat_origin_not_allowed) | O `Origin` não está na lista do widget ou não é o da sessão. |
| `429` | [`live_chat_rate_limit_exceeded`](/errors#live_chat_rate_limit_exceeded) | Requisições demais. Espere `Retry-After` segundos. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Baixar um arquivo (visitante) {#session-media}

<p class="endpoint"><span class="method get">GET</span><code>/v1/live-chat/sessions/current/media/{mediaAssetId}</code><span class="scope">Permissão: sessão do visitante</span></p>

Devolve um arquivo da conversa do visitante. Não dá acesso a arquivos de outras conversas.

- Envie `Authorization: Bearer` com o `access_token` da sessão e o mesmo `Origin` usado para criá-la. Uma origem diferente responde `403 live_chat_origin_not_allowed`.

### Parâmetros de rota

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `mediaAssetId` | string · **obrigatório** | ID do arquivo em `media`. |

### Exemplo

```bash
curl "https://api.easyhook.dev/v1/live-chat/sessions/current/media/0c2b6f9e-7a41-4d1e-9b35-8f2a6d4c1e90" \
  -H "Authorization: Bearer $LIVE_CHAT_ACCESS_TOKEN" \
  -H "Origin: https://tienda.example.com" \
  -L -o archivo
```

```javascript
import { writeFile } from "node:fs/promises";

const response = await fetch("https://api.easyhook.dev/v1/live-chat/sessions/current/media/0c2b6f9e-7a41-4d1e-9b35-8f2a6d4c1e90", {
  headers: {
    Authorization: `Bearer ${process.env.LIVE_CHAT_ACCESS_TOKEN}`,
    "Origin": "https://tienda.example.com",
  },
});
if (!response.ok) throw new Error(JSON.stringify(await response.json()));
await writeFile("archivo", Buffer.from(await response.arrayBuffer()));
```

```python
import os

import requests

response = requests.get(
    "https://api.easyhook.dev/v1/live-chat/sessions/current/media/0c2b6f9e-7a41-4d1e-9b35-8f2a6d4c1e90",
    headers={"Authorization": f"Bearer {os.environ['LIVE_CHAT_ACCESS_TOKEN']}", "Origin": "https://tienda.example.com"},
)
response.raise_for_status()
with open("archivo", "wb") as file:
    file.write(response.content)
```

### Resposta `200`

O corpo é o arquivo.

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `401` | [`invalid_live_chat_session`](/errors#invalid_live_chat_session) | O token de sessão falta, venceu ou foi substituído. [Renove a sessão](/reference/live-chat#refresh-session). |
| `403` | [`live_chat_origin_not_allowed`](/errors#live_chat_origin_not_allowed) | O `Origin` não está na lista do widget ou não é o da sessão. |
| `429` | [`live_chat_rate_limit_exceeded`](/errors#live_chat_rate_limit_exceeded) | Requisições demais. Espere `Retry-After` segundos. |
| `404` | [`media_asset_not_found`](/errors#media_asset_not_found) | Não existe arquivo com esse nome ou ID na sua biblioteca. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Listar conversas (usuário do app) {#session-list-conversations}

<p class="endpoint"><span class="method get">GET</span><code>/v1/live-chat/sessions/current/conversations</code><span class="scope">Permissão: sessão do visitante</span></p>

Devolve as conversas diretas e grupos do usuário da sessão.

- Envie `Authorization: Bearer` com o `access_token` da sessão e o mesmo `Origin` usado para criá-la. Uma origem diferente responde `403 live_chat_origin_not_allowed`.

### Exemplo

```bash
curl "https://api.easyhook.dev/v1/live-chat/sessions/current/conversations" \
  -H "Authorization: Bearer $LIVE_CHAT_ACCESS_TOKEN" \
  -H "Origin: https://tienda.example.com"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/live-chat/sessions/current/conversations", {
  headers: {
    Authorization: `Bearer ${process.env.LIVE_CHAT_ACCESS_TOKEN}`,
    "Origin": "https://tienda.example.com",
  },
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.get(
    "https://api.easyhook.dev/v1/live-chat/sessions/current/conversations",
    headers={"Authorization": f"Bearer {os.environ['LIVE_CHAT_ACCESS_TOKEN']}", "Origin": "https://tienda.example.com"},
)
print(response.status_code, response.json())
```

### Resposta `200`

```json
{
  "conversations": [
    {
      "id": "ehconv_4k2m9q7x1p3v8w5z",
      "kind": "direct",
      "title": null,
      "members": [
        "usr_42",
        "usr_77"
      ],
      "updated_at": "2027-01-09T18:00:00.000Z"
    }
  ]
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `401` | [`invalid_live_chat_session`](/errors#invalid_live_chat_session) | O token de sessão falta, venceu ou foi substituído. [Renove a sessão](/reference/live-chat#refresh-session). |
| `403` | [`live_chat_origin_not_allowed`](/errors#live_chat_origin_not_allowed) | O `Origin` não está na lista do widget ou não é o da sessão. |
| `429` | [`live_chat_rate_limit_exceeded`](/errors#live_chat_rate_limit_exceeded) | Requisições demais. Espere `Retry-After` segundos. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Ler mensagens de uma conversa (usuário do app) {#session-conversation-messages}

<p class="endpoint"><span class="method get">GET</span><code>/v1/live-chat/sessions/current/conversations/{conversationId}/messages</code><span class="scope">Permissão: sessão do visitante</span></p>

Devolve as mensagens de uma conversa da qual o usuário é membro.

- Envie `Authorization: Bearer` com o `access_token` da sessão e o mesmo `Origin` usado para criá-la. Uma origem diferente responde `403 live_chat_origin_not_allowed`.

### Parâmetros de rota

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `conversationId` | string · **obrigatório** | ID `ehconv_…` da conversa. |

### Parâmetros de consulta

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `after` | string · opcional | Data ISO 8601; copie `next_after` da resposta anterior. |
| `limit` | integer · opcional | De 1 a 100. Padrão 50. |

### Exemplo

```bash
curl "https://api.easyhook.dev/v1/live-chat/sessions/current/conversations/ehconv_4k2m9q7x1p3v8w5z/messages?limit=50" \
  -H "Authorization: Bearer $LIVE_CHAT_ACCESS_TOKEN" \
  -H "Origin: https://tienda.example.com"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/live-chat/sessions/current/conversations/ehconv_4k2m9q7x1p3v8w5z/messages?limit=50", {
  headers: {
    Authorization: `Bearer ${process.env.LIVE_CHAT_ACCESS_TOKEN}`,
    "Origin": "https://tienda.example.com",
  },
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.get(
    "https://api.easyhook.dev/v1/live-chat/sessions/current/conversations/ehconv_4k2m9q7x1p3v8w5z/messages?limit=50",
    headers={"Authorization": f"Bearer {os.environ['LIVE_CHAT_ACCESS_TOKEN']}", "Origin": "https://tienda.example.com"},
)
print(response.status_code, response.json())
```

### Resposta `200`

```json
{
  "messages": [
    {
      "id": "lc_9f3a2b7c1d4e5f60",
      "from": "usr_77",
      "to": "ehconv_4k2m9q7x1p3v8w5z",
      "direction": "in",
      "type": "text",
      "status": "received",
      "body": "Necesito ayuda con mi pedido",
      "media": null,
      "sent_at": "2027-01-09T18:00:00.000Z",
      "edited": false,
      "deleted": false,
      "reply_to": null,
      "forwarded_from": null,
      "reactions": []
    }
  ],
  "next_after": "2027-01-09T18:00:00.000Z"
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `401` | [`invalid_live_chat_session`](/errors#invalid_live_chat_session) | O token de sessão falta, venceu ou foi substituído. [Renove a sessão](/reference/live-chat#refresh-session). |
| `403` | [`live_chat_origin_not_allowed`](/errors#live_chat_origin_not_allowed) | O `Origin` não está na lista do widget ou não é o da sessão. |
| `429` | [`live_chat_rate_limit_exceeded`](/errors#live_chat_rate_limit_exceeded) | Requisições demais. Espere `Retry-After` segundos. |
| `403` | [`live_chat_app_forbidden`](/errors#live_chat_app_forbidden) | O usuário da sessão não é membro dessa conversa. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Enviar para uma conversa (usuário do app) {#session-conversation-send}

<p class="endpoint"><span class="method post">POST</span><code>/v1/live-chat/sessions/current/conversations/{conversationId}/messages</code><span class="scope">Permissão: sessão do visitante</span></p>

Envia uma mensagem como o usuário da sessão. O remetente sempre vem da sessão; não dá para falsificar.

- Envie `Authorization: Bearer` com o `access_token` da sessão e o mesmo `Origin` usado para criá-la. Uma origem diferente responde `403 live_chat_origin_not_allowed`.

### Parâmetros de rota

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `conversationId` | string · **obrigatório** | ID `ehconv_…` da conversa. |

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `body` | string · opcional | Texto. Obrigatório se `type` for `text` (padrão). |
| `client_message_id` | string · **obrigatório** | Seu ID único da mensagem (8 a 128 caracteres). Repetir não duplica o envio. |
| `type` | string · opcional | `text`, `image`, `video`, `audio`, `document` ou `sticker`. Arquivos levam `file_name`, `file_type` e `file_base64`. |
| `reply_to` | string · opcional | ID da mensagem citada. |
| `forwarded_from` | string · opcional | ID da mensagem original ao encaminhar. |

### Exemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/live-chat/sessions/current/conversations/ehconv_4k2m9q7x1p3v8w5z/messages" \
  -H "Authorization: Bearer $LIVE_CHAT_ACCESS_TOKEN" \
  -H "Origin: https://tienda.example.com" \
  -H "Content-Type: application/json" \
  -d '{
    "body": "¿Lo vemos mañana?",
    "client_message_id": "web_01JABCDEG"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/live-chat/sessions/current/conversations/ehconv_4k2m9q7x1p3v8w5z/messages", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.LIVE_CHAT_ACCESS_TOKEN}`,
    "Origin": "https://tienda.example.com",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "body": "¿Lo vemos mañana?",
    "client_message_id": "web_01JABCDEG"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/live-chat/sessions/current/conversations/ehconv_4k2m9q7x1p3v8w5z/messages",
    headers={"Authorization": f"Bearer {os.environ['LIVE_CHAT_ACCESS_TOKEN']}", "Origin": "https://tienda.example.com"},
    json={
        "body": "¿Lo vemos mañana?",
        "client_message_id": "web_01JABCDEG"
    },
)
print(response.status_code, response.json())
```

### Resposta `201`

```json
{
  "id": "lc_1a2b3c4d5e6f7a80",
  "status": "received"
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `401` | [`invalid_live_chat_session`](/errors#invalid_live_chat_session) | O token de sessão falta, venceu ou foi substituído. [Renove a sessão](/reference/live-chat#refresh-session). |
| `403` | [`live_chat_origin_not_allowed`](/errors#live_chat_origin_not_allowed) | O `Origin` não está na lista do widget ou não é o da sessão. |
| `429` | [`live_chat_rate_limit_exceeded`](/errors#live_chat_rate_limit_exceeded) | Requisições demais. Espere `Retry-After` segundos. |
| `403` | [`live_chat_app_forbidden`](/errors#live_chat_app_forbidden) | O usuário da sessão não é membro dessa conversa. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Ações em uma conversa (usuário do app) {#session-conversation-action}

<p class="endpoint"><span class="method post">POST</span><code>/v1/live-chat/sessions/current/conversations/{conversationId}/actions</code><span class="scope">Permissão: sessão do visitante</span></p>

As mesmas ações do visitante, em uma conversa do app.

- Envie `Authorization: Bearer` com o `access_token` da sessão e o mesmo `Origin` usado para criá-la. Uma origem diferente responde `403 live_chat_origin_not_allowed`.

### Parâmetros de rota

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `conversationId` | string · **obrigatório** | ID `ehconv_…` da conversa. |

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `action` | string · **obrigatório** | `edit`, `delete`, `reaction`, `read` ou `typing`. |
| `client_action_id` | string · **obrigatório** | Seu ID único da ação (8 a 128 caracteres). |
| `message_id` | string · opcional | Obrigatório em `edit`, `delete` e `reaction`. |
| `body` | string · opcional | Novo texto em `edit`, até 4.000 caracteres. |
| `emoji` | string · opcional | Em `reaction`; vazio remove a reação. |
| `active` | boolean · opcional | Em `typing`: `true` ao começar, `false` ao parar. |

### Exemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/live-chat/sessions/current/conversations/ehconv_4k2m9q7x1p3v8w5z/actions" \
  -H "Authorization: Bearer $LIVE_CHAT_ACCESS_TOKEN" \
  -H "Origin: https://tienda.example.com" \
  -H "Content-Type: application/json" \
  -d '{
    "action": "read",
    "client_action_id": "action_01JABCDEH"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/live-chat/sessions/current/conversations/ehconv_4k2m9q7x1p3v8w5z/actions", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.LIVE_CHAT_ACCESS_TOKEN}`,
    "Origin": "https://tienda.example.com",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "action": "read",
    "client_action_id": "action_01JABCDEH"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/live-chat/sessions/current/conversations/ehconv_4k2m9q7x1p3v8w5z/actions",
    headers={"Authorization": f"Bearer {os.environ['LIVE_CHAT_ACCESS_TOKEN']}", "Origin": "https://tienda.example.com"},
    json={
        "action": "read",
        "client_action_id": "action_01JABCDEH"
    },
)
print(response.status_code, response.json())
```

### Resposta `200`

```json
{
  "ok": true,
  "action": "read"
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `401` | [`invalid_live_chat_session`](/errors#invalid_live_chat_session) | O token de sessão falta, venceu ou foi substituído. [Renove a sessão](/reference/live-chat#refresh-session). |
| `403` | [`live_chat_origin_not_allowed`](/errors#live_chat_origin_not_allowed) | O `Origin` não está na lista do widget ou não é o da sessão. |
| `429` | [`live_chat_rate_limit_exceeded`](/errors#live_chat_rate_limit_exceeded) | Requisições demais. Espere `Retry-After` segundos. |
| `403` | [`live_chat_app_forbidden`](/errors#live_chat_app_forbidden) | O usuário da sessão não é membro dessa conversa. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Estado de uma conversa (usuário do app) {#session-conversation-state}

<p class="endpoint"><span class="method get">GET</span><code>/v1/live-chat/sessions/current/conversations/{conversationId}/state</code><span class="scope">Permissão: sessão do visitante</span></p>

Diz quais membros estão digitando.

- Envie `Authorization: Bearer` com o `access_token` da sessão e o mesmo `Origin` usado para criá-la. Uma origem diferente responde `403 live_chat_origin_not_allowed`.

### Parâmetros de rota

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `conversationId` | string · **obrigatório** | ID `ehconv_…` da conversa. |

### Exemplo

```bash
curl "https://api.easyhook.dev/v1/live-chat/sessions/current/conversations/ehconv_4k2m9q7x1p3v8w5z/state" \
  -H "Authorization: Bearer $LIVE_CHAT_ACCESS_TOKEN" \
  -H "Origin: https://tienda.example.com"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/live-chat/sessions/current/conversations/ehconv_4k2m9q7x1p3v8w5z/state", {
  headers: {
    Authorization: `Bearer ${process.env.LIVE_CHAT_ACCESS_TOKEN}`,
    "Origin": "https://tienda.example.com",
  },
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.get(
    "https://api.easyhook.dev/v1/live-chat/sessions/current/conversations/ehconv_4k2m9q7x1p3v8w5z/state",
    headers={"Authorization": f"Bearer {os.environ['LIVE_CHAT_ACCESS_TOKEN']}", "Origin": "https://tienda.example.com"},
)
print(response.status_code, response.json())
```

### Resposta `200`

```json
{
  "typing": [
    "usr_77"
  ]
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `401` | [`invalid_live_chat_session`](/errors#invalid_live_chat_session) | O token de sessão falta, venceu ou foi substituído. [Renove a sessão](/reference/live-chat#refresh-session). |
| `403` | [`live_chat_origin_not_allowed`](/errors#live_chat_origin_not_allowed) | O `Origin` não está na lista do widget ou não é o da sessão. |
| `429` | [`live_chat_rate_limit_exceeded`](/errors#live_chat_rate_limit_exceeded) | Requisições demais. Espere `Retry-After` segundos. |
| `403` | [`live_chat_app_forbidden`](/errors#live_chat_app_forbidden) | O usuário da sessão não é membro dessa conversa. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

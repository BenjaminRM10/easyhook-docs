# Onboarding

Se seus clientes conectam o próprio WhatsApp ou outro canal, não dê acesso ao portal: crie uma sessão e envie-os para a `url`. Lá eles autorizam com a Meta, o Google ou o provedor certo, e o canal fica na sua organização. Você fica sabendo pelo webhook `onboarding.completed`. A sessão dura até uma hora e funciona uma vez.

Uma chave limitada a alguns remetentes não pode criar sessões.

## Criar uma sessão {#create-onboarding-session}

<p class="endpoint"><span class="method post">POST</span><code>/v1/onboarding/sessions</code><span class="scope">Permissão: <code>onboarding:write</code></span></p>

Devolve a `url` da página onde seu cliente conecta o canal. Se você enviou um logo no portal, a página o mostra.

- Sem `onboarding:write` responde `401 missing_required_scope`. Chaves antigas com `messages:write` também podem criar sessões.

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `provider` | string · opcional | `whatsapp` (padrão), `messenger`, `instagram`, `telegram`, `gmail`, `outlook`, `imap_smtp`, `mercadolibre` ou `tiktok`. |
| `signup_mode` | string · opcional | No WhatsApp: `cloud_api` (padrão) ou `coexistence` para continuar usando o app WhatsApp Business. Veja [Conectar um número](/guides/connect-whatsapp). |
| `return_url` | string · opcional | URL HTTPS para onde seu cliente volta ao terminar. |
| `language` | string · opcional | `es` (padrão), `en` ou `pt-BR`. |
| `metadata` | object · opcional | Seus dados; voltam nos webhooks `onboarding.*`. |
| `expires_in_seconds` | integer · opcional | De 300 a 3600. Padrão 3600. |

### Exemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/onboarding/sessions" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "provider": "whatsapp",
    "signup_mode": "coexistence",
    "return_url": "https://app.example.com/configuracoes/whatsapp",
    "metadata": {
      "cliente_id": "cus_123"
    }
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/onboarding/sessions", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "provider": "whatsapp",
    "signup_mode": "coexistence",
    "return_url": "https://app.example.com/configuracoes/whatsapp",
    "metadata": {
      "cliente_id": "cus_123"
    }
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/onboarding/sessions",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "provider": "whatsapp",
        "signup_mode": "coexistence",
        "return_url": "https://app.example.com/configuracoes/whatsapp",
        "metadata": {
            "cliente_id": "cus_123"
        }
    },
)
print(response.status_code, response.json())
```

### Resposta `201`

```json
{
  "url": "https://www.easyhook.dev/connect/onboarding/onb_6Yq2m8Lk1Pz4Rt7v",
  "session": {
    "id": "5a9c3e1f-7b2d-4e8a-9f06-1c3d5e7a9b20",
    "status": "pending",
    "url": "https://www.easyhook.dev/connect/onboarding/onb_6Yq2m8Lk1Pz4Rt7v",
    "organization": {
      "name": "Loja Exemplo",
      "slug": "loja-exemplo",
      "logo_url": null
    },
    "provider": "whatsapp",
    "signup_mode": "coexistence",
    "language": "pt-BR",
    "return_url": "https://app.example.com/configuracoes/whatsapp",
    "metadata": {
      "cliente_id": "cus_123"
    },
    "expires_at": "2027-01-09T19:00:00.000Z",
    "opened_at": null,
    "completed_at": null
  }
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `400` | [`invalid_return_url`](/errors#invalid_return_url) | `return_url` deve ser HTTPS. |
| `400` | [`invalid_language`](/errors#invalid_language) | `language` deve ser `es`, `en` ou `pt-BR`. |
| `400` | [`invalid_onboarding_provider`](/errors#invalid_onboarding_provider) | `provider` não pode ser conectado por uma sessão. |
| `400` | [`invalid_signup_mode`](/errors#invalid_signup_mode) | `signup_mode` deve ser `cloud_api` ou `coexistence`. |
| `400` | [`invalid_expires_in_seconds`](/errors#invalid_expires_in_seconds) | `expires_in_seconds` deve estar entre 300 e 3600. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Criar uma sessão e mandar pelo WhatsApp {#send-onboarding-link}

<p class="endpoint"><span class="method post">POST</span><code>/v1/onboarding/sessions/send</code><span class="scope">Permissão: <code>onboarding:write</code></span></p>

Cria a sessão e envia o link do seu número com um texto fixo no idioma escolhido. Não aceita `body` próprio, para que a mensagem sempre leve o link.

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `from` | string · **obrigatório** | Número de WhatsApp da sua organização que envia o link. |
| `to` | string · **obrigatório** | Telefone do seu cliente. |
| `provider` | string · opcional | `whatsapp` (padrão), `messenger`, `instagram`, `telegram`, `gmail`, `outlook`, `imap_smtp`, `mercadolibre` ou `tiktok`. |
| `signup_mode` | string · opcional | No WhatsApp: `cloud_api` (padrão) ou `coexistence` para continuar usando o app WhatsApp Business. Veja [Conectar um número](/guides/connect-whatsapp). |
| `return_url` | string · opcional | URL HTTPS para onde seu cliente volta ao terminar. |
| `language` | string · opcional | `es` (padrão), `en` ou `pt-BR`. |
| `metadata` | object · opcional | Seus dados; voltam nos webhooks `onboarding.*`. |
| `expires_in_seconds` | integer · opcional | De 300 a 3600. Padrão 3600. |

### Exemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/onboarding/sessions/send" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "to": "15550100003",
    "provider": "whatsapp",
    "signup_mode": "coexistence",
    "language": "pt-BR"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/onboarding/sessions/send", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "15550100002",
    "to": "15550100003",
    "provider": "whatsapp",
    "signup_mode": "coexistence",
    "language": "pt-BR"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/onboarding/sessions/send",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "15550100002",
        "to": "15550100003",
        "provider": "whatsapp",
        "signup_mode": "coexistence",
        "language": "pt-BR"
    },
)
print(response.status_code, response.json())
```

### Resposta `201`

```json
{
  "session": {
    "id": "5a9c3e1f-7b2d-4e8a-9f06-1c3d5e7a9b20",
    "status": "pending",
    "url": "https://www.easyhook.dev/connect/onboarding/onb_6Yq2m8Lk1Pz4Rt7v",
    "organization": {
      "name": "Loja Exemplo",
      "slug": "loja-exemplo",
      "logo_url": null
    },
    "provider": "whatsapp",
    "signup_mode": "coexistence",
    "language": "pt-BR",
    "return_url": "https://app.example.com/configuracoes/whatsapp",
    "metadata": {
      "cliente_id": "cus_123"
    },
    "expires_at": "2027-01-09T19:00:00.000Z",
    "opened_at": null,
    "completed_at": null
  },
  "url": "https://www.easyhook.dev/connect/onboarding/onb_6Yq2m8Lk1Pz4Rt7v",
  "message": {
    "ok": true,
    "wamid": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY"
  }
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `400` | [`custom_onboarding_message_not_supported`](/errors#custom_onboarding_message_not_supported) | `body` não é aceito: o Easyhook sempre envia o próprio texto com o link. |
| `409` | [`customer_service_window_closed`](/errors#customer_service_window_closed) | Passaram mais de 24 horas desde a última mensagem do cliente, ou não há nenhuma. Envie um modelo aprovado. |
| `404` | [`phone_not_found`](/errors#phone_not_found) | Esse número não está conectado à sua organização. Liste os seus com `GET /v1/senders`. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Abrir uma sessão {#get-onboarding-session}

<p class="endpoint"><span class="method get">GET</span><code>/v1/onboarding/sessions/{token}</code><span class="scope">Permissão: token da sessão na URL</span></p>

Devolve a sessão e a marca como aberta.

- A página do Easyhook que seu cliente abre usa esta rota. Sua integração normalmente só [cria a sessão](#create-onboarding-session) e redireciona para `url`.

### Parâmetros de rota

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `token` | string · **obrigatório** | Token da sessão (`onb_…`), o final da `url`. |

### Exemplo

```bash
curl "https://api.easyhook.dev/v1/onboarding/sessions/onb_6Yq2m8Lk1Pz4Rt7v"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/onboarding/sessions/onb_6Yq2m8Lk1Pz4Rt7v");
console.log(response.status, await response.json());
```

```python
import requests

response = requests.get(
    "https://api.easyhook.dev/v1/onboarding/sessions/onb_6Yq2m8Lk1Pz4Rt7v",
)
print(response.status_code, response.json())
```

### Resposta `200`

```json
{
  "session": {
    "id": "5a9c3e1f-7b2d-4e8a-9f06-1c3d5e7a9b20",
    "status": "opened",
    "url": "https://www.easyhook.dev/connect/onboarding/onb_6Yq2m8Lk1Pz4Rt7v",
    "organization": {
      "name": "Loja Exemplo",
      "slug": "loja-exemplo",
      "logo_url": null
    },
    "provider": "whatsapp",
    "signup_mode": "coexistence",
    "language": "pt-BR",
    "return_url": "https://app.example.com/configuracoes/whatsapp",
    "metadata": {
      "cliente_id": "cus_123"
    },
    "expires_at": "2027-01-09T19:00:00.000Z",
    "opened_at": "2027-01-09T18:05:00.000Z",
    "completed_at": null
  }
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `404` | [`onboarding_session_not_found`](/errors#onboarding_session_not_found) | O token não corresponde a nenhuma sessão. |
| `410` | [`onboarding_session_expired`](/errors#onboarding_session_expired) | A sessão venceu. Crie outra. |
| `410` | [`onboarding_session_failed`](/errors#onboarding_session_failed) | A conexão falhou; `detail` diz por quê. Crie uma sessão nova. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Concluir o cadastro do WhatsApp {#complete-onboarding}

<p class="endpoint"><span class="method post">POST</span><code>/v1/onboarding/sessions/{token}/complete</code><span class="scope">Permissão: token da sessão na URL</span></p>

Troca o código da Meta do cadastro integrado (Embedded Signup) pela conexão do número.

- A página do Easyhook que seu cliente abre usa esta rota. Sua integração normalmente só [cria a sessão](#create-onboarding-session) e redireciona para `url`.

### Parâmetros de rota

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `token` | string · **obrigatório** | Token da sessão (`onb_…`), o final da `url`. |

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `code` | string · **obrigatório** | Código devolvido pela Meta. |
| `redirect_uri` | string · **obrigatório** | A mesma URI usada ao pedir o código. |

### Exemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/onboarding/sessions/onb_6Yq2m8Lk1Pz4Rt7v/complete" \
  -H "Content-Type: application/json" \
  -d '{
    "code": "AQBx7…",
    "redirect_uri": "https://www.easyhook.dev/connect/onboarding"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/onboarding/sessions/onb_6Yq2m8Lk1Pz4Rt7v/complete", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "code": "AQBx7…",
    "redirect_uri": "https://www.easyhook.dev/connect/onboarding"
  }),
});
console.log(response.status, await response.json());
```

```python
import requests

response = requests.post(
    "https://api.easyhook.dev/v1/onboarding/sessions/onb_6Yq2m8Lk1Pz4Rt7v/complete",
    json={
        "code": "AQBx7…",
        "redirect_uri": "https://www.easyhook.dev/connect/onboarding"
    },
)
print(response.status_code, response.json())
```

### Resposta `200`

```json
{
  "ok": true,
  "session": {
    "id": "5a9c3e1f-7b2d-4e8a-9f06-1c3d5e7a9b20",
    "status": "completed",
    "url": "https://www.easyhook.dev/connect/onboarding/onb_6Yq2m8Lk1Pz4Rt7v",
    "organization": {
      "name": "Loja Exemplo",
      "slug": "loja-exemplo",
      "logo_url": null
    },
    "provider": "whatsapp",
    "signup_mode": "coexistence",
    "language": "pt-BR",
    "return_url": "https://app.example.com/configuracoes/whatsapp",
    "metadata": {
      "cliente_id": "cus_123"
    },
    "expires_at": "2027-01-09T19:00:00.000Z",
    "opened_at": null,
    "completed_at": "2027-01-09T18:09:00.000Z"
  }
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `404` | [`onboarding_session_not_found`](/errors#onboarding_session_not_found) | O token não corresponde a nenhuma sessão. |
| `410` | [`onboarding_session_expired`](/errors#onboarding_session_expired) | A sessão venceu. Crie outra. |
| `409` | [`onboarding_session_not_pending`](/errors#onboarding_session_not_pending) | A sessão não está mais pendente; `status` diz o estado. |
| `409` | [`onboarding_session_already_consumed`](/errors#onboarding_session_already_consumed) | Outra requisição concluiu a sessão ao mesmo tempo. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Conectar um canal direto {#connect-onboarding}

<p class="endpoint"><span class="method post">POST</span><code>/v1/onboarding/sessions/{token}/connect</code><span class="scope">Permissão: token da sessão na URL</span></p>

Conecta Telegram (`bot_token`), IMAP/SMTP (`email`, `imap`, `smtp`), Messenger ou Instagram (`code`, `redirect_uri`, `page_id`).

- A página do Easyhook que seu cliente abre usa esta rota. Sua integração normalmente só [cria a sessão](#create-onboarding-session) e redireciona para `url`.

- Se a Meta devolver várias páginas, responde `selection_required: true` com a lista; repita com `page_id` e `selection_token`.

### Parâmetros de rota

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `token` | string · **obrigatório** | Token da sessão (`onb_…`), o final da `url`. |

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `bot_token` | string · opcional | Telegram: token do @BotFather. |

### Exemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/onboarding/sessions/onb_6Yq2m8Lk1Pz4Rt7v/connect" \
  -H "Content-Type: application/json" \
  -d '{
    "bot_token": "7351234567:AAFz…"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/onboarding/sessions/onb_6Yq2m8Lk1Pz4Rt7v/connect", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "bot_token": "7351234567:AAFz…"
  }),
});
console.log(response.status, await response.json());
```

```python
import requests

response = requests.post(
    "https://api.easyhook.dev/v1/onboarding/sessions/onb_6Yq2m8Lk1Pz4Rt7v/connect",
    json={
        "bot_token": "7351234567:AAFz…"
    },
)
print(response.status_code, response.json())
```

### Resposta `200`

```json
{
  "ok": true,
  "session": {
    "id": "5a9c3e1f-7b2d-4e8a-9f06-1c3d5e7a9b20",
    "status": "completed",
    "url": "https://www.easyhook.dev/connect/onboarding/onb_6Yq2m8Lk1Pz4Rt7v",
    "organization": {
      "name": "Loja Exemplo",
      "slug": "loja-exemplo",
      "logo_url": null
    },
    "provider": "telegram",
    "signup_mode": "coexistence",
    "language": "pt-BR",
    "return_url": "https://app.example.com/configuracoes/whatsapp",
    "metadata": {
      "cliente_id": "cus_123"
    },
    "expires_at": "2027-01-09T19:00:00.000Z",
    "opened_at": null,
    "completed_at": null
  }
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `404` | [`onboarding_session_not_found`](/errors#onboarding_session_not_found) | O token não corresponde a nenhuma sessão. |
| `410` | [`onboarding_session_expired`](/errors#onboarding_session_expired) | A sessão venceu. Crie outra. |
| `409` | [`onboarding_session_not_pending`](/errors#onboarding_session_not_pending) | A sessão não está mais pendente; `status` diz o estado. |
| `409` | [`onboarding_session_consumed`](/errors#onboarding_session_consumed) | A sessão já foi concluída. Cada sessão funciona uma vez. |
| `400` | [`provider_requires_oauth_or_embedded_signup`](/errors#provider_requires_oauth_or_embedded_signup) | Esse canal não conecta com `connect`: use `oauth/start` ou `complete`. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Iniciar a autorização {#start-onboarding-oauth}

<p class="endpoint"><span class="method post">POST</span><code>/v1/onboarding/sessions/{token}/oauth/start</code><span class="scope">Permissão: token da sessão na URL</span></p>

Devolve a `url` de autorização do Gmail, Outlook, Mercado Libre ou TikTok. O Mercado Libre pede `site_id` (por exemplo `MLM`).

- A página do Easyhook que seu cliente abre usa esta rota. Sua integração normalmente só [cria a sessão](#create-onboarding-session) e redireciona para `url`.

### Parâmetros de rota

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `token` | string · **obrigatório** | Token da sessão (`onb_…`), o final da `url`. |

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `site_id` | string · opcional | Só Mercado Libre: país (`MLM`, `MLA`, `MLB`…). |

### Exemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/onboarding/sessions/onb_6Yq2m8Lk1Pz4Rt7v/oauth/start" \
  -H "Content-Type: application/json" \
  -d '{}'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/onboarding/sessions/onb_6Yq2m8Lk1Pz4Rt7v/oauth/start", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({}),
});
console.log(response.status, await response.json());
```

```python
import requests

response = requests.post(
    "https://api.easyhook.dev/v1/onboarding/sessions/onb_6Yq2m8Lk1Pz4Rt7v/oauth/start",
    json={},
)
print(response.status_code, response.json())
```

### Resposta `200`

```json
{
  "url": "https://accounts.google.com/o/oauth2/v2/auth?client_id=…"
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `404` | [`onboarding_session_not_found`](/errors#onboarding_session_not_found) | O token não corresponde a nenhuma sessão. |
| `410` | [`onboarding_session_expired`](/errors#onboarding_session_expired) | A sessão venceu. Crie outra. |
| `409` | [`onboarding_session_not_pending`](/errors#onboarding_session_not_pending) | A sessão não está mais pendente; `status` diz o estado. |
| `503` | [`channel_oauth_not_configured`](/errors#channel_oauth_not_configured) | A autorização desse provedor não está disponível. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

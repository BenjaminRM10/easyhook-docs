# E-mail

Gmail, Outlook e qualquer caixa IMAP/SMTP funcionam igual. `from` é o endereço da caixa conectada. Os e-mails recebidos entram no Inbox e nos webhooks como `message.received`; para ler o histórico use [Conversas](/reference/conversations). Há um passo a passo em [Caixas de e-mail](/guides/mailboxes).

## Enviar ou responder um e-mail {#send-email}

<p class="endpoint"><span class="method post">POST</span><code>/v1/messages/email</code><span class="scope">Permissão: <code>messages:write</code></span></p>

Envia um e-mail novo. Para responder no mesmo fio, inclua `reply_to_message_id` com o `message.id` do e-mail recebido.

- Formatos de anexo: JPEG, PNG, WebP, MP4, 3GPP, AAC, M4A, MP3, AMR, OGG, PDF, texto, Word, Excel e PowerPoint.

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `from` | string · **obrigatório** | Caixa conectada (Gmail, Outlook ou IMAP/SMTP), exatamente como aparece em `GET /v1/senders`. |
| `to` | string · **obrigatório** | Destinatário. |
| `subject` | string · **obrigatório** | Assunto. |
| `body` | string · opcional | Texto simples. Envie `body`, `html` ou os dois. |
| `html` | string · opcional | Versão HTML. Com `body`, o e-mail leva as duas. |
| `attachments` | array · opcional | Até 10 arquivos e 20 MB no total: `{ "filename", "content_type", "content_base64" }`. |
| `reply_to_message_id` | string · opcional | `message.id` do e-mail que você responde. |
| `thread_id` | string · opcional | Avançado: fio do provedor. Normalmente `reply_to_message_id` basta. |

### Exemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/messages/email" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "vendas@example.com",
    "to": "cliente@example.com",
    "subject": "Seu orçamento",
    "body": "Olá, segue em anexo o orçamento que você pediu.",
    "html": "<p>Olá, segue em anexo o <strong>orçamento</strong> que você pediu.</p>"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/messages/email", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "vendas@example.com",
    "to": "cliente@example.com",
    "subject": "Seu orçamento",
    "body": "Olá, segue em anexo o orçamento que você pediu.",
    "html": "<p>Olá, segue em anexo o <strong>orçamento</strong> que você pediu.</p>"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/messages/email",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "vendas@example.com",
        "to": "cliente@example.com",
        "subject": "Seu orçamento",
        "body": "Olá, segue em anexo o orçamento que você pediu.",
        "html": "<p>Olá, segue em anexo o <strong>orçamento</strong> que você pediu.</p>"
    },
)
print(response.status_code, response.json())
```

### Resposta `200`

```json
{
  "ok": true,
  "provider": "gmail",
  "channel_id": "0b7e3d91-5c2a-4e6f-8d14-9a3c1f7b2e50",
  "message_id": "18f3c2a9b7e4d610",
  "thread_id": "18f3c2a9b7e4d600"
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `404` | [`email_channel_not_found`](/errors#email_channel_not_found) | `from` não é uma caixa conectada à sua organização. |
| `400` | [`invalid_email_attachments`](/errors#invalid_email_attachments) | Algum anexo não tem `filename`, `content_type` ou `content_base64`, o formato não é aceito, ou passam de 10 arquivos ou 20 MB. |
| `502` | [`email_send_failed`](/errors#email_send_failed) | O provedor de e-mail recusou o envio ou não respondeu. Confira `GET /v1/senders/{id}/health`. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Encaminhar um e-mail {#forward-email}

<p class="endpoint"><span class="method post">POST</span><code>/v1/messages/email/forward</code><span class="scope">Permissão: <code>messages:write</code></span></p>

Encaminha um e-mail recebido para outro endereço, com uma nota opcional no topo.

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `from` | string · **obrigatório** | Caixa conectada (Gmail, Outlook ou IMAP/SMTP), exatamente como aparece em `GET /v1/senders`. |
| `to` | string · **obrigatório** | Quem recebe o encaminhamento. |
| `message_id` | string · **obrigatório** | O `message.id` do e-mail. |
| `note` | string · opcional | Texto antes do e-mail original. |

### Exemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/messages/email/forward" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "vendas@example.com",
    "to": "faturamento@example.com",
    "message_id": "18f3c2a9b7e4d610",
    "note": "Vocês podem revisar esta fatura?"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/messages/email/forward", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "vendas@example.com",
    "to": "faturamento@example.com",
    "message_id": "18f3c2a9b7e4d610",
    "note": "Vocês podem revisar esta fatura?"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/messages/email/forward",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "vendas@example.com",
        "to": "faturamento@example.com",
        "message_id": "18f3c2a9b7e4d610",
        "note": "Vocês podem revisar esta fatura?"
    },
)
print(response.status_code, response.json())
```

### Resposta `200`

```json
{
  "ok": true,
  "provider": "gmail",
  "channel_id": "0b7e3d91-5c2a-4e6f-8d14-9a3c1f7b2e50",
  "message_id": "18f3c2b1a0d9e722"
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `404` | [`email_channel_not_found`](/errors#email_channel_not_found) | `from` não é uma caixa conectada à sua organização. |
| `502` | [`email_send_failed`](/errors#email_send_failed) | O provedor de e-mail recusou o envio ou não respondeu. Confira `GET /v1/senders/{id}/health`. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Marcar ou arquivar um e-mail {#email-action}

<p class="endpoint"><span class="method post">POST</span><code>/v1/email/actions</code><span class="scope">Permissão: <code>messages:write</code></span></p>

Marca um e-mail como lido ou não lido, ou o arquiva, na caixa do provedor.

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `from` | string · **obrigatório** | Caixa conectada (Gmail, Outlook ou IMAP/SMTP), exatamente como aparece em `GET /v1/senders`. |
| `message_id` | string · **obrigatório** | O `message.id` do e-mail. |
| `action` | string · **obrigatório** | `mark_read`, `mark_unread` ou `archive`. |

### Exemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/email/actions" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "vendas@example.com",
    "message_id": "18f3c2a9b7e4d610",
    "action": "archive"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/email/actions", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "vendas@example.com",
    "message_id": "18f3c2a9b7e4d610",
    "action": "archive"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/email/actions",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "vendas@example.com",
        "message_id": "18f3c2a9b7e4d610",
        "action": "archive"
    },
)
print(response.status_code, response.json())
```

### Resposta `200`

```json
{
  "ok": true,
  "provider": "gmail",
  "channel_id": "0b7e3d91-5c2a-4e6f-8d14-9a3c1f7b2e50",
  "message_id": "18f3c2a9b7e4d610",
  "action": "archive"
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `400` | [`invalid_email_action`](/errors#invalid_email_action) | `action` deve ser `mark_read`, `mark_unread` ou `archive`, com `message_id`. |
| `404` | [`email_channel_not_found`](/errors#email_channel_not_found) | `from` não é uma caixa conectada à sua organização. |
| `502` | [`email_action_failed`](/errors#email_action_failed) | O provedor de e-mail recusou a ação. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Criar um rascunho {#create-draft}

<p class="endpoint"><span class="method post">POST</span><code>/v1/email/drafts</code><span class="scope">Permissão: <code>messages:write</code></span></p>

Salva um rascunho na caixa do provedor para uma pessoa revisar antes de enviar. Responde `201`.

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `from` | string · **obrigatório** | Caixa conectada (Gmail, Outlook ou IMAP/SMTP), exatamente como aparece em `GET /v1/senders`. |
| `to` | string · **obrigatório** | Destinatário. |
| `subject` | string · **obrigatório** | Assunto. |
| `body` | string · opcional | Texto simples. Envie `body`, `html` ou os dois. |
| `html` | string · opcional | Versão HTML. Com `body`, o e-mail leva as duas. |
| `attachments` | array · opcional | Até 10 arquivos e 20 MB no total: `{ "filename", "content_type", "content_base64" }`. |

### Exemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/email/drafts" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "vendas@example.com",
    "to": "cliente@example.com",
    "subject": "Atualização do seu pedido",
    "body": "Olá, seu pedido sai amanhã."
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/email/drafts", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "vendas@example.com",
    "to": "cliente@example.com",
    "subject": "Atualização do seu pedido",
    "body": "Olá, seu pedido sai amanhã."
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/email/drafts",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "vendas@example.com",
        "to": "cliente@example.com",
        "subject": "Atualização do seu pedido",
        "body": "Olá, seu pedido sai amanhã."
    },
)
print(response.status_code, response.json())
```

### Resposta `201`

```json
{
  "ok": true,
  "provider": "gmail",
  "channel_id": "0b7e3d91-5c2a-4e6f-8d14-9a3c1f7b2e50",
  "draft_id": "r-5823719046512398"
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `404` | [`email_channel_not_found`](/errors#email_channel_not_found) | `from` não é uma caixa conectada à sua organização. |
| `400` | [`invalid_email_attachments`](/errors#invalid_email_attachments) | Algum anexo não tem `filename`, `content_type` ou `content_base64`, o formato não é aceito, ou passam de 10 arquivos ou 20 MB. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Substituir um rascunho {#update-draft}

<p class="endpoint"><span class="method put">PUT</span><code>/v1/email/drafts/{draftId}</code><span class="scope">Permissão: <code>messages:write</code></span></p>

Substitui todo o conteúdo de um rascunho.

### Parâmetros de rota

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `draftId` | string · **obrigatório** | O `draft_id` do rascunho. |

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `from` | string · **obrigatório** | Caixa conectada (Gmail, Outlook ou IMAP/SMTP), exatamente como aparece em `GET /v1/senders`. |
| `to` | string · **obrigatório** | Destinatário. |
| `subject` | string · **obrigatório** | Assunto. |
| `body` | string · opcional | Texto simples. Envie `body`, `html` ou os dois. |
| `html` | string · opcional | Versão HTML. Com `body`, o e-mail leva as duas. |
| `attachments` | array · opcional | Até 10 arquivos e 20 MB no total: `{ "filename", "content_type", "content_base64" }`. |

### Exemplo

```bash
curl -X PUT "https://api.easyhook.dev/v1/email/drafts/r-5823719046512398" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "vendas@example.com",
    "to": "cliente@example.com",
    "subject": "Atualização do seu pedido",
    "body": "Olá, seu pedido sai hoje à tarde."
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/email/drafts/r-5823719046512398", {
  method: "PUT",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "vendas@example.com",
    "to": "cliente@example.com",
    "subject": "Atualização do seu pedido",
    "body": "Olá, seu pedido sai hoje à tarde."
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.put(
    "https://api.easyhook.dev/v1/email/drafts/r-5823719046512398",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "vendas@example.com",
        "to": "cliente@example.com",
        "subject": "Atualização do seu pedido",
        "body": "Olá, seu pedido sai hoje à tarde."
    },
)
print(response.status_code, response.json())
```

### Resposta `200`

```json
{
  "ok": true,
  "provider": "gmail",
  "channel_id": "0b7e3d91-5c2a-4e6f-8d14-9a3c1f7b2e50",
  "draft_id": "r-5823719046512398"
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `404` | [`email_channel_not_found`](/errors#email_channel_not_found) | `from` não é uma caixa conectada à sua organização. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Enviar um rascunho {#send-draft}

<p class="endpoint"><span class="method post">POST</span><code>/v1/email/drafts/{draftId}/send</code><span class="scope">Permissão: <code>messages:write</code></span></p>

Envia um rascunho como está salvo.

### Parâmetros de rota

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `draftId` | string · **obrigatório** | O `draft_id` do rascunho. |

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `from` | string · **obrigatório** | Caixa conectada (Gmail, Outlook ou IMAP/SMTP), exatamente como aparece em `GET /v1/senders`. |

### Exemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/email/drafts/r-5823719046512398/send" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "vendas@example.com"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/email/drafts/r-5823719046512398/send", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "vendas@example.com"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/email/drafts/r-5823719046512398/send",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "vendas@example.com"
    },
)
print(response.status_code, response.json())
```

### Resposta `200`

```json
{
  "ok": true,
  "provider": "gmail",
  "channel_id": "0b7e3d91-5c2a-4e6f-8d14-9a3c1f7b2e50",
  "draft_id": "r-5823719046512398",
  "message_id": "18f3c2a9b7e4d610"
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `404` | [`email_channel_not_found`](/errors#email_channel_not_found) | `from` não é uma caixa conectada à sua organização. |
| `502` | [`email_send_failed`](/errors#email_send_failed) | O provedor de e-mail recusou o envio ou não respondeu. Confira `GET /v1/senders/{id}/health`. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

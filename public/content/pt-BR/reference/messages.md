# Mensagens

Envie texto, mídia, botões, modelos e Flows pelo WhatsApp e pelos outros canais com as mesmas rotas. `from` define o canal: o Easyhook procura esse remetente na organização da chave e nunca usa outro.

O WhatsApp só aceita texto, mídia, botões e Flows nas 24 horas após a última mensagem do cliente. Fora dessa janela, envie um [modelo](/guides/templates).

## Enviar um texto {#send-text}

<p class="endpoint"><span class="method post">POST</span><code>/v1/messages/text</code><span class="scope">Permissão: <code>messages:write</code></span></p>

Envia uma mensagem de texto por WhatsApp, SMS, Messenger, Instagram, Telegram, Mercado Libre ou TikTok. SMS não aceita `at`.

- Envie `Idempotency-Key` com um valor estável por operação. Repetir a chamada com a mesma chave não cobra duas vezes, e os agendados devolvem o registro original.

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `from` | string · **obrigatório** | Remetente da organização: número de WhatsApp em dígitos internacionais ou o `account_id` de outro canal. Consulte em `GET /v1/senders`. |
| `to` | string · **obrigatório** | Destinatário. No WhatsApp, o telefone em dígitos internacionais ou o BSUID dos webhooks. Em outros canais, o ID do contato que chega nos webhooks. |
| `body` | string · **obrigatório** | Texto da mensagem. |
| `channel` | string · opcional | Só quando o mesmo `from` existe em dois canais (`whatsapp`, `messenger`, `instagram`, `telegram`, `sms`, `mercadolibre`, `tiktok`). Sem ele a API responde `409 ambiguous_sender`. |
| `at` | string · opcional | Data e hora em ISO 8601 com pelo menos 30 segundos de antecedência. Sem fuso horário, o Easyhook usa UTC. Veja [Agendar envios](/guides/scheduling#schedule). |
| `expires_at` | string · opcional | Prazo para iniciar uma tentativa de envio. Use data e hora em ISO 8601 com fuso horário e posterior a `at`. O padrão é `at` + 15 minutos. |
| `client_reference` | string · opcional | Seu identificador, até 200 caracteres. Volta nos webhooks do envio agendado e da entrega. |
| `phone_id` | string · opcional | ID do número no Easyhook (UUID). Alternativa antiga a `from`; se enviar os dois, devem coincidir. |

### Exemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/messages/text" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "to": "15550100003",
    "body": "Olá, seu pedido já foi enviado."
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/messages/text", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "15550100002",
    "to": "15550100003",
    "body": "Olá, seu pedido já foi enviado."
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/messages/text",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "15550100002",
        "to": "15550100003",
        "body": "Olá, seu pedido já foi enviado."
    },
)
print(response.status_code, response.json())
```

### Resposta `200`

```json
{
  "ok": true,
  "wamid": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY"
}
```

Em outros canais responde `provider`, `channel_id` e `message_id`. Um envio agendado responde `202` com `scheduled_message.id`.

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `400` | [`invalid_scheduled_at`](/errors#invalid_scheduled_at) | Use data e hora em ISO 8601 em `at`. |
| `400` | [`scheduled_at_too_soon`](/errors#scheduled_at_too_soon) | Escolha um horário pelo menos 30 segundos após o recebimento da solicitação pela API. |
| `400` | [`scheduled_at_required_for_expiry`](/errors#scheduled_at_required_for_expiry) | Se incluir `expires_at`, informe também `at`. |
| `400` | [`invalid_scheduled_expires_at`](/errors#invalid_scheduled_expires_at) | Informe em `expires_at` uma data e hora em ISO 8601 posterior a `at`, com fuso horário explícito. |
| `409` | [`customer_service_window_closed`](/errors#customer_service_window_closed) | Passaram mais de 24 horas desde a última mensagem do cliente, ou não há nenhuma. Envie um modelo aprovado. |
| `400` | [`invalid_whatsapp_recipient`](/errors#invalid_whatsapp_recipient) | `to` não é um telefone internacional nem um BSUID do WhatsApp. Inclua o código do país. |
| `404` | [`phone_not_found`](/errors#phone_not_found) | Esse número não está conectado à sua organização. Liste os seus com `GET /v1/senders`. |
| `409` | [`ambiguous_sender`](/errors#ambiguous_sender) | O mesmo `from` existe em vários canais. Repita com `channel` usando um de `available_channels`. |
| `409` | [`sender_identifier_mismatch`](/errors#sender_identifier_mismatch) | `phone_id` é do WhatsApp, mas `channel` pede outro canal. |
| `409` | [`scheduled_customer_service_window_closed`](/errors#scheduled_customer_service_window_closed) | No horário de `at` a janela de 24 horas estará fechada. Agende um modelo. |
| `422` | [`scheduled_sms_not_supported`](/errors#scheduled_sms_not_supported) | SMS ainda não pode ser agendado. |
| `422` | [`meta_send_failed`](/errors#meta_send_failed) | A Meta rejeitou o envio. `meta_code` traz o código da Meta. Não repita um `422`; repita um `429` (respeite `retry_after_seconds`); `502` é temporário. Veja [códigos da Meta](/errors#meta). |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Enviar mídia {#send-media}

<p class="endpoint"><span class="method post">POST</span><code>/v1/messages/media</code><span class="scope">Permissão: <code>messages:write</code></span></p>

Envia uma imagem, vídeo, áudio, documento ou figurinha. O arquivo pode vir da sua [biblioteca de mídia](/reference/media) (`media_name`), de um link HTTPS público (`link`) ou de um ID do provedor (`id`). Use só um.

- O TikTok aceita só imagens. MMS agendado ainda não existe.

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `from` | string · **obrigatório** | Remetente da organização: número de WhatsApp em dígitos internacionais ou o `account_id` de outro canal. Consulte em `GET /v1/senders`. |
| `to` | string · **obrigatório** | Destinatário. No WhatsApp, o telefone em dígitos internacionais ou o BSUID dos webhooks. Em outros canais, o ID do contato que chega nos webhooks. |
| `type` | string · **obrigatório** | `image`, `video`, `audio`, `document` ou `sticker`. |
| `media_name` | string · opcional | Nome de um arquivo da sua biblioteca. |
| `link` | string · opcional | URL HTTPS pública, sem credenciais. |
| `id` | string · opcional | ID do arquivo já enviado ao provedor. |
| `caption` | string · opcional | Texto abaixo da imagem, vídeo ou documento. |
| `filename` | string · opcional | Nome que o cliente vê em um documento. |
| `channel` | string · opcional | Só quando o mesmo `from` existe em dois canais (`whatsapp`, `messenger`, `instagram`, `telegram`, `sms`, `mercadolibre`, `tiktok`). Sem ele a API responde `409 ambiguous_sender`. |
| `at` | string · opcional | Data e hora em ISO 8601 com pelo menos 30 segundos de antecedência. Sem fuso horário, o Easyhook usa UTC. Veja [Agendar envios](/guides/scheduling#schedule). |
| `expires_at` | string · opcional | Prazo para iniciar uma tentativa de envio. Use data e hora em ISO 8601 com fuso horário e posterior a `at`. O padrão é `at` + 15 minutos. |
| `client_reference` | string · opcional | Seu identificador, até 200 caracteres. Volta nos webhooks do envio agendado e da entrega. |

### Exemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/messages/media" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "to": "15550100003",
    "type": "document",
    "media_name": "catalogo-2027",
    "caption": "Aqui está o catálogo."
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/messages/media", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "15550100002",
    "to": "15550100003",
    "type": "document",
    "media_name": "catalogo-2027",
    "caption": "Aqui está o catálogo."
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/messages/media",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "15550100002",
        "to": "15550100003",
        "type": "document",
        "media_name": "catalogo-2027",
        "caption": "Aqui está o catálogo."
    },
)
print(response.status_code, response.json())
```

### Resposta `200`

```json
{
  "ok": true,
  "wamid": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY"
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `400` | [`invalid_scheduled_at`](/errors#invalid_scheduled_at) | Use data e hora em ISO 8601 em `at`. |
| `400` | [`scheduled_at_too_soon`](/errors#scheduled_at_too_soon) | Escolha um horário pelo menos 30 segundos após o recebimento da solicitação pela API. |
| `400` | [`scheduled_at_required_for_expiry`](/errors#scheduled_at_required_for_expiry) | Se incluir `expires_at`, informe também `at`. |
| `400` | [`invalid_scheduled_expires_at`](/errors#invalid_scheduled_expires_at) | Informe em `expires_at` uma data e hora em ISO 8601 posterior a `at`, com fuso horário explícito. |
| `409` | [`customer_service_window_closed`](/errors#customer_service_window_closed) | Passaram mais de 24 horas desde a última mensagem do cliente, ou não há nenhuma. Envie um modelo aprovado. |
| `400` | [`unsupported_media_type`](/errors#unsupported_media_type) | `type` deve ser `image`, `video`, `audio`, `document` ou `sticker`. |
| `400` | [`ambiguous_media_reference`](/errors#ambiguous_media_reference) | Você enviou mais de uma fonte de arquivo. Use só uma de `media_name`, `link` ou `id`. |
| `400` | [`invalid_media_url`](/errors#invalid_media_url) | `link` deve ser uma URL HTTPS pública e sem credenciais. |
| `404` | [`media_asset_not_found`](/errors#media_asset_not_found) | Não existe arquivo com esse nome ou ID na sua biblioteca. |
| `409` | [`media_type_mismatch`](/errors#media_type_mismatch) | O arquivo da biblioteca não corresponde a `type` (por exemplo, um PDF como `image`). |
| `400` | [`sms_media_link_required`](/errors#sms_media_link_required) | Um MMS aceita arquivos só por `link`. |
| `409` | [`scheduled_customer_service_window_closed`](/errors#scheduled_customer_service_window_closed) | No horário de `at` a janela de 24 horas estará fechada. Agende um modelo. |
| `422` | [`scheduled_mms_not_supported`](/errors#scheduled_mms_not_supported) | MMS ainda não pode ser agendado. |
| `422` | [`meta_send_failed`](/errors#meta_send_failed) | A Meta rejeitou o envio. `meta_code` traz o código da Meta. Não repita um `422`; repita um `429` (respeite `retry_after_seconds`); `502` é temporário. Veja [códigos da Meta](/errors#meta). |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Enviar um modelo {#send-template}

<p class="endpoint"><span class="method post">POST</span><code>/v1/messages/template</code><span class="scope">Permissão: <code>messages:write</code></span></p>

Envia um modelo de WhatsApp aprovado pela Meta. É a única forma de escrever a um cliente fora da janela de 24 horas. Veja [Modelos](/guides/templates).

- Sem `at`, envie `Idempotency-Key` (1 a 255 caracteres). Uma nova tentativa com a mesma chave devolve o mesmo `wamid` por 25 horas e não envia duas vezes.

- Se o número tiver o [consentimento](/guides/consent) ativo, o cliente precisa de opt-in registrado.

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `from` | string · **obrigatório** | Remetente da organização: número de WhatsApp em dígitos internacionais ou o `account_id` de outro canal. Consulte em `GET /v1/senders`. |
| `to` | string · **obrigatório** | Destinatário. No WhatsApp, o telefone em dígitos internacionais ou o BSUID dos webhooks. Em outros canais, o ID do contato que chega nos webhooks. |
| `template` | object · **obrigatório** | `{ "name", "language" }`, ou `{ "meta_template_id" }`. Só `name` funciona se esse nome existir em um único idioma. |
| `parameters` | object · opcional | Variáveis: `{ "body": ["Ana", "A-1024"] }` ou por nome `{ "body": { "order_id": "A-1024" } }`. Também `header`. |
| `components` | array · opcional | Componentes da Meta como estão. Substituem `parameters`. |
| `media` | object · opcional | Mídia do cabeçalho: exatamente um de `name` (biblioteca), `link` ou `id`. Documentos aceitam `filename`. Sem ele, usa-se o da aprovação. |
| `template_id` | string · opcional | ID local antigo do modelo. Use `template`. |
| `at` | string · opcional | Data e hora em ISO 8601 com pelo menos 30 segundos de antecedência. Sem fuso horário, o Easyhook usa UTC. Veja [Agendar envios](/guides/scheduling#schedule). |
| `expires_at` | string · opcional | Prazo para iniciar uma tentativa de envio. Use data e hora em ISO 8601 com fuso horário e posterior a `at`. O padrão é `at` + 15 minutos. |
| `client_reference` | string · opcional | Seu identificador, até 200 caracteres. Volta nos webhooks do envio agendado e da entrega. |

### Exemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/messages/template" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Idempotency-Key: pedido-A-1024-pronto" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "to": "15550100003",
    "template": {
      "name": "pedido_pronto",
      "language": "pt_BR"
    },
    "parameters": {
      "body": [
        "Ana",
        "A-1024"
      ]
    }
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/messages/template", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Idempotency-Key": "pedido-A-1024-pronto",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "15550100002",
    "to": "15550100003",
    "template": {
      "name": "pedido_pronto",
      "language": "pt_BR"
    },
    "parameters": {
      "body": [
        "Ana",
        "A-1024"
      ]
    }
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/messages/template",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}", "Idempotency-Key": "pedido-A-1024-pronto"},
    json={
        "from": "15550100002",
        "to": "15550100003",
        "template": {
            "name": "pedido_pronto",
            "language": "pt_BR"
        },
        "parameters": {
            "body": [
                "Ana",
                "A-1024"
            ]
        }
    },
)
print(response.status_code, response.json())
```

### Resposta `200`

```json
{
  "ok": true,
  "wamid": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY"
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `400` | [`invalid_scheduled_at`](/errors#invalid_scheduled_at) | Use data e hora em ISO 8601 em `at`. |
| `400` | [`scheduled_at_too_soon`](/errors#scheduled_at_too_soon) | Escolha um horário pelo menos 30 segundos após o recebimento da solicitação pela API. |
| `400` | [`scheduled_at_required_for_expiry`](/errors#scheduled_at_required_for_expiry) | Se incluir `expires_at`, informe também `at`. |
| `400` | [`invalid_scheduled_expires_at`](/errors#invalid_scheduled_expires_at) | Informe em `expires_at` uma data e hora em ISO 8601 posterior a `at`, com fuso horário explícito. |
| `404` | [`phone_or_template_not_found`](/errors#phone_or_template_not_found) | Não há modelo com essa referência na conta de `from`. Sincronize com `POST /v1/templates/sync`. |
| `409` | [`template_not_approved`](/errors#template_not_approved) | O modelo existe, mas a Meta não o aprovou. |
| `409` | [`opt_in_required`](/errors#opt_in_required) | O número exige opt-in e este contato não tem. Registre com `POST /v1/consent`. |
| `409` | [`recipient_opted_out`](/errors#recipient_opted_out) | O contato pediu para não receber mensagens. Modelos não são enviados. |
| `400` | [`invalid_template_media_reference`](/errors#invalid_template_media_reference) | `media` deve ter exatamente um de `name`, `link` ou `id`, e `link` deve ser HTTPS público. |
| `409` | [`idempotency_request_in_progress`](/errors#idempotency_request_in_progress) | Outra requisição com a mesma chave ainda está em andamento. Tente mais tarde com a mesma chave. |
| `409` | [`idempotency_key_reused_with_different_request`](/errors#idempotency_key_reused_with_different_request) | A chave foi usada com um corpo diferente. Use uma chave nova para cada operação. |
| `409` | [`idempotency_result_unknown`](/errors#idempotency_result_unknown) | Não se sabe se a tentativa anterior chegou à Meta. Verifique a entrega antes; não envie outra mensagem automaticamente. |
| `409` | [`idempotency_key_expired`](/errors#idempotency_key_expired) | O recibo dessa chave expirou (25 horas) e a chave continua usada. Verifique a entrega antes de criar outra operação. |
| `422` | [`meta_send_failed`](/errors#meta_send_failed) | A Meta rejeitou o envio. `meta_code` traz o código da Meta. Não repita um `422`; repita um `429` (respeite `retry_after_seconds`); `502` é temporário. Veja [códigos da Meta](/errors#meta). |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Enviar botões {#send-interactive}

<p class="endpoint"><span class="method post">POST</span><code>/v1/messages/interactive</code><span class="scope">Permissão: <code>messages:write</code></span></p>

Envia um texto com até 3 botões por WhatsApp, Messenger, Instagram, Telegram ou TikTok. Um botão `reply` devolve seu `payload` no evento `message.quick_reply`; um `url` abre uma página.

- O WhatsApp aceita até três `reply` ou um único `url`, não os dois. O TikTok aceita só `reply`.

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `from` | string · **obrigatório** | Remetente da organização: número de WhatsApp em dígitos internacionais ou o `account_id` de outro canal. Consulte em `GET /v1/senders`. |
| `to` | string · **obrigatório** | Destinatário. No WhatsApp, o telefone em dígitos internacionais ou o BSUID dos webhooks. Em outros canais, o ID do contato que chega nos webhooks. |
| `body` | string · **obrigatório** | Texto exibido com os botões. |
| `buttons` | array · **obrigatório** | De 1 a 3. `{ "type": "reply", "title", "payload" }` ou `{ "type": "url", "title", "url" }`. `title` até 20 caracteres; `payload` até 64 bytes. |
| `channel` | string · opcional | Só quando o mesmo `from` existe em dois canais (`whatsapp`, `messenger`, `instagram`, `telegram`, `sms`, `mercadolibre`, `tiktok`). Sem ele a API responde `409 ambiguous_sender`. |

### Exemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/messages/interactive" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "to": "15550100003",
    "body": "Você confirma seu horário de sexta-feira?",
    "buttons": [
      {
        "type": "reply",
        "title": "Confirmar",
        "payload": "consulta_ok"
      },
      {
        "type": "reply",
        "title": "Remarcar",
        "payload": "consulta_mudanca"
      }
    ]
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/messages/interactive", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "15550100002",
    "to": "15550100003",
    "body": "Você confirma seu horário de sexta-feira?",
    "buttons": [
      {
        "type": "reply",
        "title": "Confirmar",
        "payload": "consulta_ok"
      },
      {
        "type": "reply",
        "title": "Remarcar",
        "payload": "consulta_mudanca"
      }
    ]
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/messages/interactive",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "15550100002",
        "to": "15550100003",
        "body": "Você confirma seu horário de sexta-feira?",
        "buttons": [
            {
                "type": "reply",
                "title": "Confirmar",
                "payload": "consulta_ok"
            },
            {
                "type": "reply",
                "title": "Remarcar",
                "payload": "consulta_mudanca"
            }
        ]
    },
)
print(response.status_code, response.json())
```

### Resposta `200`

```json
{
  "ok": true,
  "wamid": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY"
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `409` | [`customer_service_window_closed`](/errors#customer_service_window_closed) | Passaram mais de 24 horas desde a última mensagem do cliente, ou não há nenhuma. Envie um modelo aprovado. |
| `422` | [`interactive_buttons_not_compatible`](/errors#interactive_buttons_not_compatible) | O WhatsApp não mistura botões `reply` e `url` na mesma mensagem. |
| `422` | [`operation_not_supported`](/errors#operation_not_supported) | Esse canal não tem esta operação (por exemplo, reações no Messenger). Não é cobrado. |
| `422` | [`meta_send_failed`](/errors#meta_send_failed) | A Meta rejeitou o envio. `meta_code` traz o código da Meta. Não repita um `422`; repita um `429` (respeite `retry_after_seconds`); `502` é temporário. Veja [códigos da Meta](/errors#meta). |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Enviar respostas rápidas {#send-quick-replies}

<p class="endpoint"><span class="method post">POST</span><code>/v1/messages/quick-replies</code><span class="scope">Permissão: <code>messages:write</code></span></p>

Envia um texto com 1 a 13 opções por Messenger ou Instagram. A opção escolhida chega como `message.quick_reply`. Para WhatsApp use [botões](#send-interactive).

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `from` | string · **obrigatório** | Remetente da organização: número de WhatsApp em dígitos internacionais ou o `account_id` de outro canal. Consulte em `GET /v1/senders`. |
| `to` | string · **obrigatório** | Destinatário. No WhatsApp, o telefone em dígitos internacionais ou o BSUID dos webhooks. Em outros canais, o ID do contato que chega nos webhooks. |
| `body` | string · **obrigatório** | Texto da pergunta. |
| `quick_replies` | array · **obrigatório** | `{ "title", "payload" }`. `title` até 20 caracteres; `payload` até 1.000. |

### Exemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/messages/quick-replies" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "1784140173180435",
    "to": "27481212444850810",
    "body": "Com quem você quer falar?",
    "quick_replies": [
      {
        "title": "Vendas",
        "payload": "sales"
      },
      {
        "title": "Suporte",
        "payload": "support"
      }
    ]
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/messages/quick-replies", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "1784140173180435",
    "to": "27481212444850810",
    "body": "Com quem você quer falar?",
    "quick_replies": [
      {
        "title": "Vendas",
        "payload": "sales"
      },
      {
        "title": "Suporte",
        "payload": "support"
      }
    ]
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/messages/quick-replies",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "1784140173180435",
        "to": "27481212444850810",
        "body": "Com quem você quer falar?",
        "quick_replies": [
            {
                "title": "Vendas",
                "payload": "sales"
            },
            {
                "title": "Suporte",
                "payload": "support"
            }
        ]
    },
)
print(response.status_code, response.json())
```

### Resposta `200`

```json
{
  "ok": true,
  "provider": "instagram",
  "channel_id": "6f1d7a52-0c4e-4f3b-9a51-2d7f0c3b8e11",
  "message_id": "aWdfZAG1faXRlbToxOklHTWVzc2FnZA"
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `422` | [`operation_not_supported`](/errors#operation_not_supported) | Esse canal não tem esta operação (por exemplo, reações no Messenger). Não é cobrado. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Enviar um Flow {#send-flow}

<p class="endpoint"><span class="method post">POST</span><code>/v1/messages/flow</code><span class="scope">Permissão: <code>messages:write</code></span></p>

Envia um [Flow](/reference/flows) publicado do WhatsApp dentro da janela de 24 horas. As respostas chegam como `flow.submitted`.

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `from` | string · **obrigatório** | Remetente da organização: número de WhatsApp em dígitos internacionais ou o `account_id` de outro canal. Consulte em `GET /v1/senders`. |
| `to` | string · **obrigatório** | Destinatário. No WhatsApp, o telefone em dígitos internacionais ou o BSUID dos webhooks. Em outros canais, o ID do contato que chega nos webhooks. |
| `flow_name` | string · opcional | Nome do Flow. Use um de `flow_name`, `flow_id` (ID da Meta) ou `flow_local_id` (ID de `GET /v1/flows`). |
| `body` | string · **obrigatório** | Texto acima do botão. |
| `cta` | string · **obrigatório** | Texto do botão que abre o Flow. |
| `flow_token` | string · opcional | Seu token para correlacionar a resposta. Se faltar, o Easyhook gera um. |
| `footer` | string · opcional | Rodapé da mensagem. |

### Exemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/messages/flow" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "to": "15550100003",
    "flow_name": "pesquisa_servico",
    "body": "Conte para a gente como foi.",
    "cta": "Responder",
    "flow_token": "pedido-A-1024"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/messages/flow", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "15550100002",
    "to": "15550100003",
    "flow_name": "pesquisa_servico",
    "body": "Conte para a gente como foi.",
    "cta": "Responder",
    "flow_token": "pedido-A-1024"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/messages/flow",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "15550100002",
        "to": "15550100003",
        "flow_name": "pesquisa_servico",
        "body": "Conte para a gente como foi.",
        "cta": "Responder",
        "flow_token": "pedido-A-1024"
    },
)
print(response.status_code, response.json())
```

### Resposta `200`

```json
{
  "ok": true,
  "wamid": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY"
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `409` | [`customer_service_window_closed`](/errors#customer_service_window_closed) | Passaram mais de 24 horas desde a última mensagem do cliente, ou não há nenhuma. Envie um modelo aprovado. |
| `404` | [`phone_or_flow_not_found`](/errors#phone_or_flow_not_found) | Não há Flow com essa referência na conta de `from`. |
| `409` | [`flow_not_published`](/errors#flow_not_published) | O Flow existe, mas não está publicado na Meta. |
| `409` | [`consent_not_enabled`](/errors#consent_not_enabled) | O consentimento não está ativo nesta conta. Ative com `POST /v1/consent/enable`. |
| `422` | [`meta_send_failed`](/errors#meta_send_failed) | A Meta rejeitou o envio. `meta_code` traz o código da Meta. Não repita um `422`; repita um `429` (respeite `retry_after_seconds`); `502` é temporário. Veja [códigos da Meta](/errors#meta). |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Responder citando uma mensagem {#reply}

<p class="endpoint"><span class="method post">POST</span><code>/v1/messages/reply</code><span class="scope">Permissão: <code>messages:write</code></span></p>

Envia um texto exibido como resposta a uma mensagem anterior. Funciona em WhatsApp, Messenger, Instagram, Telegram e TikTok.

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `from` | string · **obrigatório** | Remetente da organização: número de WhatsApp em dígitos internacionais ou o `account_id` de outro canal. Consulte em `GET /v1/senders`. |
| `to` | string · **obrigatório** | Destinatário. No WhatsApp, o telefone em dígitos internacionais ou o BSUID dos webhooks. Em outros canais, o ID do contato que chega nos webhooks. |
| `message_id` | string · **obrigatório** | ID da mensagem citada. |
| `body` | string · **obrigatório** | Texto da resposta. |
| `channel` | string · opcional | Só quando o mesmo `from` existe em dois canais (`whatsapp`, `messenger`, `instagram`, `telegram`, `sms`, `mercadolibre`, `tiktok`). Sem ele a API responde `409 ambiguous_sender`. |

### Exemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/messages/reply" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "to": "15550100003",
    "message_id": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY",
    "body": "Sim, temos no tamanho M."
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/messages/reply", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "15550100002",
    "to": "15550100003",
    "message_id": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY",
    "body": "Sim, temos no tamanho M."
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/messages/reply",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "15550100002",
        "to": "15550100003",
        "message_id": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY",
        "body": "Sim, temos no tamanho M."
    },
)
print(response.status_code, response.json())
```

### Resposta `200`

```json
{
  "ok": true,
  "wamid": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY"
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `409` | [`customer_service_window_closed`](/errors#customer_service_window_closed) | Passaram mais de 24 horas desde a última mensagem do cliente, ou não há nenhuma. Envie um modelo aprovado. |
| `422` | [`operation_not_supported`](/errors#operation_not_supported) | Esse canal não tem esta operação (por exemplo, reações no Messenger). Não é cobrado. |
| `422` | [`meta_send_failed`](/errors#meta_send_failed) | A Meta rejeitou o envio. `meta_code` traz o código da Meta. Não repita um `422`; repita um `429` (respeite `retry_after_seconds`); `502` é temporário. Veja [códigos da Meta](/errors#meta). |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Reagir a uma mensagem {#react}

<p class="endpoint"><span class="method post">POST</span><code>/v1/messages/reaction</code><span class="scope">Permissão: <code>messages:write</code></span></p>

Coloca ou remove uma reação no WhatsApp ou Telegram. Um `emoji` vazio remove a reação atual.

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `from` | string · **obrigatório** | Remetente da organização: número de WhatsApp em dígitos internacionais ou o `account_id` de outro canal. Consulte em `GET /v1/senders`. |
| `to` | string · **obrigatório** | Destinatário. No WhatsApp, o telefone em dígitos internacionais ou o BSUID dos webhooks. Em outros canais, o ID do contato que chega nos webhooks. |
| `message_id` | string · **obrigatório** | ID da mensagem do provedor que chegou no webhook. No WhatsApp é o `wamid`. |
| `emoji` | string · **obrigatório** | Um emoji, ou `""` para remover. |

### Exemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/messages/reaction" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "to": "15550100003",
    "message_id": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY",
    "emoji": "👍"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/messages/reaction", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "15550100002",
    "to": "15550100003",
    "message_id": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY",
    "emoji": "👍"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/messages/reaction",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "15550100002",
        "to": "15550100003",
        "message_id": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY",
        "emoji": "👍"
    },
)
print(response.status_code, response.json())
```

### Resposta `200`

```json
{
  "ok": true,
  "wamid": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY"
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `400` | [`invalid_reaction_emoji`](/errors#invalid_reaction_emoji) | `emoji` deve ser um único emoji ou vazio. |
| `422` | [`operation_not_supported`](/errors#operation_not_supported) | Esse canal não tem esta operação (por exemplo, reações no Messenger). Não é cobrado. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Marcar como lida {#mark-read}

<p class="endpoint"><span class="method post">POST</span><code>/v1/messages/read</code><span class="scope">Permissão: <code>messages:write</code></span></p>

Marca uma mensagem recebida como lida no WhatsApp, Messenger, Instagram ou TikTok. No WhatsApp o cliente vê os tiques azuis.

- Fora do WhatsApp, `to` é obrigatório.

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `from` | string · **obrigatório** | Remetente da organização: número de WhatsApp em dígitos internacionais ou o `account_id` de outro canal. Consulte em `GET /v1/senders`. |
| `message_id` | string · **obrigatório** | ID da mensagem do provedor que chegou no webhook. No WhatsApp é o `wamid`. |
| `to` | string · opcional | Destinatário. No WhatsApp, o telefone em dígitos internacionais ou o BSUID dos webhooks. Em outros canais, o ID do contato que chega nos webhooks. |
| `channel` | string · opcional | Só quando o mesmo `from` existe em dois canais (`whatsapp`, `messenger`, `instagram`, `telegram`, `sms`, `mercadolibre`, `tiktok`). Sem ele a API responde `409 ambiguous_sender`. |

### Exemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/messages/read" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "message_id": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/messages/read", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "15550100002",
    "message_id": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/messages/read",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "15550100002",
        "message_id": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY"
    },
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
| `422` | [`operation_not_supported`](/errors#operation_not_supported) | Esse canal não tem esta operação (por exemplo, reações no Messenger). Não é cobrado. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Mostrar «digitando…» {#typing}

<p class="endpoint"><span class="method post">POST</span><code>/v1/messages/typing</code><span class="scope">Permissão: <code>messages:write</code></span></p>

Mostra o indicador de digitação no WhatsApp, Messenger, Instagram, Telegram ou TikTok. Some quando você envia a resposta ou quando expira (uns 25 segundos no WhatsApp).

- Fora do WhatsApp, `to` é obrigatório.

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `from` | string · **obrigatório** | Remetente da organização: número de WhatsApp em dígitos internacionais ou o `account_id` de outro canal. Consulte em `GET /v1/senders`. |
| `message_id` | string · **obrigatório** | No WhatsApp, o `wamid` da última mensagem do cliente. |
| `to` | string · opcional | Destinatário. No WhatsApp, o telefone em dígitos internacionais ou o BSUID dos webhooks. Em outros canais, o ID do contato que chega nos webhooks. |
| `channel` | string · opcional | Só quando o mesmo `from` existe em dois canais (`whatsapp`, `messenger`, `instagram`, `telegram`, `sms`, `mercadolibre`, `tiktok`). Sem ele a API responde `409 ambiguous_sender`. |

### Exemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/messages/typing" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "message_id": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/messages/typing", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "15550100002",
    "message_id": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/messages/typing",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "15550100002",
        "message_id": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY"
    },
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
| `422` | [`operation_not_supported`](/errors#operation_not_supported) | Esse canal não tem esta operação (por exemplo, reações no Messenger). Não é cobrado. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Enviar um texto com pausa humana {#humanized-text}

<p class="endpoint"><span class="method post">POST</span><code>/v1/messages/humanized-text</code><span class="scope">Permissão: <code>messages:write</code></span></p>

Marca como lida a última mensagem do cliente, espera, mostra «digitando…», espera e envia o texto. Se o provedor rejeitar a leitura ou a digitação, o texto é enviado mesmo assim e `controls` diz o que aconteceu.

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `from` | string · **obrigatório** | Remetente da organização: número de WhatsApp em dígitos internacionais ou o `account_id` de outro canal. Consulte em `GET /v1/senders`. |
| `to` | string · **obrigatório** | Destinatário. No WhatsApp, o telefone em dígitos internacionais ou o BSUID dos webhooks. Em outros canais, o ID do contato que chega nos webhooks. |
| `body` | string · **obrigatório** | Texto da mensagem. |
| `message_id` | string · opcional | Mensagem a marcar como lida. Se faltar, usa a última enviada por `to`. |
| `channel` | string · opcional | Só quando o mesmo `from` existe em dois canais (`whatsapp`, `messenger`, `instagram`, `telegram`, `sms`, `mercadolibre`, `tiktok`). Sem ele a API responde `409 ambiguous_sender`. |

### Exemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/messages/humanized-text" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "to": "15550100003",
    "body": "Deixa eu verificar. Sim, temos disponibilidade."
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/messages/humanized-text", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "15550100002",
    "to": "15550100003",
    "body": "Deixa eu verificar. Sim, temos disponibilidade."
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/messages/humanized-text",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "15550100002",
        "to": "15550100003",
        "body": "Deixa eu verificar. Sim, temos disponibilidade."
    },
)
print(response.status_code, response.json())
```

### Resposta `200`

```json
{
  "ok": true,
  "wamid": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY",
  "humanized": true,
  "controls": {
    "read": "sent",
    "typing": "sent"
  },
  "delays": {
    "read_ms": 1200,
    "typing_ms": 2600
  }
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `404` | [`latest_inbound_message_not_found`](/errors#latest_inbound_message_not_found) | Não há mensagem recente desse contato. Envie `message_id` ou espere ele escrever. |
| `409` | [`customer_service_window_closed`](/errors#customer_service_window_closed) | Passaram mais de 24 horas desde a última mensagem do cliente, ou não há nenhuma. Envie um modelo aprovado. |
| `422` | [`operation_not_supported`](/errors#operation_not_supported) | Esse canal não tem esta operação (por exemplo, reações no Messenger). Não é cobrado. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Enviar um arquivo (Messenger, Instagram) {#send-channel-file}

<p class="endpoint"><span class="method post">POST</span><code>/v1/messages/channel/media/upload</code><span class="scope">Permissão: <code>messages:write</code></span></p>

Envia um arquivo em base64, guarda temporariamente e o envia por Messenger ou Instagram com um link de curta duração. Responde o `media_asset_id` local.

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `from` | string · **obrigatório** | Remetente da organização: número de WhatsApp em dígitos internacionais ou o `account_id` de outro canal. Consulte em `GET /v1/senders`. |
| `to` | string · **obrigatório** | Destinatário. No WhatsApp, o telefone em dígitos internacionais ou o BSUID dos webhooks. Em outros canais, o ID do contato que chega nos webhooks. |
| `type` | string · **obrigatório** | `image`, `video`, `audio` ou `file`. |
| `file_name` | string · **obrigatório** | Nome do arquivo. |
| `file_type` | string · **obrigatório** | Tipo MIME, por exemplo `image/png`. |
| `file_base64` | string · **obrigatório** | Conteúdo do arquivo em base64. |

### Exemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/messages/channel/media/upload" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "1784140173180435",
    "to": "27481212444850810",
    "type": "image",
    "file_name": "promo.png",
    "file_type": "image/png",
    "file_base64": "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/messages/channel/media/upload", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "1784140173180435",
    "to": "27481212444850810",
    "type": "image",
    "file_name": "promo.png",
    "file_type": "image/png",
    "file_base64": "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/messages/channel/media/upload",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "1784140173180435",
        "to": "27481212444850810",
        "type": "image",
        "file_name": "promo.png",
        "file_type": "image/png",
        "file_base64": "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="
    },
)
print(response.status_code, response.json())
```

### Resposta `200`

```json
{
  "ok": true,
  "provider": "messenger",
  "channel_id": "6f1d7a52-0c4e-4f3b-9a51-2d7f0c3b8e11",
  "message_id": "m_9QzA1b",
  "media_asset_id": "0c2b6f9e-7a41-4d1e-9b35-8f2a6d4c1e90"
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `400` | [`invalid_file_base64`](/errors#invalid_file_base64) | `file_base64` não é base64 válido. |
| `400` | [`unsupported_or_too_large_media`](/errors#unsupported_or_too_large_media) | O tipo de arquivo não é aceito ou o arquivo é grande demais. |
| `404` | [`channel_not_found`](/errors#channel_not_found) | O canal de `from` não existe na sua organização ou está desconectado. |
| `502` | [`channel_media_upload_send_failed`](/errors#channel_media_upload_send_failed) | O arquivo foi guardado, mas o provedor não o aceitou. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Enviar um arquivo por link (Messenger, Instagram) {#send-channel-media}

<p class="endpoint"><span class="method post">POST</span><code>/v1/messages/channel/media</code><span class="scope">Permissão: <code>messages:write</code></span></p>

> **Obsoleto.** Use [Enviar mídia](#send-media), que aceita os mesmos canais.

Envia um arquivo por Messenger, Instagram, Telegram ou TikTok com um link HTTPS público ou um ID do provedor.

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `from` | string · **obrigatório** | Remetente da organização: número de WhatsApp em dígitos internacionais ou o `account_id` de outro canal. Consulte em `GET /v1/senders`. |
| `to` | string · **obrigatório** | Destinatário. No WhatsApp, o telefone em dígitos internacionais ou o BSUID dos webhooks. Em outros canais, o ID do contato que chega nos webhooks. |
| `type` | string · **obrigatório** | `image`, `video`, `audio` ou `file`. |
| `link` | string · opcional | URL HTTPS pública. Use `link` ou `id`. |
| `id` | string · opcional | ID do anexo no provedor. |
| `filename` | string · opcional | Nome para anexos `file`. |

### Exemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/messages/channel/media" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "1784140173180435",
    "to": "27481212444850810",
    "type": "image",
    "link": "https://example.com/promo.png"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/messages/channel/media", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "1784140173180435",
    "to": "27481212444850810",
    "type": "image",
    "link": "https://example.com/promo.png"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/messages/channel/media",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "1784140173180435",
        "to": "27481212444850810",
        "type": "image",
        "link": "https://example.com/promo.png"
    },
)
print(response.status_code, response.json())
```

### Resposta `200`

```json
{
  "ok": true,
  "provider": "messenger",
  "channel_id": "6f1d7a52-0c4e-4f3b-9a51-2d7f0c3b8e11",
  "message_id": "m_9QzA1b"
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `404` | [`channel_not_found`](/errors#channel_not_found) | O canal de `from` não existe na sua organização ou está desconectado. |
| `502` | [`channel_media_send_failed`](/errors#channel_media_send_failed) | O provedor do canal rejeitou o arquivo ou não respondeu. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Enviar texto por canal {#send-channel-text}

<p class="endpoint"><span class="method post">POST</span><code>/v1/messages/channel/text</code><span class="scope">Permissão: <code>messages:write</code></span></p>

> **Obsoleto.** Use [Enviar um texto](#send-text). Esta rota responde com o cabeçalho `Deprecation: true`.

Envia texto por Messenger, Instagram, Telegram, Mercado Libre ou TikTok.

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `from` | string · **obrigatório** | Remetente da organização: número de WhatsApp em dígitos internacionais ou o `account_id` de outro canal. Consulte em `GET /v1/senders`. |
| `to` | string · **obrigatório** | Destinatário. No WhatsApp, o telefone em dígitos internacionais ou o BSUID dos webhooks. Em outros canais, o ID do contato que chega nos webhooks. |
| `body` | string · **obrigatório** | Texto da mensagem. |

### Exemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/messages/channel/text" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "1784140173180435",
    "to": "27481212444850810",
    "body": "Olá, como posso ajudar?"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/messages/channel/text", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "1784140173180435",
    "to": "27481212444850810",
    "body": "Olá, como posso ajudar?"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/messages/channel/text",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "1784140173180435",
        "to": "27481212444850810",
        "body": "Olá, como posso ajudar?"
    },
)
print(response.status_code, response.json())
```

### Resposta `200`

```json
{
  "ok": true,
  "provider": "messenger",
  "channel_id": "6f1d7a52-0c4e-4f3b-9a51-2d7f0c3b8e11",
  "message_id": "m_9QzA1b"
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `404` | [`channel_not_found`](/errors#channel_not_found) | O canal de `from` não existe na sua organização ou está desconectado. |
| `502` | [`channel_send_failed`](/errors#channel_send_failed) | O provedor do canal rejeitou o texto ou não respondeu. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Enviar (rota antiga) {#send-legacy}

<p class="endpoint"><span class="method post">POST</span><code>/v1/messages/send</code><span class="scope">Permissão: <code>messages:write</code></span></p>

> **Obsoleto.** Use [Enviar um texto](#send-text). Só aceita `type: "text"`.

Primeira rota de envio do Easyhook. Continua ativa para integrações existentes.

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `from` | string · **obrigatório** | Remetente da organização: número de WhatsApp em dígitos internacionais ou o `account_id` de outro canal. Consulte em `GET /v1/senders`. |
| `to` | string · **obrigatório** | Destinatário. No WhatsApp, o telefone em dígitos internacionais ou o BSUID dos webhooks. Em outros canais, o ID do contato que chega nos webhooks. |
| `body` | string · **obrigatório** | Texto da mensagem. |
| `type` | string · opcional | Só `text`. |

### Exemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/messages/send" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "to": "15550100003",
    "type": "text",
    "body": "Olá"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/messages/send", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "15550100002",
    "to": "15550100003",
    "type": "text",
    "body": "Olá"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/messages/send",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "15550100002",
        "to": "15550100003",
        "type": "text",
        "body": "Olá"
    },
)
print(response.status_code, response.json())
```

### Resposta `200`

```json
{
  "ok": true,
  "wamid": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY"
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `400` | [`unsupported_message_type`](/errors#unsupported_message_type) | A rota não aceita esse `type`. |
| `409` | [`customer_service_window_closed`](/errors#customer_service_window_closed) | Passaram mais de 24 horas desde a última mensagem do cliente, ou não há nenhuma. Envie um modelo aprovado. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Enviar um SMS {#send-sms}

<p class="endpoint"><span class="method post">POST</span><code>/v1/messages/sms</code><span class="scope">Permissão: <code>telephony:write</code> ou <code>messages:write</code></span></p>

> **Obsoleto.** Use [Enviar um texto](#send-text) com um número de [Telefonia](/telecom) em `from`.

Envia SMS ou MMS de um número comprado no Easyhook. `media_urls` transforma em MMS.

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `from` | string · **obrigatório** | Número do Easyhook em E.164 (`+1...`). |
| `to` | string · **obrigatório** | Destino em E.164. |
| `body` | string · **obrigatório** | Texto da mensagem. |
| `media_urls` | array · opcional | URLs HTTPS públicas para MMS. |

### Exemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/messages/sms" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "+13125550100",
    "to": "+13125550199",
    "body": "Seu código é 482913"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/messages/sms", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "+13125550100",
    "to": "+13125550199",
    "body": "Seu código é 482913"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/messages/sms",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "+13125550100",
        "to": "+13125550199",
        "body": "Seu código é 482913"
    },
)
print(response.status_code, response.json())
```

### Resposta `202`

```json
{
  "id": "40385f64-5717-4562-b3fc-2c963f66afa6",
  "provider": "telnyx",
  "channel": "sms",
  "status": "queued",
  "maximum_reserved_cost": {
    "amount": "0.12",
    "currency": "MXN",
    "amount_millicents": 12000
  }
}
```

O custo final é ajustado quando a operadora confirma os segmentos.

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `400` | [`invalid_or_missing_telecom_message_fields`](/errors#invalid_or_missing_telecom_message_fields) | `from`, `to` ou `body` faltam ou não estão em E.164 (`+13125550100`). |
| `404` | [`telecom_number_not_found`](/errors#telecom_number_not_found) | Esse número de Telefonia não é da sua organização. |
| `409` | [`telecom_capability_not_available`](/errors#telecom_capability_not_available) | O número não tem a capacidade indicada em `required_capability` (por exemplo, `mms`). |
| `400` | [`telecom_message_limits_exceeded`](/errors#telecom_message_limits_exceeded) | O texto passa de 1.600 caracteres ou há mais de 10 arquivos. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

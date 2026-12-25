# Modelos

Modelos são mensagens aprovadas pela Meta. São a única coisa que você pode enviar fora da janela de 24 horas. Ficam na conta do WhatsApp Business (WABA), compartilhados por todos os números. Para enviar use [Enviar um modelo](/reference/messages#send-template); o passo a passo está no [guia](/guides/templates).

## Listar modelos {#list-templates}

<p class="endpoint"><span class="method get">GET</span><code>/v1/templates</code><span class="scope">Permissão: <code>templates:read</code></span></p>

Devolve os modelos da conta do WhatsApp Business de `from`, com o status na Meta. Se acabou de criar um no WhatsApp Manager, [sincronize](#sync-templates) antes.

### Parâmetros de consulta

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `from` | string · **obrigatório** | Número de WhatsApp da sua organização. O Easyhook usa a conta do WhatsApp Business dele. `phone_id` ou `waba_id` também funcionam. |
| `waba_id` | string · opcional | Conta do WhatsApp Business: UUID do Easyhook ou ID da Meta. Alternativa a `from`. |

### Exemplo

```bash
curl "https://api.easyhook.dev/v1/templates?from=15550100002" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/templates?from=15550100002", {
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
    "https://api.easyhook.dev/v1/templates?from=15550100002",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Resposta `200`

```json
{
  "meta_waba_id": "102938475610293",
  "templates": [
    {
      "id": "4e2a7c10-9b3d-4f61-8a25-1c7e0d9b3f48",
      "template_id": "987654321098765",
      "meta_waba_id": "102938475610293",
      "name": "pedido_pronto",
      "lang": "pt_BR",
      "status": "APPROVED",
      "parameter_format": "POSITIONAL"
    }
  ]
}
```

`id` é o ID do Easyhook; `template_id` é o da Meta.

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `404` | [`phone_not_found`](/errors#phone_not_found) | Esse número não está conectado à sua organização. Liste os seus com `GET /v1/senders`. |
| `409` | [`sender_waba_mismatch`](/errors#sender_waba_mismatch) | O remetente não pertence ao `waba_id` indicado. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Sincronizar com a Meta {#sync-templates}

<p class="endpoint"><span class="method post">POST</span><code>/v1/templates/sync</code><span class="scope">Permissão: <code>templates:write</code></span></p>

Traz da Meta os modelos da conta e atualiza status, qualidade, idioma, categoria e componentes.

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `from` | string · **obrigatório** | Número de WhatsApp da sua organização. O Easyhook usa a conta do WhatsApp Business dele. `phone_id` ou `waba_id` também funcionam. |

### Exemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/templates/sync" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/templates/sync", {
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
    "https://api.easyhook.dev/v1/templates/sync",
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
  "meta_waba_id": "102938475610293",
  "count": 1,
  "templates": [
    {
      "id": "987654321098765",
      "meta_waba_id": "102938475610293",
      "name": "pedido_pronto",
      "language": "pt_BR",
      "category": "UTILITY",
      "status": "APPROVED",
      "parameter_format": "POSITIONAL",
      "components": []
    }
  ]
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `404` | [`phone_not_found`](/errors#phone_not_found) | Esse número não está conectado à sua organização. Liste os seus com `GET /v1/senders`. |
| `409` | [`sender_waba_mismatch`](/errors#sender_waba_mismatch) | O remetente não pertence ao `waba_id` indicado. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Verificar a categoria {#classify-template}

<p class="endpoint"><span class="method post">POST</span><code>/v1/templates/classify</code><span class="scope">Permissão: <code>templates:write</code></span></p>

Revisa o texto antes de enviar para aprovação e avisa se parece de outra categoria (por exemplo, uma promoção marcada como `UTILITY`). Não chama a Meta nem bloqueia; a Meta decide no fim.

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `category` | string · **obrigatório** | `UTILITY`, `MARKETING` ou `AUTHENTICATION`. |
| `components` | array · **obrigatório** | Componentes como na criação. |

### Exemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/templates/classify" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "category": "UTILITY",
    "components": [
      {
        "type": "BODY",
        "text": "Aproveite 20% de desconto hoje."
      }
    ]
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/templates/classify", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "category": "UTILITY",
    "components": [
      {
        "type": "BODY",
        "text": "Aproveite 20% de desconto hoje."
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
    "https://api.easyhook.dev/v1/templates/classify",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "category": "UTILITY",
        "components": [
            {
                "type": "BODY",
                "text": "Aproveite 20% de desconto hoje."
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
  "category_advice": {
    "selected_category": "UTILITY",
    "suggested_category": "MARKETING",
    "likely_match": false,
    "confidence": "medium",
    "warning": "The content looks more consistent with MARKETING than UTILITY. Meta may reclassify or reject this template.",
    "signals": [
      "discount"
    ]
  }
}
```

## Criar um modelo {#create-template}

<p class="endpoint"><span class="method post">POST</span><code>/v1/templates</code><span class="scope">Permissão: <code>templates:write</code></span></p>

Envia o modelo para aprovação da Meta e guarda uma cópia. Começa como `PENDING`; a mudança de status chega por webhook (`template.status_updated`) ou ao sincronizar.

- Com `Idempotency-Key`, repetir a mesma requisição devolve o resultado original com `idempotent_replay: true` e não chama a Meta de novo.

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `from` | string · **obrigatório** | Número de WhatsApp da sua organização. O Easyhook usa a conta do WhatsApp Business dele. `phone_id` ou `waba_id` também funcionam. |
| `name` | string · **obrigatório** | Minúsculas, números e `_`. |
| `language` | string · **obrigatório** | Código da Meta: `es_MX`, `en_US`, `pt_BR`… |
| `category` | string · **obrigatório** | `UTILITY`, `MARKETING` ou `AUTHENTICATION`. |
| `components` | array · **obrigatório** | Componentes da Meta (`HEADER`, `BODY`, `FOOTER`, `BUTTONS`) com exemplo de cada variável. |
| `parameter_format` | string · opcional | `POSITIONAL` (`{{1}}`, padrão) ou `NAMED` (`{{nombre}}`). |
| `message_send_ttl_seconds` | integer · opcional | Quanto tempo a Meta tenta entregar, se a categoria permitir. |

### Exemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/templates" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Idempotency-Key: modelo-pedido-pronto-v1" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "name": "pedido_pronto",
    "language": "pt_BR",
    "category": "UTILITY",
    "components": [
      {
        "type": "BODY",
        "text": "Olá {{1}}, seu pedido {{2}} está pronto para retirada.",
        "example": {
          "body_text": [
            [
              "Ana",
              "A-1024"
            ]
          ]
        }
      }
    ]
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/templates", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Idempotency-Key": "modelo-pedido-pronto-v1",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "15550100002",
    "name": "pedido_pronto",
    "language": "pt_BR",
    "category": "UTILITY",
    "components": [
      {
        "type": "BODY",
        "text": "Olá {{1}}, seu pedido {{2}} está pronto para retirada.",
        "example": {
          "body_text": [
            [
              "Ana",
              "A-1024"
            ]
          ]
        }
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
    "https://api.easyhook.dev/v1/templates",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}", "Idempotency-Key": "modelo-pedido-pronto-v1"},
    json={
        "from": "15550100002",
        "name": "pedido_pronto",
        "language": "pt_BR",
        "category": "UTILITY",
        "components": [
            {
                "type": "BODY",
                "text": "Olá {{1}}, seu pedido {{2}} está pronto para retirada.",
                "example": {
                    "body_text": [
                        [
                            "Ana",
                            "A-1024"
                        ]
                    ]
                }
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
  "meta_waba_id": "102938475610293",
  "template_id": "987654321098765",
  "status": "PENDING",
  "parameter_format": "POSITIONAL",
  "category_advice": {
    "selected_category": "UTILITY",
    "suggested_category": "UTILITY",
    "likely_match": true,
    "confidence": "medium",
    "warning": null,
    "signals": [
      "order"
    ]
  }
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `404` | [`phone_not_found`](/errors#phone_not_found) | Esse número não está conectado à sua organização. Liste os seus com `GET /v1/senders`. |
| `409` | [`sender_waba_mismatch`](/errors#sender_waba_mismatch) | O remetente não pertence ao `waba_id` indicado. |
| `409` | [`idempotency_key_reused_with_different_request`](/errors#idempotency_key_reused_with_different_request) | A chave foi usada com um corpo diferente. Use uma chave nova para cada operação. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Enviar a mídia do cabeçalho {#upload-template-media}

<p class="endpoint"><span class="method post">POST</span><code>/v1/templates/media</code><span class="scope">Permissão: <code>templates:write</code></span></p>

Envia a imagem, vídeo ou documento de exemplo que a Meta pede para aprovar um modelo com cabeçalho. Devolve o `handle` para `components[].example.header_handle`.

- Se enviar `template_name`, `template_language` e `media_type`, o arquivo vira a mídia padrão ao enviar o modelo.

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `from` | string · **obrigatório** | Número de WhatsApp da sua organização. O Easyhook usa a conta do WhatsApp Business dele. `phone_id` ou `waba_id` também funcionam. |
| `source_url` | string · opcional | URL HTTPS pública do arquivo. Melhor para arquivos grandes. Use isto ou `file_base64`. |
| `file_base64` | string · opcional | Conteúdo em base64, com `file_name` e `file_type`. |
| `file_name` | string · opcional | Nome do arquivo (com `file_base64`). |
| `file_type` | string · opcional | Tipo MIME (com `file_base64`). |
| `template_name` | string · opcional | Modelo que recebe essa mídia padrão. |
| `template_language` | string · opcional | Idioma desse modelo. |
| `media_type` | string · opcional | `image`, `video` ou `document`. |

### Exemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/templates/media" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "source_url": "https://example.com/oferta-enero.jpg",
    "template_name": "oferta_janeiro",
    "template_language": "pt_BR",
    "media_type": "image"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/templates/media", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "15550100002",
    "source_url": "https://example.com/oferta-enero.jpg",
    "template_name": "oferta_janeiro",
    "template_language": "pt_BR",
    "media_type": "image"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/templates/media",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "15550100002",
        "source_url": "https://example.com/oferta-enero.jpg",
        "template_name": "oferta_janeiro",
        "template_language": "pt_BR",
        "media_type": "image"
    },
)
print(response.status_code, response.json())
```

### Resposta `200`

```json
{
  "ok": true,
  "handle": "4::aW1hZ2UvanBlZw==:ARZxY2…"
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `404` | [`phone_not_found`](/errors#phone_not_found) | Esse número não está conectado à sua organização. Liste os seus com `GET /v1/senders`. |
| `400` | [`invalid_media_url`](/errors#invalid_media_url) | `link` deve ser uma URL HTTPS pública e sem credenciais. |
| `400` | [`unsupported_or_too_large_media`](/errors#unsupported_or_too_large_media) | O tipo de arquivo não é aceito ou o arquivo é grande demais. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Apagar um modelo {#delete-template}

<p class="endpoint"><span class="method post">POST</span><code>/v1/templates/delete</code><span class="scope">Permissão: <code>templates:write</code></span></p>

Apaga o modelo na Meta e no Easyhook. A Meta bloqueia o nome por 30 dias.

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `from` | string · **obrigatório** | Número de WhatsApp da sua organização. O Easyhook usa a conta do WhatsApp Business dele. `phone_id` ou `waba_id` também funcionam. |
| `template_id` | string · **obrigatório** | `id` do Easyhook que [Listar modelos](#list-templates) devolve. |

### Exemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/templates/delete" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "template_id": "4e2a7c10-9b3d-4f61-8a25-1c7e0d9b3f48"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/templates/delete", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "from": "15550100002",
    "template_id": "4e2a7c10-9b3d-4f61-8a25-1c7e0d9b3f48"
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/templates/delete",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "from": "15550100002",
        "template_id": "4e2a7c10-9b3d-4f61-8a25-1c7e0d9b3f48"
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
| `404` | [`phone_or_template_not_found`](/errors#phone_or_template_not_found) | Não há modelo com essa referência na conta de `from`. Sincronize com `POST /v1/templates/sync`. |
| `409` | [`sender_waba_mismatch`](/errors#sender_waba_mismatch) | O remetente não pertence ao `waba_id` indicado. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

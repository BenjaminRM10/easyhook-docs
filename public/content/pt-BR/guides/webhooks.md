# Receber mensagens {#receive}

Quando um cliente escreve para você, o Easyhook envia um evento ao seu servidor com um `POST`. O formato é o mesmo em todos os canais. Este guia cria a assinatura do webhook, valida a assinatura HMAC de cada entrega e mostra como responder corretamente.

## 1. Prepare uma URL {#url}

Você precisa de uma URL HTTPS pública que aceite `POST` com JSON. Para testar sem servidor, use uma URL temporária de um serviço como o webhook.site; para desenvolvimento local, um túnel como `cloudflared` ou `ngrok`.

## 2. Crie a assinatura {#create}

```bash
curl -X POST https://api.easyhook.dev/v1/webhooks \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Meu servidor",
    "url": "https://example.com/webhooks/easyhook",
    "providers": ["whatsapp"],
    "events": ["message.*", "status.*"],
    "scope": { "type": "organization" }
  }'
```

A resposta traz `secret` **uma única vez**. Guarde-o em uma variável de ambiente: com ele você verifica cada entrega.

```json
{
  "webhook": { "id": "15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f", "status": "active" },
  "secret": "whsec_3f9c2a71d8e4b6…"
}
```

- `providers` escolhe os canais; `["*"]` recebe todos.
- `events` filtra: `message.*` são as mensagens recebidas e `status.*` as confirmações de entrega e leitura. A lista está em [Eventos de webhook](/webhooks#filters).
- `scope` limita a um número (`{ "type": "phone", "from": "15550100002" }`), a uma conta do WhatsApp Business (`waba`) ou a um canal (`channel`).

Você também pode criá-la no portal, em **Webhooks**.

## 3. Verifique a assinatura {#verify}

Cada entrega traz `X-Easyhook-Signature: sha256=<hex>`: é o HMAC-SHA256 do corpo exato que você recebeu, calculado com o seu `secret`. Calcule-o sobre os bytes brutos, antes de convertê-los para JSON.

```javascript
import { createHmac, timingSafeEqual } from "node:crypto";
import { createServer } from "node:http";

const secret = process.env.EASYHOOK_WEBHOOK_SECRET;

function isValid(rawBody, header) {
  const expected = "sha256=" + createHmac("sha256", secret).update(rawBody).digest("hex");
  return header?.length === expected.length && timingSafeEqual(Buffer.from(header), Buffer.from(expected));
}

createServer((req, res) => {
  const chunks = [];
  req.on("data", (chunk) => chunks.push(chunk));
  req.on("end", () => {
    const rawBody = Buffer.concat(chunks);
    if (!isValid(rawBody, req.headers["x-easyhook-signature"])) {
      res.writeHead(401).end();
      return;
    }
    res.writeHead(200).end();
    const event = JSON.parse(rawBody);
    console.log(event.type, event.contact?.id, event.message?.text);
  });
}).listen(3000);
```

```python
import hashlib
import hmac
import json
import os

from flask import Flask, request

app = Flask(__name__)
secret = os.environ["EASYHOOK_WEBHOOK_SECRET"].encode()


@app.post("/webhooks/easyhook")
def easyhook():
    raw_body = request.get_data()
    expected = "sha256=" + hmac.new(secret, raw_body, hashlib.sha256).hexdigest()
    if not hmac.compare_digest(expected, request.headers.get("X-Easyhook-Signature", "")):
        return "", 401
    event = json.loads(raw_body)
    print(event["type"], event.get("contact", {}).get("id"), event.get("message", {}).get("text"))
    return "", 200
```

## 4. Leia o evento {#event}

Uma mensagem de texto do WhatsApp chega assim:

```json
{
  "id": "7ef9509d-8dc2-43d5-9887-1eb7abe3a12e",
  "type": "message.received",
  "channel": "whatsapp",
  "account": { "id": "109876543210987", "phone": "15550100002" },
  "contact": { "id": "15550100003", "name": "Ana" },
  "message": {
    "id": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY",
    "type": "text",
    "text": "Meu pedido já está pronto?",
    "timestamp": "2027-01-08T16:00:00.000Z"
  }
}
```

Para responder, use `account.id` (ou o número) como `from` e `contact.id` como `to` em [Enviar um texto](/reference/messages#send-text). Os outros tipos de mensagem e eventos estão em [Eventos de webhook](/webhooks).

## 5. Responda rápido {#respond}

- Responda `2xx` em menos de 10 segundos. Guarde o evento e processe-o depois; não chame outros serviços antes de responder.
- Qualquer outra resposta, ou nenhuma, conta como falha. O Easyhook tenta de novo até cinco vezes, com espera crescente, e respeita `Retry-After`.
- O Easyhook não segue redirecionamentos: a URL deve responder diretamente.
- A mesma entrega pode chegar duas vezes. Use o `id` do evento (ou o cabeçalho `X-Easyhook-Delivery`) para descartar duplicados.
- Se a sua URL responder `404` ou `410` muitas vezes seguidas, o Easyhook pausa a assinatura e avisa você por e-mail. Retome-a com [`POST /v1/webhooks/{id}/resume`](/reference/webhooks#resume-webhook).

Receber e entregar eventos não tem custo.

## Recuperar eventos perdidos {#recover}

- As entregas que falharam podem ser reenviadas com [`POST /v1/webhooks/{id}/replay`](/reference/webhooks#replay-webhook). Elas mantêm o `id`.
- Para carregar em um sistema novo o histórico importado do app WhatsApp Business, use [Reenviar o histórico](/reference/webhooks#start-history-replay).
- Para pausar sem apagar a assinatura, use [`POST /v1/webhooks/{id}/pause`](/reference/webhooks#pause-webhook).

## Outras formas de autenticar {#auth-types}

Se o seu servidor não puder verificar HMAC, crie a assinatura com `auth_type`:

| `auth_type` | O que você recebe |
| --- | --- |
| `hmac` (padrão) | `X-Easyhook-Signature: sha256=<hex>` |
| `bearer` | `Authorization: Bearer <secret>` |
| `custom_header` | O cabeçalho que você indicar em `auth_header_name`, com o segredo |
| `none` | Nada. Só para testes. |

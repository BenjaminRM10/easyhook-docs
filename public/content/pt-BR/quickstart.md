# Início rápido {#quickstart}

Em cerca de 10 minutos você vai conectar um número do WhatsApp, criar uma chave de API e enviar uma mensagem a partir do seu código. Você precisa de um número do WhatsApp Business e de acesso à conta da Meta da sua empresa.

Sua primeira mensagem não custa nada: cada conta tem 100 envios por mês sem cobrança do Easyhook.

## 1. Crie sua conta {#account}

Acesse [easyhook.dev](https://www.easyhook.dev/portal) e cadastre-se. Uma organização é criada: é nela que ficam seus números, suas chaves e seu saldo.

## 2. Conecte seu número {#connect}

No portal, abra **Conectar canais** e escolha como conectar o número:

| Modo | Quando usar |
| --- | --- |
| **Coexistence** | O número já está no app WhatsApp Business e você quer continuar usando o app. |
| **Cloud API** | É um número novo ou você vai usá-lo só pela API. |

Siga os passos da Meta. Ao terminar, o número aparece como conectado. Se algo falhar, veja [Conectar um número](/guides/connect-whatsapp).

## 3. Crie uma chave de API {#key}

No portal, abra **API** e crie uma chave. Copie-a: ela só é exibida uma vez. Guarde-a em uma variável de ambiente:

```bash
export EASYHOOK_API_KEY="eh_live_sua_chave"
```

Confira se funciona e veja quais números ela pode usar:

```bash
curl https://api.easyhook.dev/v1/senders \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

A resposta lista seus remetentes. No WhatsApp, `address` é o seu número em dígitos internacionais. Esse valor vai em `from`.

```json
{
  "senders": [
    { "provider": "whatsapp", "account_id": "109876543210987", "name": "Vendas", "address": "15550100002" }
  ]
}
```

## 4. Escreva para o seu número {#open-window}

Do seu celular pessoal, envie "oi" para o número que você conectou.

O WhatsApp só permite que uma empresa envie texto livre para quem escreveu para ela nas últimas 24 horas. Esse "oi" abre a janela. Para escrever primeiro a um cliente, usa-se um [modelo](/guides/templates).

## 5. Envie sua primeira mensagem {#send}

Troque `from` pelo seu número e `to` pelo seu celular, os dois com código do país e sem `+`:

```bash
curl -X POST https://api.easyhook.dev/v1/messages/text \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "to": "15550100003",
    "body": "Olá do Easyhook"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/messages/text", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ from: "15550100002", to: "15550100003", body: "Olá do Easyhook" }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/messages/text",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={"from": "15550100002", "to": "15550100003", "body": "Olá do Easyhook"},
)
print(response.status_code, response.json())
```

Se tudo deu certo, a mensagem chega ao celular e a API responde:

```json
{ "ok": true, "wamid": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY" }
```

`wamid` é o ID da mensagem no WhatsApp. Ele serve para acompanhar a entrega.

## Se algo falhar {#troubleshooting}

A API sempre responde um `error` com um código que você pode procurar em [Erros](/errors).

| Código | O que fazer |
| --- | --- |
| `invalid_api_key` | Confira se a chave está completa e começa com `eh_live_`. |
| `phone_not_found` | `from` não é um número da sua organização. Copie `address` de `GET /v1/senders`. |
| `customer_service_window_closed` | Não há uma mensagem sua nas últimas 24 horas. Repita o passo 4. |
| `invalid_whatsapp_recipient` | Falta o código do país em `to`. |
| `sender_not_allowed` | A chave está limitada a outros números. Edite-a em **API**. |

## Próximo passo {#next}

- [Receba as mensagens](/guides/webhooks) dos seus clientes no seu servidor.
- [Envie um modelo](/guides/templates) para escrever primeiro a um cliente.
- [Agende um lembrete](/guides/scheduling).
- Conecte um agente de IA com o [servidor MCP](/mcp) ou automatize com o [n8n](/n8n).

# Início rápido {#quickstart}

Em cerca de 10 minutos você conecta um número do WhatsApp, cria uma chave de API e envia sua primeira mensagem. Você precisa de um número do WhatsApp Business e acesso à conta Meta da empresa.

A primeira mensagem é gratuita. Cada conta tem 100 envios Easyhook por mês sem cobrança.

## 1. Crie sua conta {#account}

Acesse [easyhook.dev](https://www.easyhook.dev/portal) e crie sua conta. A organização reúne seus números, suas chaves e seu saldo.

## 2. Conecte seu número {#connect}

No portal, abra **Conectar canales** e escolha como conectar o número:

| Modo | Quando usar |
| --- | --- |
| **Coexistence** | El número ya está en la app de WhatsApp Business y quieres seguir usándola. |
| **Cloud API** | É um número novo ou será usado somente pela API. |

Siga os passos da Meta. Ao terminar, o número aparecerá conectado. Se algo falhar, revisa [Conectar un número](/guides/connect-whatsapp).

## 3. Crie uma chave de API {#key}

No portal, abra **API** y crea una llave. Copie-a. A chave completa aparece uma única vez. Guarde-a em uma variável de ambiente:

```bash
export EASYHOOK_API_KEY="eh_live_tu_llave"
```

Confira se funciona e veja quais números ela pode usar:

```bash
curl https://api.easyhook.dev/v1/senders \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

A resposta lista seus remetentes. En WhatsApp, `address` es tu número en dígitos internacionales. Ese valor va en `from`.

```json
{
  "senders": [
    { "provider": "whatsapp", "account_id": "109876543210987", "name": "Ventas", "address": "15550100002" }
  ]
}
```

## 4. Abra a janela de atendimento {#open-window}

Do seu celular pessoal, envie “olá” para o número conectado.

WhatsApp solo deja que un negocio mande texto libre a alguien que le escribió en las últimas 24 horas. Ese "hola" abre la ventana. Para escribir primero a un cliente se usa una [plantilla](/guides/templates).

## 5. Envie sua primeira mensagem {#send}

Troque `from` pelo seu número e `to` por tu celular, los dos con código de país y sin `+`:

```bash
curl -X POST https://api.easyhook.dev/v1/messages/text \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "to": "15550100003",
    "body": "Hola desde Easyhook"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/messages/text", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ from: "15550100002", to: "15550100003", body: "Hola desde Easyhook" }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/messages/text",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={"from": "15550100002", "to": "15550100003", "body": "Hola desde Easyhook"},
)
print(response.status_code, response.json())
```

Se tudo deu certo, a mensagem chega ao celular e a API responde:

```json
{ "ok": true, "wamid": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY" }
```

`wamid` es el ID del mensaje en WhatsApp. Te sirve para seguir su entrega.

## Se algo falhar {#troubleshooting}

La API siempre responde un `error` con un código que puedes buscar en [Errores](/errors).

| Código | Como corrigir |
| --- | --- |
| `invalid_api_key` | Revisa que la llave esté completa y empiece con `eh_live_`. |
| `phone_not_found` | `from` no es un número de tu organización. Copia `address` de `GET /v1/senders`. |
| `customer_service_window_closed` | No hay un mensaje tuyo en las últimas 24 horas. Repite el paso 4. |
| `invalid_whatsapp_recipient` | A `to` le falta el código de país. |
| `sender_not_allowed` | La llave está limitada a otros números. Edítala en **API**. |

## Próximo passo {#next}

- [Recibe los mensajes](/guides/webhooks) de tus clientes en tu servidor.
- [Envía una plantilla](/guides/templates) para escribir primero a un cliente.
- [Programa un recordatorio](/guides/scheduling).
- Conecta un agente de IA con el [servidor MCP](/mcp) o automatiza con [n8n](/n8n).

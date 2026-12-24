# Início rápido {#quickstart}

En unos 10 minutos vas a conectar un número de WhatsApp, crear una llave de API y enviar un mensaje desde tu código. Necesitas un número de WhatsApp Business y acceso a la cuenta de Meta de tu negocio.

Tu primer mensaje no cuesta: cada cuenta tiene 100 envíos al mes sin cargo de Easyhook.

## 1. Crea tu cuenta {#account}

Entra a [easyhook.dev](https://www.easyhook.dev/portal) y regístrate. Se crea una organización: ahí viven tus números, tus llaves y tu saldo.

## 2. Conecta tu número {#connect}

En el portal abre **Conectar canales** y elige cómo conectar el número:

| Modo | Cuándo usarlo |
| --- | --- |
| **Coexistence** | El número ya está en la app de WhatsApp Business y quieres seguir usándola. |
| **Cloud API** | Es un número nuevo o lo vas a usar solo por API. |

Sigue los pasos de Meta. Al terminar, el número aparece como conectado. Si algo falla, revisa [Conectar un número](/guides/connect-whatsapp).

## 3. Crea una llave de API {#key}

En el portal abre **API** y crea una llave. Cópiala: solo se muestra una vez. Guárdala en una variable de entorno:

```bash
export EASYHOOK_API_KEY="eh_live_tu_llave"
```

Comprueba que funciona y mira qué números puede usar:

```bash
curl https://api.easyhook.dev/v1/senders \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

La respuesta lista tus remitentes. En WhatsApp, `address` es tu número en dígitos internacionales. Ese valor va en `from`.

```json
{
  "senders": [
    { "provider": "whatsapp", "account_id": "109876543210987", "name": "Ventas", "address": "15550100002" }
  ]
}
```

## 4. Escríbele a tu número {#open-window}

Desde tu celular personal, manda "hola" al número que conectaste.

WhatsApp solo deja que un negocio mande texto libre a alguien que le escribió en las últimas 24 horas. Ese "hola" abre la ventana. Para escribir primero a un cliente se usa una [plantilla](/guides/templates).

## 5. Envía tu primer mensaje {#send}

Cambia `from` por tu número y `to` por tu celular, los dos con código de país y sin `+`:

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

Si todo salió bien, el mensaje llega a tu celular y la API responde:

```json
{ "ok": true, "wamid": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY" }
```

`wamid` es el ID del mensaje en WhatsApp. Te sirve para seguir su entrega.

## Si algo falla {#troubleshooting}

La API siempre responde un `error` con un código que puedes buscar en [Errores](/errors).

| Código | Qué hacer |
| --- | --- |
| `invalid_api_key` | Revisa que la llave esté completa y empiece con `eh_live_`. |
| `phone_not_found` | `from` no es un número de tu organización. Copia `address` de `GET /v1/senders`. |
| `customer_service_window_closed` | No hay un mensaje tuyo en las últimas 24 horas. Repite el paso 4. |
| `invalid_whatsapp_recipient` | A `to` le falta el código de país. |
| `sender_not_allowed` | La llave está limitada a otros números. Edítala en **API**. |

## Siguiente paso {#next}

- [Recibe los mensajes](/guides/webhooks) de tus clientes en tu servidor.
- [Envía una plantilla](/guides/templates) para escribir primero a un cliente.
- [Programa un recordatorio](/guides/scheduling).
- Conecta un agente de IA con el [servidor MCP](/mcp) o automatiza con [n8n](/n8n).

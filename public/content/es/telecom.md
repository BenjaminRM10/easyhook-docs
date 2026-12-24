# Telefonía {#telecom}

Con Telefonía compras números propios de Estados Unidos, Canadá o México para enviar y recibir SMS y MMS y para hacer y recibir llamadas. También puedes llamar por WhatsApp desde tus números de WhatsApp. Las llamadas se contestan desde el portal, la app móvil, tu propio software o un agente de voz con IA.

## Comprar un número {#buy}

Desde el portal (**Organización > Números**) o por API:

1. Busca números con [`GET /v1/telecom/numbers/available`](/reference/telephony#search-numbers). Cada resultado trae `activation_price`, `initial_period_price`, `monthly_price` y `due_today` en la moneda de tu saldo.
2. Compra con [`POST /v1/telecom/numbers/orders`](/reference/telephony#order-number), mandando los mismos importes. Si el precio cambió, la orden se rechaza con `telecom_price_changed` y no se cobra nada.

Algunos países piden documentos regulatorios antes de comprar; el portal te los pide si hacen falta. Un número con SMS necesita un perfil de mensajería activo para el país de destino.

## Lo que cuesta {#pricing}

| Concepto | Cómo se cobra |
| --- | --- |
| Activación | Una vez, al comprar. |
| Primer periodo | Los días que quedan del mes de compra, incluido el día de hoy. Va en `due_today`. |
| Renta | Por adelantado, el día 1 de cada mes a las 00:00 UTC. |
| SMS y MMS | Por segmento o mensaje, entrantes y salientes, según la cotización. |
| Llamadas | Por segundo conectado; el costo depende de la dirección y el destino. |

Las cotizaciones en MXN ya incluyen la protección cambiaria: lo que ves es lo que se cobra. Si el saldo no alcanza para la renta, el número entra en periodo de gracia y después se libera; te enteras con los eventos `number.renewal_due`, `number.grace` y `number.released`.

## SMS y MMS {#sms}

Envía con [Enviar un texto](/reference/messages#send-text) y tu número en `from`, en E.164:

```bash
curl -X POST https://api.easyhook.dev/v1/messages/text \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Idempotency-Key: sms-pedido-A-1024" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "+13125550100",
    "to": "+13125550199",
    "body": "Tu pedido A-1024 salió hoy."
  }'
```

Si el mismo número también está conectado a WhatsApp, agrega `"channel": "sms"`.

Antes de enviar, Easyhook aparta en tu saldo el costo máximo posible (`maximum_reserved_cost`). Cuando el operador confirma los segmentos, cobra lo real y devuelve el resto. Los SMS que recibes llegan al Inbox y a tus webhooks como `message.received` con `channel: "sms"`.

## Llamadas {#calls}

Para llamar, primero registra dónde se contesta: un navegador, la app, tu servidor o una dirección SIP ([Registrar un punto de atención](/reference/telephony#register-call-endpoint)). Web, Android e iOS reciben un token WebRTC.

Después inicia la llamada:

```bash
curl -X POST https://api.easyhook.dev/v1/calls \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Idempotency-Key: llamada-crm-1842" \
  -H "Content-Type: application/json" \
  -d '{
    "channel": "phone",
    "from": "+13125550100",
    "to": "+13125550199",
    "endpoint_id": "4b2d8f6e-9a1c-4e3b-a7d5-0c9e8f7a6b54",
    "max_duration_seconds": 1800
  }'
```

`max_duration_seconds` es obligatorio (de 30 a 14,400). Easyhook aparta el costo de esa duración y corta la llamada al llegar al límite. Solo se cobra lo conectado; una llamada sin contestar cuesta cero.

## Llamadas entrantes {#inbound}

Cuando entra una llamada, Easyhook la ofrece a un solo punto de atención a la vez y te avisa con el webhook `call.offered`:

1. El punto que contesta la [toma](/reference/telephony#claim-call). Solo uno gana.
2. En llamadas de WhatsApp, [preacepta](/reference/telephony#pre-accept-call) con tu respuesta SDP, conecta el audio y [acepta](/reference/telephony#accept-call) con el mismo SDP.
3. Si no puede, la [rechaza](/reference/telephony#decline-call) y pasa al siguiente.

Por defecto suena primero el agente asignado al contacto, después el que lleva más tiempo sin recibir llamadas, y al final los dueños y administradores. Cada intento suena 20 segundos. Lo cambias con [el reparto de llamadas](/reference/telephony#update-call-routing).

## Llamadas de WhatsApp {#whatsapp-calling}

Para llamar a un cliente por WhatsApp necesitas su permiso:

1. [Consulta el permiso](/reference/telephony#get-whatsapp-calling-permission). Si `start_call` está permitido, ya puedes llamar.
2. Si no, y Meta permite `send_call_permission_request`, [pídelo](/reference/telephony#request-whatsapp-calling-permission). La respuesta llega por webhook.
3. Llama con `POST /v1/calls`, `channel: "whatsapp"` y la oferta SDP de tu cliente WebRTC en `session`.

Meta cobra las llamadas de WhatsApp directo a tu cuenta; Easyhook cobra su tarifa por minuto. El audio nunca pasa por Easyhook.

## Agentes de voz con IA {#voice-ai}

Puedes conectar tu cuenta de ElevenLabs en **Integraciones** y asignar un agente a cada número: uno para contestar y, si quieres, otro para llamar. El audio va directo entre el operador y ElevenLabs; el prompt, la voz y las herramientas se configuran en ElevenLabs.

Para llamadas entrantes, el agente puede contestar siempre o solo primero y pasar a tu equipo. Si activas la transferencia a humano, el agente puede pasar la llamada a tu equipo.

Para llamadas salientes con `handler: "ai"`:

- El contacto necesita un opt-in de voz registrado con [`POST /v1/consent`](/reference/consent#record-consent) y `channel: "voice"`.
- Easyhook permite un intento por hora y tres cada 24 horas por número y contacto.
- Solo funcionan por teléfono, no por WhatsApp.
- Puedes pasar datos al agente en `context` (valores simples, sin credenciales).

```json
{
  "channel": "phone",
  "handler": "ai",
  "from": "+13125550100",
  "to": "+13125550199",
  "max_duration_seconds": 900,
  "context": { "cliente_id": "crm-1842", "idioma": "es" }
}
```

## Eventos {#webhooks}

Suscríbete con `providers: ["sms"]` o `["voice"]`. Las llamadas de WhatsApp usan `voice`.

| Evento | Cuándo llega |
| --- | --- |
| `message.received`, `message.status` | SMS o MMS recibido, y cambios de entrega de los que envías |
| `call.initiated`, `call.ringing`, `call.answered`, `call.ended` | Ciclo de una llamada |
| `call.offered` | Una llamada entrante espera que un punto de atención la tome |
| `call.cost_updated` | Se calculó el costo final de la llamada |
| `number.renewal_due`, `number.renewed`, `number.grace`, `number.released` | Renta del número |

El formato de cada evento está en [Eventos de webhook](/webhooks).

# Telephony {#telecom}

With Telephony you buy your own numbers from the United States, Canada or Mexico to send and receive SMS and MMS and to make and receive calls. You can also call on WhatsApp from your WhatsApp numbers. Calls are answered from the portal, the mobile app, your own software or an AI voice agent.

## Buy a number {#buy}

From the portal (**Organization > Numbers**) or by API:

1. Busca números con [`GET /v1/telecom/numbers/available`](/reference/telephony#search-numbers). Cada resultado trae `activation_price`, `initial_period_price`, `monthly_price` y `due_today` en la moneda de tu saldo.
2. Compra con [`POST /v1/telecom/numbers/orders`](/reference/telephony#order-number), mandando los mismos importes. Si el precio cambió, la orden se rechaza con `telecom_price_changed` y no se cobra nada.

Some countries ask for regulatory documents before purchasing; The portal asks you for them if they are necessary. A number with SMS requires an active messaging profile for the destination country.

## What it costs {#pricing}

| Concepto | Cómo se cobra |
| --- | --- |
| Activación | Una vez, al comprar. |
| Primer periodo | Los días que quedan del mes de compra, incluido el día de hoy. Va en `due_today`. |
| Renta | Por adelantado, el día 1 de cada mes a las 00:00 UTC. |
| SMS y MMS | Por segmento o mensaje, entrantes y salientes, según la cotización. |
| Llamadas | Por segundo conectado; el costo depende de la dirección y el destino. |

Las cotizaciones en MXN ya incluyen la protección cambiaria: lo que ves es lo que se cobra. Si el saldo no alcanza para la renta, el número entra en periodo de gracia y después se libera; te enteras con los eventos `number.renewal_due`, `number.grace` y `number.released`.

## SMS and MMS {#sms}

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

## Calls {#calls}

To call, first register where the answer is: a browser, the app, your server or a SIP address ([Register a call point](/reference/telephony#register-call-endpoint)). Web, Android and iOS receive a WebRTC token.

Then start the call:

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

## Incoming calls {#inbound}

Cuando entra una llamada, Easyhook la ofrece a un solo punto de atención a la vez y te avisa con el webhook `call.offered`:

1. The point that answers the [take](/reference/telephony#claim-call). Only one wins.
2. On WhatsApp calls, [preaccept](/reference/telephony#pre-accept-call) with your SDP response, connect the audio and [accept](/reference/telephony#accept-call) with the same SDP.
3. If you can't, you [reject](/reference/telephony#decline-call) and move on to the next one.

By default, the agent assigned to the contact rings first, then the one who has not received calls for the longest time, and finally the owners and administrators. Each attempt sounds for 20 seconds. You change it with [call routing](/reference/telephony#update-call-routing).

## WhatsApp calls {#whatsapp-calling}

To call a client on WhatsApp you need their permission:

1. [Consulta el permiso](/reference/telephony#get-whatsapp-calling-permission). Si `start_call` está permitido, ya puedes llamar.
2. Si no, y Meta permite `send_call_permission_request`, [pídelo](/reference/telephony#request-whatsapp-calling-permission). La respuesta llega por webhook.
3. Llama con `POST /v1/calls`, `channel: "whatsapp"` y la oferta SDP de tu cliente WebRTC en `session`.

Meta charges WhatsApp calls directly to your account; Easyhook charges its rate per minute. The audio never goes through Easyhook.

## AI voice agents {#voice-ai}

You can connect your ElevenLabs account in **Integrations** and assign an agent to each number: one to answer and, if you want, another to call. The audio goes directly between the operator and ElevenLabs; the prompt, voice and tools are configured in ElevenLabs.

For incoming calls, the agent can answer always or only first and go to your team. If you activate transfer to human, the agent can transfer the call to your team.

Para llamadas salientes con `handler: "ai"`:

- El contacto necesita un opt-in de voz registrado con [`POST /v1/consent`](/reference/consent#record-consent) y `channel: "voice"`.
- Easyhook allows one attempt per hour and three every 24 hours per number and contact.
- They only work by phone, not WhatsApp.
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

## Events {#webhooks}

Suscríbete con `providers: ["sms"]` o `["voice"]`. Las llamadas de WhatsApp usan `voice`.

| Evento | Cuándo llega |
| --- | --- |
| `message.received`, `message.status` | SMS o MMS recibido, y cambios de entrega de los que envías |
| `call.initiated`, `call.ringing`, `call.answered`, `call.ended` | Ciclo de una llamada |
| `call.offered` | Una llamada entrante espera que un punto de atención la tome |
| `call.cost_updated` | Se calculó el costo final de la llamada |
| `number.renewal_due`, `number.renewed`, `number.grace`, `number.released` | Renta del número |

The format of each event is in [Webhook Events](/webhooks).

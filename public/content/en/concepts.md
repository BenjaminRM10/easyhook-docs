# How it works {#concepts}

Easyhook is a single API for WhatsApp, SMS, Messenger, Instagram, Telegram, TikTok, Mercado Libre, email and Live Chat. You connect each channel once in the portal and then send and receive with the same routes.

## Organization {#organization}

Todo pertenece a una organización: números y canales, llaves de API, saldo, webhooks e integraciones. Una llave trabaja solo dentro de su organización. Nunca mandes `tenant_id`: la organización sale de la llave, y si lo mandas la API responde `tenant_id_not_allowed`.

You can invite your team from the portal. Each person enters with their own account.

## Senders and `from` {#senders}

Un remitente es cada número o canal conectado. En cada envío, `from` dice cuál usar:

| Canal | Qué va en `from` |
| --- | --- |
| WhatsApp | Tu número en dígitos internacionales (`15550100002`) o su Phone Number ID. |
| SMS | Tu número de Easyhook en E.164 (`+13125550100`). |
| Messenger, Instagram | El ID de la página o de la cuenta. |
| Telegram | El ID de la cuenta o el `@usuario` del bot. |
| Correo | La dirección del buzón (`ventas@example.com`). |

`GET /v1/senders` lista los tuyos. Si el mismo valor existe en dos canales, la API responde `409 ambiguous_sender` y tienes que mandar `channel`. Easyhook nunca usa otro remitente por su cuenta.

## Keys and permissions {#keys}

Las llaves se crean en el portal, en **API**. Van en el encabezado `Authorization: Bearer eh_live_...`.

Cada llave tiene permisos por área (`messages:write`, `templates:read`, `webhooks:write`…) y puede limitarse a ciertos números o canales. Una llave para un agente de IA debería tener solo lo que necesita. La lista completa está en [Permisos de llaves](/permissions).

## WhatsApp's 24-hour window {#service-window}

WhatsApp allows free text, files, buttons and Flows to be sent only during the 24 hours following the client's last message. Outside of that window, only Meta-approved [templates](/guides/templates) can be submitted.

Si la ventana está cerrada, la API responde `409 customer_service_window_closed` y no envía nada. Los demás canales tienen sus propias reglas: Messenger e Instagram también limitan las respuestas en el tiempo; el correo no.

## Messages that arrive {#inbound}

Los mensajes de tus clientes llegan al Inbox del portal y, si creas una suscripción, a tu servidor por [webhook](/guides/webhooks). Todos los canales usan el mismo formato de evento: cambia `channel` y los IDs del proveedor. También puedes leer el historial con [Conversaciones](/reference/conversations).

## Collection {#billing}

Easyhook charges per use, with no monthly plan. The balance is recharged on the portal and does not expire.

- Each owner has 100 free Easyhook shipments per month, shared between their organizations.
- Receiving messages and webhook deliveries are not charged.
- Meta charges its WhatsApp fees separately, directly to your Meta account.
- Telephone numbers have activation, monthly income and consumption. See [Telephony](/telecom).

Si el saldo no alcanza, la API responde `402 insufficient_balance` y no ejecuta la operación.

## Safe retries {#idempotency}

Manda el encabezado `Idempotency-Key` con un valor único por operación, por ejemplo el ID del pedido. Si la red falla y repites la llamada con la misma llave, Easyhook no cobra dos veces, y en plantillas y envíos programados tampoco envía dos veces.

Cada error trae `retryable` y `delivery_state`. Solo reintenta cuando `retryable` es `true`. Con `delivery_state: "unknown"` el mensaje pudo haber llegado: revisa antes de reenviar. Más detalle en [Errores](/errors#format).

# Cómo funciona {#concepts}

Easyhook es una sola API para WhatsApp, SMS, Messenger, Instagram, Telegram, TikTok, Mercado Libre, correo y Live Chat. Conectas cada canal una vez en el portal y después envías y recibes con las mismas rutas.

## Organización {#organization}

Todo pertenece a una organización: números y canales, llaves de API, saldo, webhooks e integraciones. Una llave trabaja solo dentro de su organización. Nunca mandes `tenant_id`: la organización sale de la llave, y si lo mandas la API responde `tenant_id_not_allowed`.

Puedes invitar a tu equipo desde el portal. Cada persona entra con su propia cuenta.

## Remitentes y `from` {#senders}

Un remitente es cada número o canal conectado. En cada envío, `from` dice cuál usar:

| Canal | Qué va en `from` |
| --- | --- |
| WhatsApp | Tu número en dígitos internacionales (`15550100002`) o su Phone Number ID. |
| SMS | Tu número de Easyhook en E.164 (`+13125550100`). |
| Messenger, Instagram | El ID de la página o de la cuenta. |
| Telegram | El ID de la cuenta o el `@usuario` del bot. |
| Correo | La dirección del buzón (`ventas@example.com`). |

`GET /v1/senders` lista los tuyos. Si el mismo valor existe en dos canales, la API responde `409 ambiguous_sender` y tienes que mandar `channel`. Easyhook nunca usa otro remitente por su cuenta.

## Llaves y permisos {#keys}

Las llaves se crean en el portal, en **API**. Van en el encabezado `Authorization: Bearer eh_live_...`.

Cada llave tiene permisos por área (`messages:write`, `templates:read`, `webhooks:write`…) y puede limitarse a ciertos números o canales. Una llave para un agente de IA debería tener solo lo que necesita. La lista completa está en [Permisos de llaves](/permissions).

## La ventana de 24 horas de WhatsApp {#service-window}

WhatsApp deja enviar texto libre, archivos, botones y Flows solo durante las 24 horas siguientes al último mensaje del cliente. Fuera de esa ventana solo se pueden enviar [plantillas](/guides/templates) aprobadas por Meta.

Si la ventana está cerrada, la API responde `409 customer_service_window_closed` y no envía nada. Los demás canales tienen sus propias reglas: Messenger e Instagram también limitan las respuestas en el tiempo; el correo no.

## Mensajes que llegan {#inbound}

Los mensajes de tus clientes llegan al Inbox del portal y, si creas una suscripción, a tu servidor por [webhook](/guides/webhooks). Todos los canales usan el mismo formato de evento: cambia `channel` y los IDs del proveedor. También puedes leer el historial con [Conversaciones](/reference/conversations).

## Cobro {#billing}

Easyhook cobra por uso, sin plan mensual. El saldo se recarga en el portal y no vence.

- Cada dueño tiene 100 envíos al mes sin cargo de Easyhook, compartidos entre sus organizaciones.
- Recibir mensajes y las entregas de webhook no se cobran.
- Meta cobra aparte sus tarifas de WhatsApp, directo a tu cuenta de Meta.
- Los números de Telefonía tienen activación, renta mensual y consumo. Ver [Telefonía](/telecom).

Si el saldo no alcanza, la API responde `402 insufficient_balance` y no ejecuta la operación.

## Reintentos seguros {#idempotency}

Manda el encabezado `Idempotency-Key` con un valor único por operación, por ejemplo el ID del pedido. Si la red falla y repites la llamada con la misma llave, Easyhook no cobra dos veces, y en plantillas y envíos programados tampoco envía dos veces.

Cada error trae `retryable` y `delivery_state`. Solo reintenta cuando `retryable` es `true`. Con `delivery_state: "unknown"` el mensaje pudo haber llegado: revisa antes de reenviar. Más detalle en [Errores](/errors#format).

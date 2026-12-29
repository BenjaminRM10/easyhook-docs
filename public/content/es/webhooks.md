# Easyhook Webhooks

Última actualización: 2026-12-28

Easyhook envía un objeto JSON compacto por evento. El formato es compartido por
WhatsApp, Messenger, Instagram, Telegram, Gmail, Outlook, IMAP/SMTP email,
Mercado Libre, TikTok Business Messaging, SMS/MMS y llamadas de voz.

Los eventos de ciclo de vida de Telecom utilizan `number.*`, incluido `number.renewal_due`,
`number.renewed`, `number.grace` y `number.released`. Suscríbete con el proveedor
`sms`, `voice` o `*` según proceda.

Para Telecom, suscríbete al proveedor `sms` o `voice`. Los selectores compatibles incluyen
`message.*` y `call.*`; actualmente los eventos concretos incluyen `message.received`,
`message.status`, `call.initiated`, `call.answered`, `call.hangup`, y
`call.transfer_started`.

## Alertas de saldo y recarga automática

En **Organización → Alertas y recarga**, los propietarios y administradores pueden apagar las alertas o cambiar el umbral. El valor inicial es 50 MXN o 5 USD, también para SPEI y Conekta. El portal muestra un aviso y los propietarios y administradores activos reciben un correo.

Selecciona el alcance de organización y `"providers": ["*"]`. Usa `"events": ["wallet.low_balance", "wallet.depleted"]` para recibir solo estas alertas. Las suscripciones a todos los eventos también las reciben. Las claves restringidas por remitente y las suscripciones a un canal, WABA o teléfono quedan excluidas. Descarta duplicados por `id`.

- `wallet.low_balance` se emite cuando un cargo deja el saldo por debajo del umbral.
- `wallet.depleted` se emite al llegar a cero o cuando un cargo falla con `insufficient_balance`, aunque quede dinero. Si el saldo baja directamente a cero, solo se emite esta alerta.

Cada nivel se avisa una sola vez hasta que un abono deje el saldo por encima del umbral. Los importes están en centavos. El motivo es `debit` o `insufficient_balance`. El saldo corresponde al momento del evento.

```json
{
  "id": "2ecb65a3-c435-451a-bef4-8930064db200",
  "type": "wallet.low_balance",
  "channel": "easyhook",
  "wallet": {
    "currency": "MXN",
    "balance_cents": 4999,
    "threshold_cents": 5000,
    "reason": "debit",
    "occurred_at": "2026-12-28T12:30:00Z"
  }
}
```

La recarga automática empieza desactivada. Guarda una tarjeta en Stripe y elige el umbral, el monto (100–5,000 MXN o 10–500 USD) y un tope mensual obligatorio. Si el saldo ya está por debajo del umbral al guardar, puede haber un cargo inmediato. El tope incluye pagos pendientes y se reinicia el primer día de cada mes en UTC. Cambiar o quitar la tarjeta detiene los cargos automáticos futuros. Si el banco rechaza el cobro o exige autenticación, la recarga se pausa. Abre el enlace del correo para actualizar la tarjeta y reactivarla. Solo un pago verificado abona saldo. Los envíos fallidos no se repiten automáticamente.

## Restricciones de la llave de API

Elige un remitente en `GET /v1/webhooks/options`. Una suscripción fuera de la selección falla con `403 sender_not_allowed`. Con una llave limitada, `organization` y `waba` solo incluyen remitentes autorizados, incluso en lotes mixtos. Se excluyen eventos sin remitente verificable. La llave solo puede gestionar sus propias suscripciones permitidas. Las suscripciones nuevas creadas por API siguen los permisos actuales de la llave que las creó, incluso en reintentos y reenvíos de historial. Revocar esa llave detiene las entregas. Las suscripciones anteriores sin llave vinculada conservan su alcance original.

## Principios

- `id` es el único Easyhook UUID expuesto. Úsalo para deduplicar eventos.
- `channel` identifica al proveedor: `whatsapp`, `messenger`, `instagram`,
  `telegram`, `gmail`, `outlook`, `imap_smtp`, `mercadolibre`, `tiktok`, `sms`,
  o `voice`.
- Los identificadores de cuenta, contacto y mensaje provienen del proveedor, no de IDs internos de la base de datos de Easyhook.
- En telefonía, `account.id` siempre es el número empresarial adquirido, tanto en eventos entrantes como salientes. SMS/MMS usa `channel: "sms"` y el ciclo de vida de llamadas usa `channel: "voice"`. La modalidad no cambia la identidad de la conexión.
- Se omiten los bloques que no corresponden. Easyhook no envía campos de relleno con `null`.
- Los detalles específicos del proveedor para diagnóstico permanecen en el encabezado `X-Easyhook-Provider-Event`.
- Los payloads originales de Meta permanecen internos y no se reenvían al cliente.

### Telefonía

```json
{
  "id": "event_uuid",
  "type": "call.initiated",
  "channel": "voice",
  "account": { "id": "+13125550100" },
  "contact": { "id": "+13125550999", "phone": "+13125550999" },
  "call": {
    "id": "call_uuid",
    "direction": "inbound",
    "from": "+13125550999",
    "to": "+13125550100",
    "status": "ringing",
    "occurred_at": "2026-08-26T20:00:00.000Z"
  }
}
```

Los tipos de llamada incluyen `call.initiated`, `call.answered`, `call.ended` y
`call.cost_updated`. SMS/MMS reutiliza el bloque normalizado `message.*` y el mismo
número empresarial en `account.id`.

## Mensaje de texto

```json
{
  "id": "7ef9509d-8dc2-43d5-9887-1eb7abe3a12e",
  "type": "message.received",
  "channel": "whatsapp",
  "account": {
    "id": "123456789012345",
    "phone": "15550100002"
  },
  "contact": {
    "id": "15550100004",
    "name": "webgeoapm"
  },
  "message": {
    "id": "wamid.HBg...",
    "type": "text",
    "text": "como estas",
    "timestamp": "2026-07-10T23:03:40.000Z"
  }
}
```

El mismo evento de Messenger o Instagram solo cambia `channel` y los ID del proveedor:

```json
{
  "id": "event_uuid",
  "type": "message.received",
  "channel": "instagram",
  "account": { "id": "17841400000000001" },
  "contact": { "id": "IGSID_VALUE", "name": "Customer" },
  "message": {
    "id": "mid...",
    "type": "text",
    "text": "hello",
    "timestamp": "2026-07-11T16:37:02.000Z"
  }
}
```

TikTok utiliza el mismo sobre normalizado. `account.id` es el conectado
Business Account open ID, `contact.id` es el identificador de usuario estable TikTok,
y `message.thread_id` es el identificador de conversación requerido por TikTok.
Los tres valores y los ID de mensaje son opacos y no deben reformatearse.
Easyhook acepta `contact.id` o `message.thread_id` como `to` para una
conversación existente de TikTok. La selección de un botón de respuesta de TikTok
utiliza el mismo bloque `message.quick_reply` que los demás canales compatibles.
Las restricciones de privacidad del proveedor se emiten como un evento que no es
de mensaje, en lugar de fabricar datos de mensajes no disponibles.

Los proveedores de correo electrónico utilizan el mismo evento con campos específicos de correo electrónico:

```json
{
  "id": "event_uuid",
  "type": "message.received",
  "channel": "outlook",
  "account": { "id": "support@example.com", "name": "Support" },
  "contact": { "id": "customer@example.net", "name": "Customer" },
  "message": {
    "id": "provider-message-id",
    "type": "text",
    "text": "I need help",
    "subject": "Order 1048",
    "html": "<p>I need <strong>help</strong></p>",
    "thread_id": "provider-thread-id",
    "message_id_header": "<message@example.net>",
    "is_read": false,
    "inference_classification": "focused",
    "attachments": [{
      "media_asset_id": "asset_uuid",
      "filename": "invoice.pdf",
      "content_type": "application/pdf",
      "size": 48210
    }],
    "timestamp": "2026-07-27T16:37:02.000Z"
  }
}
```

`channel` también puede ser `gmail` o `imap_smtp`. Trata `message.html` como
entrada no confiable y renderízalo sólo después de sanitizarlo o dentro de un entorno aislado.

Las preguntas de Mercado Libre y los mensajes postventa utilizan el mismo sobre:

```json
{
  "id": "event_uuid",
  "type": "message.received",
  "channel": "mercadolibre",
  "account": { "id": "123456789", "name": "EASYHOOK_STORE" },
  "contact": { "id": "question:987654321", "name": "Comprador 456789" },
  "message": {
    "id": "question:987654321",
    "direction": "in",
    "type": "text",
    "text": "¿Todavía está disponible?",
    "from": "question:987654321",
    "to": "123456789",
    "timestamp": "2026-07-28T04:00:00.000Z"
  }
}
```

Usa `contact.id` o `message.from` como `to` al responder. Las preguntas de producto
llegan como `question:<id>` y las conversaciones postventa como `pack:<id>`.

## API pública de suscripciones

La clave de API determina la organización. Nunca enviar `tenant_id`.

Los alcances de WhatsApp siguen la misma jerarquía de tres niveles que se muestra en el portal Easyhook y n8n:

1. **Organización**: cada WABA conectado y número propiedad de la clave API.
2. **WABA**: cada número dentro de una cuenta de negocio de WhatsApp.
3. **Phone**: un número específico de remitente WhatsApp.

Los portafolios de negocios de Meta se conservan internamente como metadatos del onboarding. No forman parte de los alcances públicos de Easyhook y nunca se requieren en las llamadas de la API del cliente. La identidad de una WABA se basa en el `waba_id` de Meta, no en su nombre visible.

| Método | Punto final | Propósito |
| --- | --- | --- |
| `GET` | `/v1/webhooks` | Lista las suscripciones. |
| `GET` | `/v1/webhooks/options` | Lista eventos, alcances y cuentas conectadas compatibles con la organización de la clave API. |
| `POST` | `/v1/webhooks` | Crear una suscripción y devolver su secreto una vez. |
| `GET` | `/v1/webhooks/{id}` | Lee una suscripción. |
| `PATCH` | `/v1/webhooks/{id}` | Reemplazar los eventos suscritos sin cambiar la URL, el secreto, la autenticación, el proveedor o el alcance. |
| `DELETE` | `/v1/webhooks/{id}` | Eliminar una suscripción. |
| `POST` | `/v1/webhooks/{id}/replay` | Reencola las entregas fallidas o agotadas de esta suscripción. |
| `POST` | `/v1/webhooks/{id}/history-replays` | Reenviar los mensajes de Historia almacenados o los contactos de App State. |
| `GET` | `/v1/webhooks/{id}/history-replays/{replay_id}` | Consulta el progreso del reenvío persistente. |

Crear una suscripción en toda la organización:

```bash
curl -X POST https://api.easyhook.dev/v1/webhooks \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Production CRM",
    "url": "https://crm.example.com/webhooks/easyhook",
    "providers": ["whatsapp"],
    "events": ["message.*", "status.*"],
    "auth_type": "hmac",
    "scope": { "type": "organization" }
  }'
```

Campos de creación:

| Campo | Necesidad | Significado |
| --- | --- | --- |
| `name` | Sí. | Nombre de suscripción legible por humanos. |
| `url` | Sí. | Destino HTTPS público. HTTP y URL inválidas son rechazadas. |
| `providers` | Sí | Uno o más proveedores: `whatsapp`, `messenger`, `instagram`, `telegram`, `gmail`, `outlook`, `imap_smtp`, `mercadolibre`, `tiktok`, `sms`, `voice` o `*`. Usa `*` sin combinarlo con otros valores. Las llamadas usan `voice` incluso cuando `data.provider` es `whatsapp`. |
| `events` | Sí | Uno o más filtros compatibles de `/v1/webhooks/options`. No se acepta una lista vacía. Usa `*` sin combinarlo con otros eventos. |
| `scope` | No | Objeto público de alcance. Si se omite, abarca toda la organización. |
| `auth_type` | No | `hmac` (predeterminado), `bearer`, `custom_header` o `none`. |
| `auth_header_name` | sólo para `custom_header` | Nombre de cabecera personalizado seguro. `Authorization`, cabeceras de transporte, y `X-Easyhook-*` están reservados. |

Actualizar sólo los eventos suscritos después de la creación:

```bash
curl -X PATCH https://api.easyhook.dev/v1/webhooks/WEBHOOK_ID \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "events": ["message.*", "status.*", "consent.updated"]
  }'
```

`events` reemplaza la selección anterior y debe contener al menos un evento
compatible con los proveedores actuales del webhook. Esta operación no rota ni
devuelve el secreto y tampoco vuelve a crear la suscripción.

La creación exitosa devuelve HTTP `201`. Guarda `secret` inmediatamente; las
operaciones de listado y consulta nunca lo vuelven a mostrar:

```json
{
  "webhook": {
    "id": "webhook_uuid",
    "name": "Production CRM",
    "url": "https://crm.example.com/webhooks/easyhook",
    "providers": ["whatsapp"],
    "events": ["message.*", "status.*"],
    "scope": { "type": "organization", "ref": null },
    "auth": { "type": "hmac", "header_name": null },
    "status": "active"
  },
  "secret": "whsec_..."
}
```

Alcances disponibles:

```json
{ "type": "organization" }
```

```json
{ "type": "phone", "from": "15550100002" }
```

```json
{ "type": "waba", "from": "15550100002" }
```

```json
{ "type": "channel", "from": "instagram_alias" }
```

Para `phone` y `waba`, Easyhook resuelve el alcance interno desde el número de
WhatsApp. Una suscripción de WABA recibe los eventos coincidentes de todos los
números conectados actualmente a esa WABA. Para `channel`, utiliza el alias
público devuelto para el canal de Messenger, Instagram, Telegram, Gmail,
Outlook, IMAP/SMTP o Mercado Libre. Nunca necesitas IDs internos de alcance ni
IDs del portafolio de negocios de Meta.

Los números de alcance de WhatsApp siguen la misma normalización internacional
que la API de mensajes: se acepta E.164 o sólo dígitos con código de país,
separadores visuales comunes, México `52`/`521` y móviles de Argentina
`54`/`549`. Easyhook no infiere el país de un número escrito sólo en formato nacional.

Descubre opciones válidas sin identificadores de codificación:

```bash
curl "https://api.easyhook.dev/v1/webhooks/options?provider=whatsapp&scope_type=phone" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

`provider` acepta `whatsapp`, `messenger`, `instagram`, `telegram`, `gmail`,
`outlook`, `imap_smtp`, `mercadolibre`, `tiktok`, `sms`, `voice`, `*`.
`scope_type` acepta `organization`, `waba`,
`phone`, `channel`. Los filtros de respuesta incompatibles combinaciones y
Devoluciones `providers`, `events`, `scope_types`, y `scope_identifiers`.
Usa cada `scope_identifiers[].value` tal cual en `scope.ref` o `scope.from` con el mismo proveedor y tipo de alcance. Conserva los prefijos como `gmail_`. Las referencias de canal inválidas devuelven `400 invalid_webhook_scope` y los remitentes sin permiso devuelven `403 sender_not_allowed`.

Repetir hasta 100 entregas fallidas. `sync_id` para reproducir las entregas fallidas más antiguas para el gancho:

```bash
curl -X POST https://api.easyhook.dev/v1/webhooks/WEBHOOK_ID/replay \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{ "sync_id": "SYNC_ID", "limit": 100 }'
```

Replay nunca crea un nuevo evento lógico. Se restablece los intentos de entrega y mantiene la clave original de la idempotencia.

## Filtros {#filters}
 {#filters}
Proveedores:

- `whatsapp`
- `messenger`
- `instagram`
- `telegram`
- `gmail`
- `outlook`
- `imap_smtp`
- `mercadolibre`
- `tiktok`
- `*`

Filtros comunes para eventos:

| Filtro | Recibimientos |
| --- | --- |
| `*` | Cada evento en el proveedor y alcance seleccionados. |
| `message.*` | Mensajes/reacciones entrantes en vivo. No incluye ecos de WhatsApp Business App o importaciones de historia. |
| `message.text`, `message.image`, `message.audio`, `message.video` | Un tipo de mensaje en vivo concreto. |
| `message.document` | Eventos de documentos WhatsApp. |
| `message.reaction` | WhatsApp, Messenger o Instagram reacciona cuando el proveedor los emite. |
| `message.edit` | WhatsApp, Messenger o Instagram edita cuando el proveedor los emite. |
| `message.button`, `message.interactive` | WhatsApp template-button, rapid-reply, list y Flow interactions. |
| `message.quick_reply` | Las selecciones de botones de respuesta se normalizaron a través de WhatsApp, Messenger, Instagram y Telegram. |
| `message.file` | Eventos de archivos Messenger/Instagram. |
| `status.*` | WhatsApp entrega, lee y estado de fracaso. |
| `status.failed` | Sólo fallaron los estados de mensajes de WhatsApp. |
| `scheduled.*` | Creación de mensajes programados, aceptación exitosa del proveedor, fallo de ejecución terminal y cancelación. |
| `template.*` | Actualizaciones de plantilla de WhatsApp. |
| `flow.submission.*` | WhatsApp Flow responde. |
| `smb_message_echo.*` | Mensajes/reacciones enviados desde la App Business de WhatsApp en coexistencia. |
| `smb_app_state_sync.*` | Actualizaciones de contacto/app de coexistencia. |
| `user_preferences.*` | Qué cambia la preferencia de marketing de WhatsApp. |
| `history.*` | Sincronización de historia de la coexistencia. |
| `account_update.*` | Actualizaciones de conexión de cuenta WhatsApp. |
| `onboarding.*` | Alojado en el ciclo de vida. |
| `consent.updated` | El estado de consentimiento de servicio o marketing de un contacto cambió. |
| `contact.updated` | Los metadatos de contacto Easyhook-local WhatsApp cambiaron a través de la API pública. |

Los proveedores de correo electrónico usan el mismo `message.*` suscripción como los otros canales.
Su normalización `message` bloque añade `subject`, opcional `html`, `thread_id`,
`message_id_header`, `in_reply_to` y `references`. Usa `message.id` como
`reply_to_message_id` cuando se responde a través de `POST /v1/messages/email`Render
`html` como contenido no confiable y utilizar los valores de rosca/cabeza cuando sea necesario.

Filtrar utiliza el nombre del evento del proveedor. `type` restos mortales
estandarizado. Usa `smb_message_echo.*` para mensajes enviados desde la aplicación
WhatsApp Business. Usa `message.*` sólo para mensajes entrantes y `history.*`
por separado para conversaciones importadas, estas familias nunca se superponen.

## Tipos de evento

### Respuestas y ecos de Messenger e Instagram

Las respuestas de texto y multimedia conservan `message.reply_to.message_id`
cuando Meta proporciona la referencia al mensaje citado. Suscríbete por
separado a `message_echo.*` con los proveedores `messenger` e `instagram` para
recibir ecos salientes como `type: "message.echo"`, `message.direction: "out"`
y `message.source: "meta_echo"`. `account.id` identifica al negocio y
`contact.id` al cliente. Los ecos pueden proceder de las aplicaciones de Meta
o de envíos por API; su disponibilidad depende de los eventos que Meta emita.
Nunca respondas automáticamente a un eco.

`message.*` sigue siendo solo entrante; `*` incluye los ecos. Agrega
`message_echo.*` a los filtros actuales mediante `PATCH /v1/webhooks/{id}`,
conservando los demás eventos deseados. También aparece en el selector dinámico
de n8n. Deduplica por `id` del evento y `message.id`; la entrega es al menos una
vez. Recibir un eco no cobra un envío saliente; aplican las políticas normales
de entrega y cuota de webhooks. Cambiar la suscripción no reenvía ecos antiguos.

| Público `type` | Bloque principal |
| --- | --- |
| `message.received` | `message` |
| `message.echo` | `message` |
| `message.media_available` | `message`; actualizar el mensaje existente con el mismo `message.id` |
| `message.edit` / normalizado `message.received` | `message.edit.original_message_id`; actualizar el mensaje original en lugar de insertar otro |
| `message.revoke` / normalizado `message.received` | `message.revoke.original_message_id`; marque el mensaje original como eliminado |
| `message.system` / normalizado `message.received` | `message.system`; evento de WhatsApp informativo como un número de teléfono cambiado |
| `message.sent` | `status` |
| `message.delivered` | `status` |
| `message.read` | `status` |
| `message.failed` | `status` |
| `message.status_updated` | `status` para un estado futuro o desconocido del proveedor |
| `scheduled.created` | `scheduled_message` |
| `scheduled.sent` | `scheduled_message`; Easyhook recibió un WAMID de Meta |
| `scheduled.failed` | `scheduled_message`; Fallo de ejecución terminal |
| `scheduled.cancelled` | `scheduled_message` |
| `flow.submitted` | `flow` |
| `template.status_changed` | `template` |
| `template.quality_changed` | `template` |
| `template.category_changed` | `template` |
| `template.components_changed` | `template` |
| `account.updated` | `account_update` |
| `contact.updated` | `contact_update` |
| `user.preference_updated` | `user_preference` |
| `consent.updated` | `consent` |
| `onboarding.created` | `onboarding` |
| `onboarding.completed` | `onboarding` |
| `sync.failed` | `sync` para fallos del ciclo de vida o `error` para un fallo terminal de un elemento o del proveedor. |
| `sync.started` | `sync` |
| `sync.progress` | `sync` |
| `sync.completed` | `sync` |
| `event.received` | Evento de respaldo específico del proveedor; puede ignorarse si el consumidor no lo admite. |

Los eventos desconocidos de proveedores futuros se entregan como
`event.received`. Los consumidores deben ignorar bloques superiores y valores
de enum desconocidos, en lugar de rechazar toda la solicitud.

## Contrato JSON completo

Cada entrega que no es un lote tiene esta forma lógica. Los campos que no
corresponden se omiten; no se envían como `null`.

```json
{
  "id": "easyhook_event_uuid",
  "type": "message.received",
  "channel": "whatsapp",
  "account": {},
  "contact": {},
  "message": {},
  "status": {},
  "template": {},
  "flow": {},
  "onboarding": {},
  "scheduled_message": {},
  "sync": {},
  "account_update": {},
  "contact_update": {},
  "error": {}
}
```

Sólo `id`, `type` y `channel` son obligatorios. Los demás bloques dependen de
`type`.

### Correlación de mensajes programados

Suscríbete a `scheduled.*` junto con `status.*` cuando una aplicación programe mensajes.

`scheduled.created`, `scheduled.sent`, `scheduled.failed`, y `scheduled.cancelled` porta:

```json
{
  "id": "easyhook_event_uuid",
  "type": "scheduled.sent",
  "channel": "whatsapp",
  "account": { "id": "123456789012345", "phone": "15550100002" },
  "scheduled_message": {
    "id": "scheduled_message_uuid",
    "client_reference": "crm-reminder-456",
    "kind": "whatsapp_template",
    "status": "sent",
    "scheduled_at": "2026-07-03T00:30:00.000Z",
    "attempt_count": 0,
    "message_id": "wamid.HBg...",
    "provider_status": "accepted",
    "delivery_state": "accepted"
  }
}
```

Los eventos posteriores de estado de Meta siguen siendo `message.sent`,
`message.delivered`, `message.read` y `message.failed`. Su bloque `status`
incluye la misma correlación:

```json
{
  "type": "message.delivered",
  "status": {
    "message_id": "wamid.HBg...",
    "scheduled_message_id": "scheduled_message_uuid",
    "client_reference": "crm-reminder-456",
    "recipient_id": "13125550199",
    "timestamp": "2026-07-03T00:30:03.000Z"
  }
}
```

Los eventos de estado fallido conservan el arreglo `errors` de Meta y agregan
un `status.error` normalizado cuando Easyhook puede identificar la causa:

```json
{
  "type": "message.failed",
  "status": {
    "message_id": "wamid.HBg...",
    "recipient_id": "13125550199",
    "errors": [{
      "code": 131053,
      "title": "Media upload error",
      "error_data": {
        "details": "Sticker with dimensions 406x379 has incorrect dimensions, expected dimension: 512x512"
      }
    }],
    "error": {
      "code": "invalid_sticker_dimensions",
      "message": "Sticker must be exactly 512x512 pixels. Received 406x379.",
      "provider_code": 131053,
      "retryable": false,
      "details": {
        "width": 406,
        "height": 379,
        "expected_width": 512,
        "expected_height": 512
      }
    }
  }
}
```

Usa `status.error.code` para la lógica de la aplicación y conserva el arreglo
original `errors` para diagnóstico. Un evento `message.failed` es terminal,
salvo que el error normalizado indique explícitamente `retryable: true`.

Para errores frecuentes de entrega de WhatsApp, `status.error.details` también
incluye una `category` y una `action` prácticas. Cuando Meta publica un periodo
seguro para reintentar, Easyhook incluye `retry_after_seconds` en el mismo objeto:

| Código de Meta | `category` | Acción recomendada |
| --- | --- | --- |
| `130472` | `recipient_experiment` | No reintentes automáticamente. Usa otro canal o espera hasta que el destinatario ya no forme parte del experimento de Meta. |
| `131026` | `recipient_unreachable` | Verifica que el destinatario pueda escribirle al negocio, no lo haya bloqueado, haya aceptado los términos actuales de WhatsApp y utilice una versión reciente de la app. |
| `131049` | `marketing_frequency_limit` | No reintentes el template de marketing durante al menos `86400` segundos. |

Estos campos orientan únicamente sobre la entrega fallida; no autorizan usar
otra categoría de mensaje, destinatario, remitente ni organización como fallback.

Trata la entrega de webhooks como at-least-once. Deduplica los eventos de ciclo
de vida por el `id` superior y los estados por `status.message_id` junto con el
`type` público. Después de una interrupción del webhook, reconcilia el estado
con `GET /v1/scheduled-messages/{id}`.

### `account`

| Campo | Tipo | Significado |
| --- | --- | --- |
| `id` | string | ID del número de WhatsApp, de la página de Facebook o de la cuenta de Instagram. Un evento de WhatsApp sin ID de número puede usar el ID de la WABA. |
| `phone` | string | Número empresarial de WhatsApp en formato internacional, cuando está disponible. |
| `name` | string | Nombre visible de la página de Messenger o de la cuenta de Instagram, cuando está disponible. |

### `contact`

| Campo | Tipo | Significado |
| --- | --- | --- |
| `id` | string | Identificador remoto del proveedor que se puede usar para dirigir mensajes. En WhatsApp puede ser un teléfono o un identificador de usuario limitado al negocio (BSUID); no contiene necesariamente sólo dígitos. |
| `phone` | string o null | Teléfono WhatsApp en dígitos internacionales, cuando Meta lo proporciona. Puede faltar en conversaciones identificadas por nombre de usuario. |
| `user_id` | string o null | BSUID de WhatsApp, como `MX.EXAMPLE_CONTACT_ID`. Úsalo preferentemente como clave estable del contacto cuando esté presente. |
| `parent_user_id` | string o null | BSUID padre opcional, como `MX.ENT.EXAMPLE_PARENT_ID`, cuando Meta habilita la identidad entre portafolios vinculados para el negocio. |
| `username` | string o null | Nombre de usuario opcional de WhatsApp, sin `@`. |
| `country_code` | string o null | Código de país opcional proporcionado por WhatsApp. |
| `name` | string | Nombre del contacto o perfil proporcionado por el proveedor, cuando está disponible. |

### `message`

| Campo | Tipo | Significado |
| --- | --- | --- |
| `id` | string | ID del mensaje del proveedor (`wamid`/`mid`). Es la clave principal de idempotencia de un mensaje. |
| `direction` | `in` o `out` | Dirección del mensaje cuando Easyhook puede determinarlo. |
| `source` | string | `history`, `whatsapp_business_app` u otra fuente del proveedor cuando corresponda. |
| `from` | string | Identificador del remitente en el proveedor. |
| `to` | string | Identificador del destinatario en el proveedor. |
| `type` | string | `text`, `button`, `edit`, `interactive`, `image`, `audio`, `video`, `document`, `file`, `sticker`, `reaction`, `unsupported` o un tipo futuro del proveedor. |
| `text` | string | Cuerpo de mensajes de texto o editados, y título visible seleccionado en botones, respuestas rápidas o listas. |
| `subject` | string | Asunto del correo en Gmail, Outlook e IMAP/SMTP. |
| `html` | string | HTML original del correo, cuando existe. Trátalo como contenido no confiable. |
| `thread_id` | string | Identificador del hilo de correo del proveedor. |
| `message_id_header` | string | Encabezado RFC Message-ID. |
| `in_reply_to` | string | Message-ID RFC del mensaje padre. |
| `references` | string | Cadena de referencias RFC. |
| `attachments` | array | Adjuntos normalizados del correo, incluidos los ID protegidos de medios de Easyhook. |
| `media` | objeto | Metadatos de medios normalizados que se describen a continuación. |
| `reaction` | objeto | Mensaje objetivo y emoji. |
| `button` | objeto | Respuesta a un botón de plantilla de WhatsApp con `text` y `payload` del proveedor. |
| `interactive` | objeto | Respuesta interactiva de WhatsApp con `type` y un bloque `button_reply` o `list_reply`. |
| `edit` | objeto | ID de mensaje original, tipo de reemplazo y texto de reemplazo. |
| `referral` | objeto | Contexto de referencia de Click-to-WhatsApp/provider. |
| `unsupported` | objeto | Tipo de proveedor sin soporte y errores. |
| `timestamp` | string ISO 8601 | Fecha y hora original del proveedor después de normalizarla. |
| `history` | objeto | Metadatos de hilo, estado y lote de History. |

`message.media` puede contener:

| Campo | Tipo | Significado |
| --- | --- | --- |
| `id` | string | ID del medio en Meta, cuando está disponible. |
| `mime_type` | string | Tipo MIME. |
| `url` | string | URL de descarga autenticada por Easyhook o URL utilizable del proveedor. |
| `caption` | string | Pie del medio. |
| `filename` | string | Nombre original del documento o archivo. |
| `sha256` | string | Hash del proveedor o archivo, cuando está disponible. |
| `size` | número | Tamaño en bytes. |
| `expires_at` | string ISO 8601 | Vencimiento de la URL o del recurso, cuando corresponde. |

`message.reply_to.message_id` identifica el mensaje original para una línea
respuesta. `message.reaction` contiene `message_id`, `action`, y opcional `emoji`
o nombre de reacción del proveedor. `action: "unreact"` elimina la reacción anterior.
`message.edit` contiene `original_message_id`, `type`, `text`, y opcional
`num_edit`; actualizar el mensaje original en lugar de insertar un segundo mensaje.
`message.unsupported` contiene `type` y opcionales
`errors[]`. `message.history` puede contener `thread_id`, `status`, `phase`,
`chunk_order`, y `progress`.

Para las respuestas a botones de WhatsApp, nunca infieras la acción seleccionada a
partir de la definición de la plantilla. Easyhook conserva los valores enviados por Meta:

```json
{
  "message": {
    "type": "button",
    "text": "Confirmar asistencia",
    "button": {
      "text": "Confirmar asistencia",
      "payload": "confirm_attendance"
    }
  }
}
```

Las respuestas rápidas interactivas y las selecciones de listas usan el campo visible
`message.text` como conveniencia y conservan su identificador estructurado:

```json
{
  "message": {
    "type": "interactive",
    "text": "Necesito cambiarla",
    "interactive": {
      "type": "button_reply",
      "button_reply": {
        "id": "change_attendance",
        "title": "Necesito cambiarla"
      }
    }
  }
}
```

Para una automatización multicanal nueva, usa `message.quick_reply.payload`.
Easyhook también preserva los campos de WhatsApp específicos para proveedores
`message.button.payload`, `message.interactive.button_reply.id`, y
`message.interactive.list_reply.id` por compatibilidad. Usa `message.text` sólo
como etiqueta visible. Si un proveedor omite un identificador, Easyhook lo deja
ausente en lugar de adivinarlo.

### Respuestas rápidas multicanal

Los botones de respuesta seleccionados en WhatsApp, Messenger, Instagram o Telegram usan el
filtro de eventos `message.quick_reply`. El evento público se normaliza así:

```json
{
  "id": "event_uuid",
  "type": "message.received",
  "channel": "instagram",
  "account": { "id": "17841400000000001" },
  "contact": { "id": "17841400000000002" },
  "message": {
    "id": "mid...",
    "direction": "in",
    "type": "quick_reply",
    "text": "Ventas",
    "quick_reply": {
      "title": "Ventas",
      "payload": "sales"
    }
  }
}
```

Usa `message.quick_reply.payload` como valor estable de enrutamiento. Una suscripción
a `message.*` también recibe este evento; no suscribirse a ambos filtros en
automatizaciones separadas a menos que el procesamiento duplicado sea intencional.

### Respuestas, reacciones y ediciones de canales cruzados

Easyhook utiliza los mismos campos normalizados cuando WhatsApp, Messenger o Instagram
proporciona el evento subyacente:

- Respuesta en línea: `message.reply_to.message_id`.
- Reacción: `message.reaction.message_id`, `action`, y opcional `emoji`.
- Editar: `message.edit.original_message_id`, `text`, y opcional `num_edit`.

Las capacidades de los proveedores no son idénticas. Meta actualmente expone
reacciones y ediciones de Messenger e Instagram. Los mensajes entrantes de WhatsApp
e Instagram pueden incluir referencias al mensaje citado. Easyhook normaliza
`context.id` de WhatsApp y `reply_to.mid` de Instagram como
`message.reply_to.message_id`. Meta no expone la eliminación o anulación de envío de Messenger o
Instagram como un webhook equivalente, por lo que Easyhook no infiere ni fabrica
esos eventos. Ignora los campos opcionales desconocidos y procesa sólo los eventos
que realmente se entregaron.

Las referencias a mensajes citados también usan `message.reply_to.message_id`
para respuestas dentro del mismo chat de Telegram, mensajes referenciados de
TikTok y respuestas de Easyhook Live Chat. El campo se omite cuando el evento
entrante no contiene una referencia. La referencia no incluye el texto del
mensaje original; resuélvela dentro de la misma cuenta y conversación. Los ID
de mensajes de Telegram pertenecen a su chat. Email conserva sus referencias
RFC en `message.in_reply_to` y `message.references`. SMS/MMS no proporciona una
referencia a un mensaje citado.

No se requiere ninguna suscripción ni configuración adicional de la cuenta.
n8n conserva este campo tanto en eventos normales como en lotes de History
expandidos. Los eventos ya entregados no se reenvían automáticamente cuando
cambia la normalización.

### Eliminaciones de WhatsApp y avisos del sistema

Suscríbete a los eventos del proveedor `message.revoke` y `message.system`.
Son eventos de mensaje normalizados, por lo que el `type` superior entregado es
`message.received`; enruta la operación mediante `message.type`:

```json
{
  "id": "event_uuid",
  "type": "message.received",
  "channel": "whatsapp",
  "account": { "id": "123456789012347", "phone": "15550100005" },
  "contact": { "id": "15550100006" },
  "message": {
    "id": "wamid.edit-event",
    "type": "edit",
    "text": "Texto corregido",
    "edit": {
      "original_message_id": "wamid.original",
      "type": "text",
      "text": "Texto corregido"
    },
    "timestamp": "2026-07-31T13:33:03.000Z"
  }
}
```

```json
{
  "id": "event_uuid",
  "type": "message.received",
  "channel": "whatsapp",
  "message": {
    "id": "wamid.revoke-event",
    "type": "revoke",
    "revoke": { "original_message_id": "wamid.original" },
    "timestamp": "2026-07-31T11:28:57.000Z"
  }
}
```

```json
{
  "id": "event_uuid",
  "type": "message.received",
  "channel": "whatsapp",
  "message": {
    "id": "wamid.system-event",
    "type": "system",
    "system": {
      "type": "user_changed_number",
      "body": "User A changed from 15550100007 to 15550100008",
      "wa_id": "15550100008"
    },
    "timestamp": "2026-07-30T02:34:03.000Z"
  }
}
```

Reglas de consumo:

- Para `edit`, encontrar la fila existente por `message.edit.original_message_id`,
  sustituir su texto por `message.edit.text` (o `message.text`), y marcarlo como
  editado. No inserte un segundo mensaje de chat.
- Para `revoke`, busca la fila existente por
  `message.revoke.original_message_id`, marcarlo como revocado, y ocultar o limpiar
  su contenido. No insertes un mensaje de chat independiente.
- Para `system`, muestra `message.system.body` como aviso informativo. En
  `user_changed_number`, usa `message.system.wa_id` como la nueva identidad de
  WhatsApp según la política de contactos de la aplicación.
- Deduplica cada webhook por su `id` superior. Usa el WAMID original para actualizar
  el mensaje; `message.id` identifica el evento de edición, revocación o sistema.
- Nunca renderices estos eventos como un mensaje vacío genérico cuando esté presente
  su bloque especializado.

### `status`

| Campo | Tipo | Significado |
| --- | --- | --- |
| `message_id` | string | ID del mensaje del proveedor cuyo estado cambió. |
| `recipient_id` | string | Número principal del destinatario, cuando Meta lo proporciona. |
| `recipient_user_id` | string | BSUID del destinatario. Meta lo incluye en eventos de estado de WhatsApp. |
| `parent_recipient_user_id` | string | BSUID padre opcional para portafolios vinculados compatibles. |
| `timestamp` | string ISO 8601 | Fecha y hora del estado del proveedor. |
| `conversation` | objeto | Metadatos de conversación y ventana de precios de Meta. |
| `pricing` | objeto | Campos de precios de Meta, conservados como un objeto compacto. |
| `errors` | array | Objetos de error de Meta, cuando los proporciona. |

`status.conversation` puede contener `id`, `expires_at`, `origin`, y
`free_entry_point`. Una entrega fallida debe manejarse mediante `status.errors`
sin asumir un esquema de error de proveedor fijo.

### `template`

| Campo | Tipo | Significado |
| --- | --- | --- |
| `id` | string | ID de la plantilla en Meta. |
| `name` | string | Nombre de la plantilla. |
| `language` | string | Código de idioma de la plantilla. |
| `status` | string | Estado informado por el evento de actualización de Meta. |
| `quality` | string | Nuevo valor de calidad. |
| `category` | string | Nuevo valor de categoría. |
| `reason` | string | Código o texto del motivo informado por Meta. |
| `description` | string | Descripción del proveedor. |

### `flow`

| Campo | Tipo | Significado |
| --- | --- | --- |
| `submission_id` | string | Identidad estable del envío en Easyhook o el proveedor. |
| `id` | string | ID del Flow en Meta. |
| `name` | string | Nombre del Flow. |
| `token` | string | Token de correlación de la aplicación enviado al ejecutar el Flow. |
| `action` | string | Acción del Flow, normalmente `complete`. |
| `screen` | string | ID de la última pantalla o de la pantalla enviada. |
| `data` | objeto | Campos enviados por el Flow. Trata sus claves como datos dinámicos definidos por el Flow. |

### `onboarding`

| Campo | Tipo | Significado |
| --- | --- | --- |
| `id` | cadena | ID de la sesión de onboarding alojado. |
| `status` | cadena | Estado de la sesión. |
| `url` | cadena | URL del onboarding alojado, cuando corresponda. |
| `expires_at` | fecha ISO 8601 | Caducidad de la sesión. |
| `organization` | objeto | Propietario de datos de la organización Easyhook: `name`, `slug`, y público opcional `logo_url`. |
| `signup_mode` | cadena | `cloud_api` o `coexistence`. |
| `customer_name`, `customer_email` | cadena | Referencias opcionales proporcionadas por el cliente. |
| `return_url` | cadena | URL a la que vuelve el navegador al terminar. |
| `metadata` | objeto | Metadatos de correlación proporcionados por el cliente. |
| `waba`, `phone` | objeto | Detalles de los activos de Meta conectados al completar el onboarding. |

### `call`

Los eventos de voz usan el proveedor público `voice` para el enrutamiento
normalizado y conservan el proveedor subyacente (`telnyx` o `whatsapp`) en
`data.provider`.

| Campo | Tipo | Significado |
| --- | --- | --- |
| `call_id` | UUID | Identidad estable de la llamada en Easyhook. |
| `provider` | cadena | `telnyx` o `whatsapp`. |
| `direction` | cadena | `inbound` o `outbound`. |
| `from`, `to` | cadena | Participantes normalizados de la llamada. |
| `endpoint_id` | UUID | Endpoint al que se ofrece o que mantiene actualmente la llamada. |
| `external_agent_id` | cadena | Identidad de agente API/SIP definida por el cliente, cuando corresponda. |
| `sequence` | entero | Número del intento de enrutamiento. |
| `lease_until` | fecha ISO 8601 | Momento en que Easyhook avanzará al siguiente destino. |
| `conversation_type`, `conversation_id` | cadena | Conversación vinculada del Inbox, cuando se puede resolver. |
| `transfer_destination` | cadena E.164 | Destino externo configurado cuando se emite `call.transfer_started`. |

Suscríbete a `call.offered` para hacer sonar una aplicación del cliente y reclama
la llamada de forma atómica con `POST /v1/calls/{id}/actions/claim`.
`call.claimed` confirma el endpoint ganador. Los eventos del proveedor, como
`call.ringing`, `call.answered`, `call.connect`, `call.hangup` y
`call.terminate`, concilian el estado final. No hagas sonar un endpoint que no
aparezca en el evento `call.offered` vigente. `call.transfer_started` confirma
que Easyhook reservó saldo de la organización y aceptó una transferencia
gestionada al número externo configurado; el uso final se concilia mediante el
ciclo de vida firmado de Telnyx.

Las respuestas al permiso de llamada de WhatsApp llegan como un mensaje
interactivo entrante `message.interactive.call_permission_reply`, que contiene
la respuesta de Meta, su vigencia, fecha de expiración y origen.

### `sync`

Los eventos de ciclo de vida pueden contener `id`, `status`, `media_mode`, `progress`,
`history_events`, `state_events`, `media_pending`, `media_completed`, `phase`,
`chunk_order`, `error`, y `updated_at`.

### Bloques de actualización y error

- `account_update`: `event`, `phone_number`, y proveedor `details`.
- `contact_update`: `type`, `action`, `provider_id`, `user_id`, `name`, y
  `timestamp`.
- `error`: `code`, `title`, `message`, y opcionalmente
  `provider_message_id`.

No requieren todos los campos opcionales documentados. Meta omite campos dependiendo de
canal, tipo de mensaje, permisos de cuenta y ruta de generación de eventos.

## Historia de la coexistencia

El historial de WhatsApp Business App en Coexistence se normaliza con los mismos
eventos públicos de mensajes que el tráfico en vivo:

- Los mensajes recibidos de un contacto usan `type: message.received` y `message.direction: in`.
- Los mensajes enviados previamente por el negocio usan `type: message.echo` y `message.direction: out`.
- Ambos incluyen `message.source: history` para distinguir el historial sincronizado de los eventos en vivo.
- Ambos incluyen `message.from` y `message.to`, de modo que el consumidor no tenga que inferir los participantes a partir de la dirección.
- `message.history` puede incluir `thread_id`, `status`, `phase`, `chunk_order`, y `progress` cuando Meta los suministra.

Las cargas de historial se reconocen y persisten antes del procesamiento
asíncrono. Easyhook procesa y entrega hasta 100 eventos por lote. Los IDs de
mensaje duplicados de Meta no generan mensajes almacenados duplicados.

La sincronización inicial de App State forma parte del onboarding. Importar
mensajes históricos es una operación explícita con un costo único de `USD 2` o
`MXN 40` por número de Meta; las importaciones existentes quedan exentas, y
reconectar o reanudar lotes guardados no vuelve a cobrar. Sólo puede ejecutarse
una importación histórica a la vez por número de WhatsApp. Una organización
puede procesar hasta dos números simultáneamente; es un límite de equidad, no
de números conectados ni de importaciones totales. Suscríbete a `history.*` y
`smb_app_state_sync.*` antes de solicitarla, mantén el endpoint disponible y
considera que las cuentas grandes pueden continuar importando en segundo plano.

Meta documenta la historia como una importación de hasta 180 días y excluye las conversaciones de grupo. No es la copia de seguridad completa de iCloud/Google Drive del teléfono. Ver el oficial de Meta [History webhook reference](https://developers.facebook.com/documentation/business-messaging/whatsapp/webhooks/reference/history) y [SMB App State Sync reference](https://developers.facebook.com/documentation/business-messaging/whatsapp/webhooks/reference/smb_app_state_sync).

Las importaciones históricas nunca activan el manejo de palabras clave de
consentimiento en vivo ni repiten los efectos de una entrega de Flow. Sólo
reconstruyen el historial y emiten los eventos `history.*` suscritos.

Suscríbete a `history.*` antes de conectar o solicitar una sincronización de
Coexistence cuando el destino necesite la importación completa. Los mensajes
entrantes en vivo usan `message.*`; los ecos en vivo de WhatsApp Business App
usan `smb_message_echo.*`.

El selector de suscripción utiliza el evento del proveedor (`history.*`). Easyhook envía `{ "type": "sync.batch", "sync": {...}, "events": [...] }`, con más de 100 eventos normalizados en `events`. Cada evento mantiene el público estándar `type` (`message.received` o `message.echo`). Tampoco `message.*` ni tampoco `smb_message_echo.*` recibe la importación histórica.

Envoltorio completo para lotes:

```json
{
  "id": "sync_batch_abc123",
  "type": "sync.batch",
  "provider": "whatsapp",
  "sync": {
    "id": "sync_session_uuid",
    "source": "history",
    "phase": 1,
    "chunk_order": 2,
    "progress": 80,
    "cursor": 300,
    "count": 100,
    "total": 1200
  },
  "events": [
    {
      "id": "event_uuid",
      "type": "message.received",
      "channel": "whatsapp",
      "account": { "id": "123456789012345", "phone": "15550100002" },
      "contact": { "id": "15550100004" },
      "message": {
        "id": "wamid...",
        "direction": "in",
        "source": "history",
        "from": "15550100004",
        "to": "15550100002",
        "type": "text",
        "text": "Previous message",
        "timestamp": "2026-07-01T10:00:00.000Z"
      }
    }
  ]
}
```

El lote exterior utiliza `provider` para compatibilidad atrasada mientras que cada
usos del evento interior normalizados `channel`. Replay batches additionally contain
`sync.replay: true`; sus `sync.id` es el ID de repetición y `phase`,
`chunk_order`, `progress` puede estar ausente.

Lo mismo `history.*` suscripción recibe objetos de ciclo de vida por separado de lotes:

```json
{
  "id": "event_uuid",
  "type": "sync.progress",
  "channel": "whatsapp",
  "sync": {
    "id": "sync_uuid",
    "status": "progress",
    "media_mode": "recent_media",
    "progress": 100,
    "history_events": 1200,
    "state_events": 430,
    "media_pending": 8,
    "media_completed": 12
  }
}
```

`sync.progress.progress` es Meta reportó progreso de la ingestión. `history_events` y `state_events` son los contadores procesados de Easyhook. La terminación es explícita a través de `sync.completed`; no inferirlo sólo de `progress: 100`.

El negocio debe permitir el intercambio de historia en la App Business de WhatsApp durante la coexistencia a bordo y debe mantener la aplicación abierta mientras comienza la sincronización inicial. Si el intercambio de historia es deshabilitado, Meta puede devolver el error `2593109`; Easyhook lo entrega al mismo `history.*` suscripción `type: sync.failed`.

```json
{
  "id": "event_uuid",
  "type": "message.echo",
  "channel": "whatsapp",
  "account": { "id": "123456789012345", "phone": "15550100002" },
  "contact": { "id": "15550100004" },
  "message": {
    "id": "wamid...",
    "direction": "out",
    "source": "history",
    "from": "15550100002",
    "to": "15550100004",
    "type": "text",
    "text": "Previous reply",
    "history": {
      "thread_id": "15550100004",
      "status": "READ",
      "phase": 1,
      "chunk_order": 2,
      "progress": 80
    }
  }
}
```

### Normas de cartografía de los consumidores

Tratar cada elemento de `events` como un mensaje normalizado. El objeto externo es un lote de entrega Easyhook, no el crudo de Meta `messages[]`, `contacts[]`, `history[]` carga útil.

- Usa `account.id + ":" + (contact.user_id ?? contact.id)` como clave de conversación. El ID de cuenta es necesario porque un BSUID tiene alcance empresarial y una persona puede hablar con más de un número conectado.
- Usa `message.id` (el `wamid` de Meta) como clave de deduplicación. El procesamiento del webhook y del flujo de trabajo debe ser idempotente.
- Ordenar mensajes importados por `message.timestamp`, no por el tiempo de llegada webhook. Las conversaciones separadas pueden ser procesadas simultáneamente, por lo que el orden de entrega global no es significativo.
- Para `message.direction: in`, `contact` es el remitente y `account` es el número de Easyhook receptor.
- Para `message.direction: out`, `account` es el remitente y `contact` es el receptor.
- Los nombres de usuario de WhatsApp pueden ocultar el teléfono de la persona. Meta identifica entonces al contacto con un identificador limitado al negocio (BSUID), como `MX.EXAMPLE_CONTACT_ID`. Easyhook guarda los alias de teléfono y BSUID cuando Meta proporciona ambos y conserva el BSUID en `contact.user_id`. Los portafolios vinculados elegibles también reciben `contact.parent_user_id`. Pueden faltar `contact.phone` y el campo de estado `recipient_id`; los campos normalizados `message.from`/`message.to` siguen siendo utilizables con el teléfono o BSUID. No exijas que sean numéricos, no inventes un teléfono ni elimines letras o signos de estos identificadores.
- Durante la ventana de transición de Meta un Webhook puede contener ambos `contact.phone` y `contact.user_id`; guardar ambos. Un Webhook posterior puede contener sólo el BSUID y todavía pertenece al mismo contacto.
- En casos poco frecuentes, un registro histórico de Meta puede omitir todos los campos del contacto remoto. Easyhook emite `type: sync.failed` con `error.code: missing_remote_contact` y `error.provider_message_id`, en lugar de publicar un `message.received` o `message.echo` inutilizable. Conserva el resto de la importación y registra ese elemento como un error terminal, salvo que Meta proporcione posteriormente la identidad faltante.
- No active auto-replies en vivo, detección de palabras clave de consentimiento, u otras automatizaciones de entrada en tiempo real cuando `message.source === "history"` a menos que el comportamiento de repetición sea explícitamente destinado.
- Una suscripción a la historia puede recibir `sync.failed`; manéjelo separado de los eventos de mensajes y mantenga el flujo de trabajo seguro de reingreso.
- La entrega es al menos una vez. Easyhook retries falló los lotes hasta cinco veces con backoff; siempre deduplicado por `message.id`.
- Easyhook procesa una sincronización por número de WhatsApp y hasta dos números simultáneamente por organización. Los números adicionales permanecen apagados y se reanudarán automáticamente; el tiempo dedicado a la espera de la capacidad no consume intentos de entrega o de sincronización.
- Los medios históricos se importan independientemente. Un mensaje puede llegar primero con
  metadatos de medios o un marcador de lugar y luego llegan como
  `message.media_available` con el mismo `message.id` y una URL de descarga.
  no retrasar la importación de la conversación mientras espera a los medios de comunicación o tratar
  evento de disponibilidad como un nuevo mensaje de cliente.
- Easyhook honra un destino válido `Retry-After` valor, entonces utiliza `30s`, `2m`, `10m`, `1h`, y `6h` Después de cinco intentos fallidos, la entrega permanece en la lógica cola mortal hasta la repetición.

### Reproducción de la historia almacenada

La reintentación de las entregas fallidas de HTTP y la repetición de la importación almacenada son operaciones separadas:

```bash
# Retry failed batches that already exist in the outbox.
curl -X POST https://api.easyhook.dev/v1/webhooks/WEBHOOK_ID/replay \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"sync_id":"SYNC_ID","limit":100}'

# Re-read stored messages and send them to this active history webhook.
curl -X POST https://api.easyhook.dev/v1/webhooks/WEBHOOK_ID/history-replays \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"phone_id":"LOCAL_PHONE_UUID","replay_type":"history"}'

# Re-read stored contacts and send them to an active smb_app_state_sync webhook.
curl -X POST https://api.easyhook.dev/v1/webhooks/WEBHOOK_ID/history-replays \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"phone_id":"LOCAL_PHONE_UUID","replay_type":"contacts"}'
```

La segunda respuesta contiene `replay.id`. Revisar el progreso con:

```bash
curl https://api.easyhook.dev/v1/webhooks/WEBHOOK_ID/history-replays/REPLAY_ID \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

Los lotes de reenvío utilizan el mismo contrato `sync.batch` y añaden `sync.replay: true`. Los reenvíos de mensajes usan `sync.source: history`; los de contactos usan `sync.source: smb_app_state_sync`. Los mensajes conservan `message.id` y los contactos conservan su identidad de evento normalizada. Sólo se permite un reenvío activo de cada tipo para el mismo webhook y número.

### Política histórica de medios de comunicación

Elija la política al solicitar una sincronización:

| `media_mode` | Comportamiento |
| --- | --- |
| `metadata` | Importa mensajes y metadatos de medios sin descargar archivos. |
| `recent_media` | Descargas disponibles imágenes recientes, audio, documentos y pegatinas; salta el vídeo. Este es el predeterminado. |
| `all_recent_media` | También descargas disponibles vídeo reciente. |

Meta generalmente expone los IDs de medios descargables sólo para los medios históricos recientes (aproximadamente los últimos 14 días). `media_placeholder`; los medios perdidos nunca fallan la importación del mensaje. Almacenamiento y transferencia utilizan las cuotas normales de medios Easyhook.

Cuando Meta envía `media_placeholder` sin una identificación de medios, Easyhook emite `message.media.storage_status: "unavailable"` y `placeholder: true`. No existe ningún archivo para descargar en ese caso. Los consumidores deben mostrar un marcador de lugar y esperar a `message.media_available`; no deben tratarlo como un mensaje de texto vacío.

Para `edit`, actualizar la fila existente identificada por
`message.edit.original_message_id`. Para `revoke`, uso
`message.revoke.original_message_id` para marcar el mensaje existente como eliminado.
Para `system`, pantalla `message.system.body` como un aviso informativo y hacer
no tratarlo como un nuevo mensaje del cliente o abrir una ventana de servicio.
Las reglas de mapeo se aplican cuando estos registros llegan dentro de un lote de Historia.

## Coexistence App State Sync

El `smb_app_state_sync.*` Filtro recibe registros de contacto y de aplicación importados de la App Business de WhatsApp. Easyhook emite un evento normalizado por registro:

```json
{
  "id": "event_uuid",
  "type": "contact.updated",
  "channel": "whatsapp",
  "account": {
    "id": "123456789012345",
    "phone": "15550100002"
  },
  "contact": {
    "id": "15550100004",
    "user_id": "MX.EXAMPLE_CONTACT_ID",
    "parent_user_id": "MX.ENT.EXAMPLE_PARENT_ID",
    "name": "Customer"
  },
  "contact_update": {
    "type": "contact",
    "action": "update",
    "provider_id": "15550100004",
    "user_id": "MX.EXAMPLE_CONTACT_ID",
    "parent_user_id": "MX.ENT.EXAMPLE_PARENT_ID",
    "name": "Customer",
    "timestamp": "2026-07-18T15:20:00.000Z"
  }
}
```

`contact_update.type` y `contact_update.action` preservar la clasificación de registros de Meta. Los consumidores no deben codificar una lista cerrada de valores. `contact_update.provider_id`, `contact_update.user_id`, y opcional `contact_update.parent_user_id`, y procesar actualizaciones repetidas idempotentemente. Los BSUIDs son opacos y no deben ser reformados como números de teléfono.

## Preferencias de usuario de WhatsApp

Suscríbete `user_preferences.*` para recibir Meta cambios de referencia de marketing como `user.preference_updated`. La normalización `contact` retiene el teléfono, BSUID, el padre BSUID y el nombre de usuario cuando se suministra; `user_preference` contiene `category`, `detail`, `value`, y `timestamp`. Los campos de teléfono pueden estar ausentes para los usuarios habilitados para el nombre de usuario.

Ver Meta's [Business-scoped User IDs](https://developers.facebook.com/documentation/business-messaging/whatsapp/business-scoped-user-ids) documentación y [WhatsApp nombre de usuario anuncio](https://about.fb.com/news/2026/06/its-time-to-reserve-your-whatsapp-username/) para la transición del proveedor.

Suscribirse a ambos `smb_app_state_sync.*` y `history.*` antes de comenzar la sincronización de la coexistencia cuando el destino necesita tanto el estado de contacto importado como conversaciones históricas. Los eventos estatales-sincánicos no contienen mensajes históricos; los eventos de la historia no reemplazan las actualizaciones del estado de contacto.

## Metadatos de contacto locales actualizados

Suscríbete `contact.updated` para recibir los cambios realizados `PUT /v1/contacts`. Estos eventos describen los metadatos locales de Easyhook y están separados de la orginación del proveedor `smb_app_state_sync.*` eventos.

```json
{
  "id": "event_uuid",
  "type": "contact.updated",
  "channel": "whatsapp",
  "account": { "id": "123456789012345", "phone": "15550100002" },
  "contact": {
    "id": "15550100004",
    "phone": "15550100004",
    "name": "Ana",
    "full_name": "Ana Garcia",
    "preferred_name": "Ana"
  },
  "contact_update": {
    "type": "contact",
    "action": "update",
    "provider_id": "15550100004",
    "name": "Ana Garcia",
    "preferred_name": "Ana",
    "source": "easyhook_api",
    "write_target": "easyhook",
    "provider_contact_book_updated": false,
    "timestamp": "2026-08-12T18:30:00.000Z"
  }
}
```

Este evento hace **no** significa que el libro de direcciones de WhatsApp Business App cambió. Meta actualmente expone la sincronización de contacto/app-state hacia proveedores, pero ninguna operación de Cloud API para escribir un nombre de contacto de nuevo en ese libro de direcciones.

## Consentimiento Actualizado

Suscríbete `consent.updated` para reaccionar al opt-in, el opt-out y la opción de exclusión pendiente
cambios sin encuestar el punto final del estado. Easyhook emite el evento sólo cuando
la evidencia permanece en el registro de auditoría de la organización
y nunca se incluye en el webhook del cliente.

```json
{
  "id": "event_uuid",
  "type": "consent.updated",
  "channel": "whatsapp",
  "account": { "id": "123456789012345" },
  "contact": { "id": "15550100002" },
  "consent": {
    "contact": "15550100002",
    "scope": "marketing",
    "status": "opt_out",
    "previous_status": "opt_in",
    "source": "whatsapp_flow",
    "updated_at": "2026-07-31T18:00:00.000Z"
  }
}
```

Usa el `id` superior como clave de idempotencia. `scope` es `service` o
`marketing`; `status` es `opt_in`, `opt_out`, `pending_opt_out`Query the
estado actual completo con `GET /v1/consent/status` cuando conciliar un CRM.
`pending_opt_out` sólo informa que Easyhook envió un flujo de confirmación.
no revocar un opt-in existente. La solicitud pendiente expira después de una hora si
el contacto no presenta el flujo.

## Mensaje de Medios

Los campos de los medios se normalizan a través de los canales. `url` se incluye cuando Easyhook almacena los medios o Meta suministra una URL usable.

```json
{
  "id": "event_uuid",
  "type": "message.received",
  "channel": "whatsapp",
  "account": { "id": "123456789012345", "phone": "15550100002" },
  "contact": { "id": "15550100004", "name": "Customer" },
  "message": {
    "id": "wamid...",
    "type": "image",
    "media": {
      "id": "META_MEDIA_ID",
      "mime_type": "image/jpeg",
      "url": "https://api.easyhook.dev/v1/media/asset_uuid/download",
      "caption": "Photo",
      "size": 48231,
      "expires_at": "2027-01-11T00:00:00.000Z"
    },
    "timestamp": "2026-07-11T16:37:02.000Z"
  }
}
```

La URL puede contener un activo interno UUID porque es un recurso de descarga opaca. Ningún activo separado UUID está expuesto en el JSON.

Las notas circulares de vídeo de WhatsApp llegan actualmente desde Meta como mensajes sin soporte sin un ID de medios o URL:

```json
{
  "id": "event_uuid",
  "type": "message.received",
  "channel": "whatsapp",
  "message": {
    "id": "wamid...",
    "type": "unsupported",
    "unsupported": {
      "type": "video_note",
      "errors": [{ "code": 131051, "message": "Message type unknown" }]
    }
  }
}
```

## Reacciones

```json
{
  "id": "event_uuid",
  "type": "message.received",
  "channel": "whatsapp",
  "account": { "id": "123456789012345", "phone": "15550100002" },
  "contact": { "id": "15550100004" },
  "message": {
    "id": "wamid.reaction",
    "type": "reaction",
    "reaction": {
      "message_id": "wamid.target",
      "emoji": "❤️"
    },
    "timestamp": "2026-07-11T16:37:02.000Z"
  }
}
```

Un vacío. `emoji` elimina la reacción anterior. Reacciones enviadas desde la App Business de WhatsApp conectadas utilizan el tipo público `message.echo`.

## Estado de expedición

```json
{
  "id": "event_uuid",
  "type": "message.delivered",
  "channel": "whatsapp",
  "account": { "id": "123456789012345", "phone": "15550100002" },
  "contact": { "id": "15550100004" },
  "status": {
    "message_id": "wamid...",
    "timestamp": "2026-07-11T16:37:02.000Z"
  }
}
```

Los estados fallidos incluyen `errors` sólo cuando Meta los suministra.

### Click-to-WhatsApp y el punto de entrada libre de 72 horas

Un mensaje de entrada que se originó de un punto de entrada de Click-to-WhatsApp elegible puede incluir el contexto de referencia de Meta:

```json
{
  "type": "message.received",
  "channel": "whatsapp",
  "message": {
    "id": "wamid...",
    "type": "text",
    "text": "Quiero informacion",
    "referral": {
      "source_type": "ad",
      "source_id": "ad_123",
      "source_url": "https://fb.me/...",
      "headline": "Oferta",
      "ctwa_clid": "clid_123"
    }
  }
}
```

El objeto de referencia identifica el punto de entrada pero no prueba por sí mismo que la ventana de 72 horas se abrió. Meta confirma la conversación activa de punto de entrada libre en un evento de estado de salida:

```json
{
  "type": "message.sent",
  "channel": "whatsapp",
  "status": {
    "message_id": "wamid...",
    "conversation": {
      "id": "conversation_123",
      "expires_at": "2026-07-13T10:01:00.000Z",
      "origin": "referral_conversion",
      "free_entry_point": true
    },
    "pricing": {
      "billable": false,
      "model": "PMP",
      "category": "referral_conversion"
    }
  }
}
```

La ventana de 72 horas describe Meta pricing. Los mensajes de forma gratuita todavía requieren la ventana de servicio al cliente las 24 horas.

Con los precios actuales del mensaje, Meta puede omitir el legado `conversation` bloque y vuelta en lugar de `pricing.model = PMP` con `pricing.type = free_entry_point`Easyhook reconoce ambos formatos.

## Flow Submission

```json
{
  "id": "event_uuid",
  "type": "flow.submitted",
  "channel": "whatsapp",
  "account": { "id": "123456789012345", "phone": "15550100002" },
  "contact": { "id": "15550100004" },
  "flow": {
    "submission_id": "submission_uuid",
    "id": "META_FLOW_ID",
    "name": "lead_capture",
    "token": "customer_123",
    "action": "complete",
    "screen": "LEAD",
    "data": {
      "name": "Example User",
      "service_opt_in": true
    }
  }
}
```

Los campos de consentimiento en un Flow presentado continúan actualizando el estado de consentimiento de Easyhook antes de la entrega.

## Onboarding alojado

Suscríbete `onboarding.*` para recibir eventos de ciclo de vida de registro organizados:

```json
{
  "id": "event_uuid",
  "type": "onboarding.completed",
  "channel": "whatsapp",
  "onboarding": {
    "id": "session_uuid",
    "status": "completed",
    "signup_mode": "coexistence",
    "return_url": "https://app.example.com/settings/whatsapp",
    "metadata": { "external_customer_id": "cus_123" },
    "connection": {
      "channel_id": "channel_uuid",
      "account_id": "123456789012345",
      "display_name": "Support",
      "provider": "whatsapp"
    },
    "waba": { "id": "123456789012348", "name": "Business" },
    "phone": {
      "id": "123456789012345",
      "display_phone": "+1 312 555 0100",
      "quality": "GREEN"
    }
  }
}
```

`onboarding.completed` está escrito a la misma caja de salida persistente utilizada por otros
eventos del webhook del cliente. Usa el ID normalizado y la clave de idempotencia de Easyhook
contrato: las entradas no representan una segunda conexión de canal.

## Headers and Security

Cada entrega incluye:

```http
Content-Type: application/json
User-Agent: Easyhook-Webhooks/1.0
X-Easyhook-Delivery: <delivery_uuid>
X-Easyhook-Event: <public_type>
X-Easyhook-Provider-Event: <filter/debug_event>
X-Easyhook-Timestamp: <unix_seconds>
```

Modos de autenticación:

| Modo | Header |
| --- | --- |
| `hmac` | `X-Easyhook-Signature: sha256=<hex>` |
| `bearer` | `Authorization: Bearer <secret>` |
| `custom_header` | Encabezamiento configurado y secreto generado |
| `none` | No autenticación; pruebas solamente |

Cálculo HMAC:

```text
hex_hmac_sha256(secret, raw_request_body)
```

El secreto se devuelve sólo cuando se crea la suscripción.

## Salud del Canal

Suscríbete `channel.health_changed` para aprender cuando un WhatsApp conectado,
Mensajero, Instagram, correo electrónico u otro remitente compatible cambia el estado de salud.
El evento se emite sólo en una transición estatal:

```json
{
  "id": "event_uuid",
  "type": "channel.health_changed",
  "channel": "messenger",
  "account": { "id": "123456789012346", "name": "Easyhook" },
  "channel_health": {
    "status": "reauthorization_required",
    "previous_status": "connected",
    "action_required": true,
    "checked_at": "2026-08-22T09:19:07.211Z",
    "code": "meta_asset_unavailable",
    "message": "Provider asset is unavailable to the current credential"
  }
}
```

Treat `unreachable` como potencialmente temporal y `reauthorization_required` como tal
un impulso explícito de reconexión. Los consumidores pueden conciliar el estado actual en cualquier momento
con `GET /v1/senders` o `GET /v1/senders/{account_id}/health`.

## n8n

Instala:

```text
n8n-nodes-easyhook
```

Añade **Easyhook Trigger**, selecciona la credencial y el proveedor y elige uno
de los eventos compatibles y los alcances conectados que carga Easyhook. Activa
el workflow para registrar automáticamente su Production URL y secreto HMAC.
Al desactivarlo, n8n elimina la suscripción administrada.

Para el historial de Coexistence:

1. Elija `Provider: WhatsApp`.
2. Elija `Event: Coexistence history (history.*)`.
3. Selecciona `Organization`, `WABA` o `WhatsApp number` y la cuenta correspondiente cuando sea necesario.
4. Activa el workflow antes de conectar el teléfono o iniciar la sincronización de Coexistence en Easyhook.
5. Durante el onboarding en WhatsApp Business App, permite compartir el historial y mantén la aplicación abierta mientras comienza la sincronización.

Cada lote de Easyhook inicia una ejecución de n8n y se expande hasta un máximo
de 100 elementos de salida. Usa `message.direction` para distinguir entrada
(`in`) y salida (`out`), `message.source === "history"` para identificar mensajes
importados y los metadatos `sync` de cada elemento para consultar sesión, cursor,
reenvío y progreso. Easyhook crea y firma la suscripción administrada por n8n;
no hace falta crear un segundo webhook en el portal.

Si un flujo de trabajo fue inactivo o su viejo mapeo rechazó parte de una importación, active el flujo de trabajo corregido y use **Reenviar historial** en el correspondiente Easyhook en el portal. Esto reutiliza la importación almacenada; no reconecta el teléfono ni solicita otra exportación Meta.

Si Meta no puede iniciar la importación, el gatillo puede recibir:

```json
{
  "type": "sync.failed",
  "channel": "whatsapp",
  "error": {
    "code": "2593109",
    "message": "History sync is turned off by the business from the WhatsApp Business App"
  }
}
```

El trigger obtiene estas opciones de `GET /v1/webhooks/options`. El endpoint está restringido a la organización de la clave API y devuelve etiquetas visibles y alias públicos, nunca tokens del proveedor ni ID internos de la organización.

## Facturación y entrega

- No se facturan metas de ingestión y actualizaciones de portales.
- Los mensajes entrantes y cada entrega a un endpoint suscrito son gratuitos.
- Wallet balance nunca bloquea la entrega del cliente webhook.
- Los intentos se registran para la auditoría.
- Las entregas utilizan una caja de salida persistente y retratar solicitudes fallidas hasta cinco veces con backoff. Easyhook honra una válida `Retry-After` respuesta y soporte la repetición controlada a través `POST /v1/webhooks/{id}/replay`.

Los medios de comunicación entrantes se mantienen durante hasta seis meses. Cada organización incluye `10 GB/month` transferencias y `100 GB` almacenamiento activo recibido-media; los excesos documentados se aplican más allá de esas cuotas.

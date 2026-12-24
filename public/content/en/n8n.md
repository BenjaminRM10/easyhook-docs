# n8n {#n8n}

El paquete `n8n-nodes-easyhook` agrega tres nodos a n8n: **Easyhook** para enviar y administrar, **Easyhook Trigger** para recibir eventos y **Easyhook Session** para Live Chat y onboarding sin llave de organización.

> **Versión.** Esta página describe `n8n-nodes-easyhook` 0.3.0. Los flujos guardados con versiones anteriores siguen funcionando.

## Install {#install}

In n8n open **Settings > Community Nodes**, choose **Install** and write:

```text
n8n-nodes-easyhook
```

On self-hosted n8n you can also install it with npm in the custom nodes folder.

## Credential {#credentials}

Crea una credencial **Easyhook API** con tu llave `eh_live_...`. n8n la prueba con `GET /v1/me`, así que no necesitas elegir un número para validarla. Usa una llave con solo los permisos que tus flujos necesitan ([Permisos de llaves](/permissions)).

## Receive events {#trigger}

1. Add **Easyhook Trigger** as the first node and choose the credential.
2. Choose the provider (WhatsApp, Gmail...). The node loads only supported events and scopes.
3. Choose the scope: the entire organization, a WhatsApp Business account, a number or a channel.
4. Activate the flow.

When activated, n8n creates the subscription in Easyhook and saves the HMAC secret; When you deactivate it, you delete it. Do not copy anything to the portal. Each run receives the event in the [normal format](/webhooks).

Para responder, usa `account.id` como remitente y `contact.id` como destinatario en el nodo **Easyhook**.

## Send a message {#send}

In the **Easyhook** node:

- **Resource:** Message
- **Operation:** Send Text
- **Channel:** the number or channel (populated with your senders)
- **To:** `{{ $json.contact.id }}` si viene del Trigger
- **Body:** the text

With **Delivery: Humanized** mark as read and show "typing..." before sending. To schedule, open **Additional Options** and fill out **Schedule At** (and, if you want, **Expires At**).

Si la ventana de 24 horas está cerrada, el nodo falla con `customer_service_window_closed`. Usa **WhatsApp > Send Template**.

## Easyhook node resources {#resources}

| Recurso | Para qué |
| --- | --- |
| Message | Texto, archivos, botones y respuestas rápidas en cualquier canal |
| Message Control | Leído, escribiendo, responder citando y reaccionar |
| WhatsApp | Plantillas, Flows y registrar o pedir consentimiento |
| Template | Listar, sincronizar, revisar categoría, crear, subir encabezado y borrar plantillas |
| WhatsApp Flow | Crear, publicar, borrar y leer respuestas de Flows |
| WhatsApp Consent | Configurar y activar el consentimiento de la cuenta |
| Email | Enviar, responder, reenviar, marcar, archivar y borradores |
| Conversation | Listar conversaciones, leer mensajes y esperar el siguiente |
| Scheduled Message | Consultar o cancelar un envío programado |
| Media | Subir, listar, descargar y borrar archivos; enviar un archivo temporal por Messenger o Instagram |
| Account | Probar la llave, listar remitentes, revisar su salud y guardar nombres de contactos |
| Webhook | Administrar suscripciones propias: crear, pausar, reanudar, reintentar y reenviar historial |
| Onboarding | Crear o mandar enlaces de onboarding para tus clientes |
| Telecom, Call Routing, WhatsApp Calling, Voice Call | Números, reparto de llamadas, permisos de llamada y llamadas humanas o con IA |
| Live Chat | Firmar identidades y crear conversaciones de tu app |

The **Webhook** resource is for subscriptions that you manage. The Trigger handles his; don't create another one for the same flow.

Cada operación corresponde a una ruta de la API; la lista completa está en el [inventario del paquete](https://github.com/BenjaminRM10/n8n-nodes-easyhook/blob/main/docs/inventory.md). Desconectar remitentes y comprar números no están en n8n: se hacen en el portal.

## Easyhook Session {#session}

This node does not use the organization credential. Receive a session token in each item:

- **Visitor:** Opens a Live Chat session with the widget's public key and allowed origin, and then reads, sends, and acts as that visitor.
- **Hosted:** consults an onboarding session and begins the authorization of the provider.

Session tokens, onboarding links, and secrets are sensitive. For flows that use them, disable saving execution data and do not send it to an AI model.

## Errors {#errors}

Cuando una llamada falla, el nodo conserva el código de Easyhook. Con **Continue On Fail**, la salida trae `error_code`, `request_id`, `http_status`, `retryable`, `delivery_state` y `required_action`. Usa esos campos para decidir; un envío fallido nunca cuenta como entregado. Los códigos están en [Errores](/errors).

## Coexistence History {#history}

To receive the history that imports a number in Coexistence:

1. Crea un flujo con **Easyhook Trigger**, proveedor WhatsApp y evento **Coexistence history (`history.*`)**.
2. Activate it **before** connecting the number or requesting synchronization.
3. Cada lote llega en una ejecución con hasta 100 ítems. `message.direction` dice si es entrante (`in`) o saliente (`out`) y `message.source` es `history`.

If the flow was off or failed, fix it and use **Replay History** in the portal or **Webhook > Replay History**. There is no need to reconnect the number.

# n8n {#n8n}

El paquete `n8n-nodes-easyhook` agrega tres nodos a n8n: **Easyhook** para enviar y administrar, **Easyhook Trigger** para recibir eventos y **Easyhook Session** para Live Chat y onboarding sin llave de organización.

> **Versión.** Esta página describe `n8n-nodes-easyhook` 0.3.0. Los flujos guardados con versiones anteriores siguen funcionando.

## Instalar {#install}

En n8n abre **Settings > Community Nodes**, elige **Install** y escribe:

```text
n8n-nodes-easyhook
```

En n8n autoalojado también puedes instalarlo con npm en la carpeta de nodos personalizados.

## Credencial {#credentials}

Crea una credencial **Easyhook API** con tu llave `eh_live_...`. n8n la prueba con `GET /v1/me`, así que no necesitas elegir un número para validarla. Usa una llave con solo los permisos que tus flujos necesitan ([Permisos de llaves](/permissions)).

## Recibir eventos {#trigger}

1. Agrega **Easyhook Trigger** como primer nodo y elige la credencial.
2. Elige el proveedor (WhatsApp, Gmail…). El nodo carga solo los eventos y alcances compatibles.
3. Elige el alcance: toda la organización, una cuenta de WhatsApp Business, un número o un canal.
4. Activa el flujo.

Al activarlo, n8n crea la suscripción en Easyhook y guarda el secreto HMAC; al desactivarlo, la borra. No copies nada al portal. Cada ejecución recibe el evento en el [formato normal](/webhooks).

Para responder, usa `account.id` como remitente y `contact.id` como destinatario en el nodo **Easyhook**.

## Enviar un mensaje {#send}

En el nodo **Easyhook**:

- **Resource:** Message
- **Operation:** Send Text
- **Channel:** el número o canal (se llena con tus remitentes)
- **To:** `{{ $json.contact.id }}` si viene del Trigger
- **Body:** el texto

Con **Delivery: Humanized** marca como leído y muestra "escribiendo…" antes de enviar. Para programar, abre **Additional Options** y llena **Schedule At** (y, si quieres, **Expires At**).

Si la ventana de 24 horas está cerrada, el nodo falla con `customer_service_window_closed`. Usa **WhatsApp > Send Template**.

## Recursos del nodo Easyhook {#resources}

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

El recurso **Webhook** es para suscripciones que administras tú. El Trigger maneja la suya; no crees otra para el mismo flujo.

Cada operación corresponde a una ruta de la API; la lista completa está en el [inventario del paquete](https://github.com/BenjaminRM10/n8n-nodes-easyhook/blob/main/docs/inventory.md). Desconectar remitentes y comprar números no están en n8n: se hacen en el portal.

## Easyhook Session {#session}

Este nodo no usa la credencial de la organización. Recibe en cada ítem el token de una sesión:

- **Visitor:** abre una sesión de Live Chat con la llave pública del widget y el origen permitido, y luego lee, envía y actúa como ese visitante.
- **Hosted:** consulta una sesión de onboarding y empieza la autorización del proveedor.

Los tokens de sesión, los enlaces de onboarding y los secretos son sensibles. En los flujos que los usan, desactiva el guardado de datos de ejecución y no los mandes a un modelo de IA.

## Errores {#errors}

Cuando una llamada falla, el nodo conserva el código de Easyhook. Con **Continue On Fail**, la salida trae `error_code`, `request_id`, `http_status`, `retryable`, `delivery_state` y `required_action`. Usa esos campos para decidir; un envío fallido nunca cuenta como entregado. Los códigos están en [Errores](/errors).

## Historial de Coexistence {#history}

Para recibir el historial que importa un número en Coexistence:

1. Crea un flujo con **Easyhook Trigger**, proveedor WhatsApp y evento **Coexistence history (`history.*`)**.
2. Actívalo **antes** de conectar el número o de pedir la sincronización.
3. Cada lote llega en una ejecución con hasta 100 ítems. `message.direction` dice si es entrante (`in`) o saliente (`out`) y `message.source` es `history`.

Si el flujo estaba apagado o falló, corrígelo y usa **Reenviar historial** en el portal o **Webhook > Replay History**. No hace falta reconectar el número.

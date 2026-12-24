# Referência de API {#reference}

API Easyhook é REST com JSON. Esta seção documenta as 104 rotas públicas: cada uma com seus campos, um exemplo em curl, Node.js e Python, a resposta e seus erros.

## URL base {#base-url}

```text
https://api.easyhook.dev
```

Todas las rutas empiezan con `/v1`. No hay ambiente de pruebas separado: usa una organización y un número de prueba.

## Autenticação {#authentication}

Envie sua chave com cada solicitação:

```http
Authorization: Bearer eh_live_tu_llave
```

La llave decide la organización y los permisos. Créala en el portal, en **API**, y guárdala en tu servidor: nunca en el navegador, en una app móvil ni en un repositorio. Prueba una llave con [`GET /v1/me`](/reference/account#get-me).

Dois grupos de rotas usam outra autenticação:

- As rotas dos visitantes do [Live Chat](/reference/live-chat) usam um token de sessão do navegador.
- As rotas para uma sessão [onboarding](/reference/onboarding) usam o token de URL da sessão.

## Solicitações {#requests}

- Manda el cuerpo como JSON con `Content-Type: application/json`.
- Los teléfonos van en dígitos internacionales con código de país (`15550100002`); los de Telefonía, en E.164 (`+13125550100`).
- As datas são ISO 8601. Sem fuso horário são consideradas UTC.
- No mandes `tenant_id`.

## Respostas {#responses}

Una operación correcta responde `200`, `201` (creado) o `202` (aceptado para hacerse después, como un envío programado). Un error responde `4xx` o `5xx` con un JSON que siempre trae `error`:

```json
{ "error": "customer_service_window_closed", "allowed_message_type": "template" }
```

Todos os códigos, quando tentar novamente e códigos Meta estão em [Erros](/errors).

## Idempotência {#idempotency}

Manda `Idempotency-Key` en las operaciones que cobran o envían, con un valor único por operación (hasta 255 caracteres):

```http
Idempotency-Key: pedido-A-1024-confirmacion
```

Si repites la petición con la misma llave, Easyhook no cobra otra vez. En plantillas, envíos programados, creación de plantillas y compras de números tampoco repite la operación: devuelve el resultado original. Una llave reutilizada con un cuerpo distinto responde `409 idempotency_key_reused_with_different_request`.

## Paginação {#pagination}

Las listas largas devuelven `pagination.next_cursor`. Para la página siguiente, cópialo tal cual en `before`. Cuando `has_more` es `false`, ya no hay más.

```json
{ "pagination": { "next_cursor": "2027-01-08T15:59:58.000Z", "has_more": true } }
```

## Limites {#limits}

- Cada chave pode ter duas [esperas de mensagens](/reference/conversations#wait-for-message) abertas por vez.
- O Live Chat limita as solicitações por sessão e por widget.
- Meta limita cuántos mensajes manda cada número por segundo y por día. Si lo pasas, la API responde `429` con `retry_after_seconds`.

Un `429` siempre se puede reintentar después de esperar.

## Compatibilidade {#compatibility}

Easyhook no rompe integraciones que ya funcionan. Los campos nuevos se agregan sin quitar los anteriores, así que ignora los que no conozcas. Las rutas antiguas siguen respondiendo y se marcan como obsoletas con el encabezado `Deprecation: true` y un enlace a la ruta nueva.

## Cobrança por operação {#billing}

Los envíos, las lecturas de conversaciones y algunas operaciones se cobran del saldo de la organización. Recibir mensajes, los webhooks, probar la llave y esperar mensajes no se cobran. Los precios están en el portal. Si el saldo no alcanza, la API responde `402 insufficient_balance` y no ejecuta nada.

## Rotas por tema {#routes}

| Tema | Qué incluye |
| --- | --- |
| [Mensajes](/reference/messages) | Texto, archivos, plantillas, botones, Flows, respuestas, reacciones, leído y escribiendo |
| [Conversaciones](/reference/conversations) | Historial de WhatsApp y correo, y espera del siguiente mensaje |
| [Medios](/reference/media) | Biblioteca de archivos y descargas |
| [Plantillas](/reference/templates) | Crear, sincronizar, revisar y borrar plantillas |
| [Flows](/reference/flows) | Formularios de WhatsApp y sus respuestas |
| [Envíos programados](/reference/scheduled-messages) | Consultar y cancelar |
| [Webhooks](/reference/webhooks) | Suscripciones, pausa y reenvíos |
| [Consentimiento](/reference/consent) | Opt-in, opt-out y Flows de consentimiento |
| [Cuenta y remitentes](/reference/account) | Llave, remitentes, salud y contactos |
| [Correo](/reference/email) | Enviar, responder, reenviar, acciones y borradores |
| [Onboarding](/reference/onboarding) | Conexión de canales para tus clientes |
| [Live Chat](/reference/live-chat) | Chat de tu sitio o app |
| [Telefonía](/reference/telephony) | Números, llamadas y llamadas de WhatsApp |

Uma tabela com as permissões para cada rota está em [Key Permissions](/permissions#by-route).

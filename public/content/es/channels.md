# Otros canales {#channels}

Además de WhatsApp y el [correo](/guides/mailboxes), Easyhook conecta Messenger, Instagram, Telegram, TikTok y Mercado Libre. Todos usan las mismas rutas de envío y el mismo formato de webhook. Cada canal tiene sus propias reglas sobre cuándo puedes escribir.

| Canal | Cuándo puedes escribir | Qué va en `to` |
| --- | --- | --- |
| Messenger | Dentro de las 24 horas siguientes al último mensaje del cliente | PSID que llega en el webhook |
| Instagram | Igual que Messenger | IGSID que llega en el webhook |
| Telegram | Cuando el usuario ya inició una conversación con el bot | ID del chat |
| TikTok | Hasta 10 respuestas en las 48 horas siguientes a un mensaje del usuario | `contact.id` del webhook |
| Mercado Libre | Solo como respuesta a una pregunta o a una compra | `question:<id>` o `pack:<id>` |

En todos, `from` es el `account.id` del canal que llega en los webhooks, o el que lista `GET /v1/senders`.

## Messenger e Instagram {#meta}

Se conectan desde **Conectar canales** con el inicio de sesión de Meta. Elige la página de Facebook (y su cuenta de Instagram) y acepta el permiso de mensajes.

Además de texto y archivos, admiten [botones](/reference/messages#send-interactive) y [respuestas rápidas](/reference/messages#send-quick-replies). Los mensajes que envías desde las apps de Meta llegan como eventos `message_echo.*`, para que tu sistema tenga la conversación completa.

```bash
curl -X POST https://api.easyhook.dev/v1/messages/text \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "1784140173180435",
    "to": "27481212444850810",
    "body": "Hola, ¿en qué te ayudo?"
  }'
```

## Telegram {#telegram}

Telegram funciona con bots:

1. En Telegram abre [@BotFather](https://t.me/BotFather), crea un bot y copia el token.
2. En el portal abre **Conectar canales > Telegram**, pega el token y confirma.

Easyhook configura el webhook del bot por ti; no crees otro. Los archivos que recibes (imágenes, audio, notas de voz, video, documentos y stickers de hasta 20 MB) se guardan y llegan en `message.media` con una `url` que descargas con tu llave.

```bash
curl -X POST https://api.easyhook.dev/v1/messages/text \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "@tienda_ejemplo_bot",
    "to": "123456789",
    "body": "Hola desde Easyhook"
  }'
```

## TikTok {#tiktok}

Se conecta desde **Conectar canales > TikTok Business**. La cuenta debe ser una cuenta Business de TikTok y no puede estar registrada en Estados Unidos, el Espacio Económico Europeo, Suiza ni el Reino Unido. Easyhook pide solo los permisos de mensajes y de perfil.

TikTok no deja iniciar conversaciones. Admite texto, respuestas, indicador de escritura, leído, botones de respuesta e imágenes.

## Mercado Libre {#mercadolibre}

Se conecta desde **Conectar canales > Mercado Libre**: elige el país e inicia sesión. Llegan las preguntas de tus publicaciones y los mensajes de compras.

No se pueden iniciar conversaciones. Responde con el destino que trae el evento:

```bash
curl -X POST https://api.easyhook.dev/v1/messages/text \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "ml_123456789",
    "to": "question:987654321",
    "body": "Sí, todavía está disponible."
  }'
```

Los mensajes de compras admiten hasta 350 caracteres. Por ahora el canal es solo de texto.

## Recibir eventos de todos los canales {#webhooks}

Una suscripción con `providers: ["*"]` recibe todos los canales en el mismo formato; cambia `channel` y los IDs. El contenido que llega (texto, HTML de correo) viene del cliente: escápalo antes de mostrarlo. Ver [Recibir mensajes](/guides/webhooks).

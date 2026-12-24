# Connect a WhatsApp number {#connect-whatsapp}

Easyhook uses the official Meta registration (Embedded Signup). Before you start, decide what happens to the number after you connect it: it's not easy to go back.

| | Coexistence | Cloud API |
| --- | --- | --- |
| App de WhatsApp Business | Sigue funcionando en el teléfono | Ya no se usa |
| Número | Uno que ya está en WhatsApp Business | Nuevo de Meta, o uno existente que migras |
| Último paso | Escanear un código QR | Registrar el número con un PIN |
| Úsalo cuando | El equipo sigue contestando desde el teléfono | Todo pasa por API, el Inbox o un agente |

> **Important.** A number that you migrate to Cloud API stops working in the WhatsApp and WhatsApp Business app.

## Coexistence {#coexistence}

Requirements:

- The number uses WhatsApp Business, not WhatsApp Personal, and is considered eligible by Meta.
- You must open the app at least once every 14 days or Meta disconnects the number.

Steps:

1. In the portal open **Connect channels > WhatsApp Coexistence**.
2. In the Meta window, choose the portfolio, the WhatsApp Business account and the number.
3. Authorize sharing the history only if you are going to import it.
4. On your phone, open WhatsApp Business, go to **Linked devices** and scan the QR.
5. Return to the portal and confirm that the number appears active in **Organization**.

Los contactos y el estado actual se sincronizan al conectar. Importar el historial de mensajes es opcional y cuesta una sola vez USD 2 o MXN 40 por número. Los mensajes importados llegan como eventos `history.*`, no como mensajes nuevos: no deben disparar respuestas automáticas.

## Cloud API {#cloud-api}

1. In the portal open **Connect channels > WhatsApp API**.
2. Choose a new or existing Goal number.
3. In Meta, choose the portfolio and WhatsApp Business account.
4. Register the number and set the two-step PIN when prompted by Meta.
5. Confirm that the number appears active on the portal.

## After connecting {#after}

- Create an API key in **API** and send your first message with [quickstart](/quickstart).
- `GET /v1/senders/{account_id}/health` dice si el número sigue conectado. Suscríbete a `channel.health_changed` para enterarte si Meta lo desconecta.
- Para dejar de usar el número, desconéctalo en el portal o con [`DELETE /v1/senders/{account_id}`](/reference/account#disconnect-sender). El historial no se borra.

## If your clients connect their own number {#hosted-onboarding}

Si construyes un producto sobre Easyhook, tus clientes no necesitan entrar al portal. Crea una sesión y mándalos a la `url`: ahí autorizan con Meta (o con Google, Microsoft, Telegram…) y el canal queda en tu organización.

```bash
curl -X POST https://api.easyhook.dev/v1/onboarding/sessions \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "provider": "whatsapp",
    "signup_mode": "coexistence",
    "language": "es",
    "return_url": "https://app.example.com/canales",
    "metadata": { "cliente_id": "cus_123" }
  }'
```

- The session lasts up to an hour and is valid once.
- Te enteras del resultado con el webhook `onboarding.completed`, que trae tu `metadata` y el `account_id` del canal nuevo.
- `POST /v1/onboarding/sessions/send` crea la sesión y manda el enlace por WhatsApp desde tu número.

All fields are in the [onboarding reference](/reference/onboarding).

## Common problems {#troubleshooting}

| Síntoma | Causa y solución |
| --- | --- |
| Meta no muestra el número | El número no es elegible para Coexistence o pertenece a otro portafolio. Revisa en WhatsApp Manager. |
| `meta_page_access_unavailable` al conectar Messenger | En el login de Meta no se eligió la página o no se dio el permiso `pages_messaging`. Repite y marca la página. |
| El número aparece como `reauthorization_required` | Meta revocó el acceso. Reconéctalo desde **Conectar canales**. |

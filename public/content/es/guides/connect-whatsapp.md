# Conectar un número de WhatsApp {#connect-whatsapp}

Easyhook usa el registro oficial de Meta (Embedded Signup). Antes de empezar, decide qué pasa con el número después de conectarlo: no es fácil dar marcha atrás.

| | Coexistence | Cloud API |
| --- | --- | --- |
| App de WhatsApp Business | Sigue funcionando en el teléfono | Ya no se usa |
| Número | Uno que ya está en WhatsApp Business | Nuevo de Meta, o uno existente que migras |
| Último paso | Escanear un código QR | Registrar el número con un PIN |
| Úsalo cuando | El equipo sigue contestando desde el teléfono | Todo pasa por API, el Inbox o un agente |

> **Importante.** Un número que migras a Cloud API deja de funcionar en la app de WhatsApp y de WhatsApp Business.

## Coexistence {#coexistence}

Requisitos:

- El número usa WhatsApp Business, no WhatsApp personal, y Meta lo considera elegible.
- Hay que abrir la app al menos una vez cada 14 días o Meta desconecta el número.

Pasos:

1. En el portal abre **Conectar canales > Mi número de WhatsApp Business** y pulsa **Continuar con Meta**.
2. En la ventana de Meta inicia sesión y escribe el número de tu WhatsApp Business. Meta pide el número antes de elegir el portafolio.
3. Meta muestra un QR. Escanéalo desde WhatsApp Business en el teléfono. También te llega un mensaje de WhatsApp con un enlace al QR, útil si estás en el mismo teléfono.
4. En la app confirma la conexión y elige si compartes el historial de chats. Compártelo solo si vas a importarlo.
5. Acepta las condiciones de Meta, vuelve al portal y confirma que el número aparece activo en **Organización**.

> **Si Meta pide un código por SMS o llamada en lugar del QR, no lo solicites.** Significa que Meta no reconoció el número como WhatsApp Business y lo está tratando como un número nuevo de Cloud API: si continúas, puede dejar de funcionar en la app. Cierra la ventana de Meta, confirma que el número está en WhatsApp Business (no en WhatsApp normal) con la app actualizada y vuelve a intentarlo.

Los contactos y el estado actual se sincronizan al conectar. Importar el historial de mensajes es opcional y cuesta una sola vez USD 2 o MXN 40 por número. Los mensajes importados llegan como eventos `history.*`, no como mensajes nuevos: no deben disparar respuestas automáticas.

## Cloud API {#cloud-api}

1. En el portal abre **Conectar canales > WhatsApp API**.
2. Elige un número nuevo de Meta o uno existente.
3. En Meta, elige el portafolio y la cuenta de WhatsApp Business.
4. Registra el número y define el PIN de dos pasos cuando Meta lo pida.
5. Confirma que el número aparece activo en el portal.

## Después de conectar {#after}

- Crea una llave de API en **API** y envía tu primer mensaje con el [inicio rápido](/quickstart).
- `GET /v1/senders/{account_id}/health` dice si el número sigue conectado. Suscríbete a `channel.health_changed` para enterarte si Meta lo desconecta.
- Para dejar de usar el número, desconéctalo en el portal o con [`DELETE /v1/senders/{account_id}`](/reference/account#disconnect-sender). El historial no se borra.

## Si tus clientes conectan su propio número {#hosted-onboarding}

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

- La sesión dura hasta una hora y sirve una vez.
- Te enteras del resultado con el webhook `onboarding.completed`, que trae tu `metadata` y el `account_id` del canal nuevo.
- `POST /v1/onboarding/sessions/send` crea la sesión y manda el enlace por WhatsApp desde tu número.

Todos los campos están en la [referencia de onboarding](/reference/onboarding).

## Problemas comunes {#troubleshooting}

| Síntoma | Causa y solución |
| --- | --- |
| Meta no muestra el número | El número no es elegible para Coexistence o pertenece a otro portafolio. Revisa en WhatsApp Manager. |
| Meta pide un código por SMS o llamada en vez del QR | Meta no detectó el número en WhatsApp Business. No pidas el código: cierra la ventana, actualiza WhatsApp Business y vuelve a intentarlo. |
| `meta_page_access_unavailable` al conectar Messenger | En el login de Meta no se eligió la página o no se dio el permiso `pages_messaging`. Repite y marca la página. |
| El número aparece como `reauthorization_required` | Meta revocó el acceso. Reconéctalo desde **Conectar canales**. |

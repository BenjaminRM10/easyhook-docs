# Programar envíos {#scheduling}

Puedes programar un mensaje de WhatsApp desde el portal o [por API](#schedule). En ambos casos, revisa la hora de envío y la ventana de atención del destinatario.

## Desde el portal {#portal}

Los propietarios, administradores y desarrolladores pueden programar y cancelar envíos con una [llave de la organización](/permissions) que tenga `messages:write` y acceso al remitente. Los agentes pueden consultar los envíos.

1. En el [portal](https://www.easyhook.dev/portal?section=scheduled), abre **Programados** y elige **Programar envío**.
2. Elige el número de WhatsApp de origen e indica el destinatario con código de país.
3. Elige la fecha y la hora con al menos 30 segundos de anticipación. El portal usa la zona horaria de tu navegador. Compruébala, sobre todo si el destinatario vive en otra zona. El portal permite iniciar el envío hasta 15 minutos después de la hora elegida.
4. Escribe un **Texto**, selecciona un **Archivo** de la biblioteca o elige una **Plantilla** aprobada para ese número.
5. Pulsa **Revisar envío** y comprueba el destinatario, el contenido y la hora. Si necesitas corregir algo, elige **Editar**.
6. Introduce la llave en **API key** y pulsa **Confirmar programación**. El mensaje aparecerá en **Próximos**. El portal no guarda la llave. Se aplican las tarifas de la API.

El texto admite hasta 4,096 caracteres. Para imágenes, videos y documentos puedes añadir una descripción de hasta 1,024 caracteres. Los audios y stickers van sin descripción. Si usas una plantilla, completa sus variables antes de revisar el envío.

Para cambiar la hora, abre **Próximos** y pulsa **Cancelar envío** mientras el estado sea **Programado**. Introduce la llave y pulsa **Confirmar cancelación**. Comprueba que aparezca en **Cancelados** antes de crear otro envío. Cuando diga **Enviando**, ya no podrás cancelarlo.

Si el envío falla, abre **Con error** para ver el motivo. Si tienes acceso a **Registros**, ábrelos desde el envío para consultar los detalles. Si se pierde la conexión al confirmar, revisa **Próximos** y **Enviados** antes de volver a intentarlo.

## Por API {#schedule}

Agrega `at` a la solicitud de [texto](/reference/messages#send-text), [archivo](/reference/messages#send-media) o [plantilla](/reference/messages#send-template). Sin `at`, el envío es inmediato. Sustituye las fechas del ejemplo por fechas futuras.

```bash
curl -X POST https://api.easyhook.dev/v1/messages/template \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Idempotency-Key: recordatorio-cita-311" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "to": "15550100003",
    "template": { "name": "recordatorio_cita", "language": "es_MX" },
    "parameters": { "body": ["Ana", "domingo 10 de enero a las 9:00"] },
    "at": "2027-01-09T09:00:00-06:00",
    "expires_at": "2027-01-09T09:30:00-06:00",
    "client_reference": "cita-311"
  }'
```

La API responde `202` con el ID del envío:

```json
{
  "ok": true,
  "scheduled": true,
  "scheduled_message": {
    "id": "8d4f2b6a-3e1c-4a7d-9f50-6c2b8e1a0d37",
    "client_reference": "cita-311",
    "kind": "whatsapp_template",
    "status": "scheduled",
    "scheduled_at": "2027-01-09T15:00:00.000Z",
    "attempt_count": 0
  }
}
```

- `at` — Usa una fecha y hora ISO 8601 al menos 30 segundos en el futuro. Si omites la zona horaria, Easyhook usa UTC. Por ejemplo, las 09:00 con el desplazamiento `-06:00` corresponden a las 15:00 UTC.
- `expires_at` limita hasta cuándo puede empezar un intento. Debe incluir zona horaria y ser posterior a `at`. Si lo omites, se usan 15 minutos a partir de `at`. El vencimiento no retira mensajes ya aceptados por el proveedor.
- `client_reference` es tu ID. Vuelve en los webhooks del envío.
- `Idempotency-Key` evita programar dos veces el mismo recordatorio si repites la llamada.

## Texto libre o plantilla {#window}

Para enviar texto libre o un archivo, la ventana de atención de WhatsApp de 24 horas debe seguir abierta a la hora del envío. Si Easyhook ya sabe que estará cerrada, la API responde con `409 scheduled_customer_service_window_closed`. Para enviar fuera de la ventana, usa una [plantilla aprobada](/guides/templates) y verifica el [consentimiento](/guides/consent) del destinatario.

## Consulta y cancela {#manage}

```bash
curl https://api.easyhook.dev/v1/scheduled-messages/8d4f2b6a-3e1c-4a7d-9f50-6c2b8e1a0d37 \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

`status` pasa por `scheduled`, `processing` y termina en `sent`, `failed` o `cancelled`. Ya enviado, `message_id` trae el `wamid` y `provider_status` dice si se entregó o leyó.

Mientras esté en `scheduled` puedes cancelarlo:

```bash
curl -X DELETE https://api.easyhook.dev/v1/scheduled-messages/8d4f2b6a-3e1c-4a7d-9f50-6c2b8e1a0d37 \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

## Entérate por webhook {#webhooks}

Suscríbete a `scheduled.*` para saber si el mensaje se creó, se canceló, falló o lo aceptó el proveedor. Para confirmar la entrega o lectura, añade `status.*`. Puedes relacionar los [eventos](/webhooks) con tu `client_reference`.

## Si falla {#failures}

Easyhook solo reintenta cuando sabe que el intento anterior no se envió. Hay un máximo de cinco intentos en total y ninguno comienza después de `expires_at`. El error final indica qué hacer.

| Campo | Qué significa |
| --- | --- |
| `delivery_state: "not_sent"` | No llegó. Es seguro crear un intento nuevo si todavía sirve. |
| `delivery_state: "unknown"` | Pudo haber llegado. Revisa la entrega antes de volver a enviarlo. |
| `fallback_allowed: true` | Un texto libre no salió porque se cerró la ventana. Puedes mandar una plantilla. |

# Schedule messages {#scheduling}

Para mandar un recordatorio mañana a las 9, agrega `at` al envío. Easyhook lo guarda y lo envía a esa hora. Funciona con texto, archivos y plantillas.

## Programa un mensaje {#schedule}

```bash
curl -X POST https://api.easyhook.dev/v1/messages/template \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Idempotency-Key: recordatorio-cita-311" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "to": "15550100003",
    "template": { "name": "recordatorio_cita", "language": "es_MX" },
    "parameters": { "body": ["Ana", "viernes 10 a las 9:00"] },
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

- `at` es una fecha ISO 8601. Con zona horaria (`-06:00` o `Z`) se respeta; sin ella se toma como UTC.
- `expires_at` es la última hora útil. Si por algo no se pudo enviar antes, el envío falla con `scheduled_message_expired` en vez de llegar tarde. Por defecto es `at` + 15 minutos.
- `client_reference` es tu ID. Vuelve en los webhooks del envío.
- `Idempotency-Key` evita programar dos veces el mismo recordatorio si repites la llamada.

## Texto libre o plantilla {#window}

Un texto o archivo programado solo se envía si a la hora de `at` la ventana de 24 horas sigue abierta. Si Easyhook ya sabe que no lo estará, responde `409 scheduled_customer_service_window_closed` al programarlo. Para recordatorios lejanos usa una plantilla.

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

También puedes verlos y cancelarlos en el portal, en **Programados**.

## Entérate por webhook {#webhooks}

Suscríbete a `scheduled.*` para recibir cuando se crea, se envía, falla o se cancela, sin consultar. Cada evento trae tu `client_reference`.

## Si falla {#failures}

Easyhook reintenta solo si sabe que el intento anterior no llegó, hasta cinco veces y nunca después de `expires_at`. El error final dice qué hacer:

| Campo | Qué significa |
| --- | --- |
| `delivery_state: "not_sent"` | No llegó. Es seguro crear un intento nuevo si todavía sirve. |
| `delivery_state: "unknown"` | Pudo haber llegado. No lo reenvíes solo; revisa la entrega. |
| `fallback_allowed: true` | Un texto libre no salió porque se cerró la ventana. Puedes mandar una plantilla. |

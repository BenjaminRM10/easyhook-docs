# Consent {#consent}

Meta exige permiso del cliente para recibir mensajes del negocio, y Easyhook lo aplica: las plantillas solo salen a contactos con opt-in registrado. Cada contacto tiene dos permisos separados, `service` (avisos de servicio) y `marketing`.

Easyhook keeps the record, but collecting a valid permit and honoring withdrawals is your organization's responsibility.

## What is blocked {#rules}

| Estado del contacto | Plantillas | Texto libre dentro de las 24 horas |
| --- | --- | --- |
| `opt_in` | Se envían | Se envían |
| `unknown` (sin registro) | `409 opt_in_required` | Se envían |
| `opt_out` | `409 recipient_opted_out` | Se envían |

Free text is still allowed with opt-out because the customer wrote first.

## Option 1: Register the permission you already have {#record}

If the customer accepted on your site, your app or your CRM, record the opt-in with the evidence: what they accepted and when.

```bash
curl -X POST https://api.easyhook.dev/v1/consent \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "to": "15550100003",
    "scope": "marketing",
    "status": "opt_in",
    "source": "registro_web",
    "evidence": { "form": "registro-v3", "url": "https://example.com/registro", "accepted_at": "2027-01-08T18:00:00Z" }
  }'
```

Si el cliente se da de baja por otro medio, registra `"status": "opt_out"` de inmediato.

## Option 2: order it by WhatsApp {#flow}

Easyhook has two Flows ready: one to accept and one to unsubscribe. Activate them once per WhatsApp Business account:

```bash
curl -X POST https://api.easyhook.dev/v1/consent/enable \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "copy": { "language": "es", "business_name": "Tienda Ejemplo" }
  }'
```

Then, when the client writes to you, send them the Flow. Since it's an interactive message, you need the 24-hour window open:

```bash
curl -X POST https://api.easyhook.dev/v1/consent \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{ "from": "15550100002", "to": "15550100003", "mode": "opt_in" }'
```

La respuesta del cliente se guarda sola y llega por webhook como `consent.updated`.

Con `auto_opt_in_enabled: true`, Easyhook manda el Flow solo, 23 horas después del primer mensaje de cada contacto, si la ventana sigue abierta y el contacto no ha decidido.

## Unsubscribes by keyword {#keywords}

Si un cliente escribe frases como "ya no quiero recibir mensajes", "dame de baja" o "stop", Easyhook no lo da de baja en el acto: marca `pending_opt_out` y, si el consentimiento está activo, le manda el Flow de baja para que confirme. La marca dura una hora.

Puedes agregar frases propias con `custom_keywords` en [Cambiar la configuración](/reference/consent#update-consent-config).

## Check status {#status}

```bash
curl "https://api.easyhook.dev/v1/consent/status?from=15550100002&contact=15550100003" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

`unknown` significa que no hay registro, no que el cliente aceptó. Para no consultar a cada rato, suscríbete a `consent.updated`.

## AI Calling {#voice}

Las llamadas salientes con agente de voz necesitan un opt-in de voz aparte, por número de Easyhook y destino. Se registra con la misma ruta y `channel: "voice"`. Ver [Telefonía](/telecom).

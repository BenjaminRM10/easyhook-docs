# Consentimiento {#consent}

Meta exige permiso del cliente para recibir mensajes del negocio, y Easyhook lo aplica: las plantillas solo salen a contactos con opt-in registrado. Cada contacto tiene dos permisos separados, `service` (avisos de servicio) y `marketing`.

Easyhook guarda el registro, pero juntar un permiso válido y respetar las bajas es responsabilidad de tu organización.

## Qué se bloquea {#rules}

| Estado del contacto | Plantillas | Texto libre dentro de las 24 horas |
| --- | --- | --- |
| `opt_in` | Se envían | Se envían |
| `unknown` (sin registro) | `409 opt_in_required` | Se envían |
| `opt_out` | `409 recipient_opted_out` | Se envían |

El texto libre sigue permitido con opt-out porque el cliente escribió primero.

## Opción 1: registra el permiso que ya tienes {#record}

Si el cliente aceptó en tu sitio, tu app o tu CRM, registra el opt-in con la evidencia: qué aceptó y cuándo.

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

## Opción 2: pídelo por WhatsApp {#flow}

Easyhook tiene dos Flows listos: uno para aceptar y otro para darse de baja. Actívalos una vez por cuenta de WhatsApp Business:

```bash
curl -X POST https://api.easyhook.dev/v1/consent/enable \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "copy": { "language": "es", "business_name": "Tienda Ejemplo" }
  }'
```

Después, cuando el cliente te escriba, mándale el Flow. Como es un mensaje interactivo, necesita la ventana de 24 horas abierta:

```bash
curl -X POST https://api.easyhook.dev/v1/consent \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{ "from": "15550100002", "to": "15550100003", "mode": "opt_in" }'
```

La respuesta del cliente se guarda sola y llega por webhook como `consent.updated`.

Con `auto_opt_in_enabled: true`, Easyhook manda el Flow solo, 23 horas después del primer mensaje de cada contacto, si la ventana sigue abierta y el contacto no ha decidido.

## Bajas por palabra clave {#keywords}

Si un cliente escribe frases como "ya no quiero recibir mensajes", "dame de baja" o "stop", Easyhook no lo da de baja en el acto: marca `pending_opt_out` y, si el consentimiento está activo, le manda el Flow de baja para que confirme. La marca dura una hora.

Puedes agregar frases propias con `custom_keywords` en [Cambiar la configuración](/reference/consent#update-consent-config).

## Consultar el estado {#status}

```bash
curl "https://api.easyhook.dev/v1/consent/status?from=15550100002&contact=15550100003" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

`unknown` significa que no hay registro, no que el cliente aceptó. Para no consultar a cada rato, suscríbete a `consent.updated`.

## Llamadas con IA {#voice}

Las llamadas salientes con agente de voz necesitan un opt-in de voz aparte, por número de Easyhook y destino. Se registra con la misma ruta y `channel: "voice"`. Ver [Telefonía](/telecom).

# Plantillas {#templates}

Una plantilla es un mensaje que Meta aprueba antes de que lo uses. Es lo único que puedes enviar a alguien que no te ha escrito en las últimas 24 horas: confirmaciones, recordatorios, avisos de envío, promociones.

Las plantillas viven en la cuenta de WhatsApp Business: todos los números de esa cuenta las comparten.

## Categorías {#categories}

| Categoría | Para qué | Ejemplo |
| --- | --- | --- |
| `UTILITY` | Algo que el cliente pidió o espera | "Tu pedido A-1024 está listo para recoger." |
| `MARKETING` | Promociones y novedades | "Este fin de semana, 20% en toda la tienda." |
| `AUTHENTICATION` | Códigos de verificación | "Tu código es 482913." |

Meta revisa el texto y puede cambiar la categoría. Antes de enviarla a aprobación puedes [revisar la categoría](/reference/templates#classify-template) con Easyhook.

## 1. Crea la plantilla {#create}

Puedes crearla en el portal (**Plantillas**), en WhatsApp Manager o por API. Las variables van como `{{1}}`, `{{2}}` y cada una necesita un ejemplo:

```bash
curl -X POST https://api.easyhook.dev/v1/templates \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Idempotency-Key: plantilla-pedido-listo-v1" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "name": "pedido_listo",
    "language": "es_MX",
    "category": "UTILITY",
    "components": [
      {
        "type": "BODY",
        "text": "Hola {{1}}, tu pedido {{2}} está listo para recoger.",
        "example": { "body_text": [["Ana", "A-1024"]] }
      }
    ]
  }'
```

La plantilla queda en `PENDING`. Meta suele responder en minutos. El resultado llega por el webhook `template.status_updated`, o puedes consultarlo:

```bash
curl "https://api.easyhook.dev/v1/templates?from=15550100002" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

Si la creaste en WhatsApp Manager, primero [sincronízala](/reference/templates#sync-templates) para que Easyhook la conozca.

## 2. Asegura el consentimiento {#consent}

Easyhook solo envía plantillas a contactos con opt-in registrado. Si ya juntaste el permiso en tu sitio o CRM, regístralo una vez por contacto:

```bash
curl -X POST https://api.easyhook.dev/v1/consent \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "to": "15550100003",
    "scope": "service",
    "status": "opt_in",
    "source": "checkout",
    "evidence": { "form": "checkout-v4", "accepted_at": "2027-01-08T18:00:00Z" }
  }'
```

Usa `scope: "marketing"` para plantillas de marketing. Otras formas de obtenerlo están en [Consentimiento](/guides/consent).

## 3. Envía la plantilla {#send}

Elige la plantilla por nombre e idioma y pasa las variables en orden:

```bash
curl -X POST https://api.easyhook.dev/v1/messages/template \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Idempotency-Key: pedido-A-1024-listo" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "to": "15550100003",
    "template": { "name": "pedido_listo", "language": "es_MX" },
    "parameters": { "body": ["Ana", "A-1024"] }
  }'
```

Con `Idempotency-Key`, si repites la llamada con la misma llave durante 25 horas, recibes el mismo `wamid` y el cliente no recibe el mensaje dos veces. Usa una llave nueva para cada envío distinto.

Si la plantilla usa variables con nombre (`{{nombre}}`), pásalas como objeto: `"parameters": { "body": { "nombre": "Ana" } }`.

## Encabezado con imagen, video o documento {#media-header}

Para aprobarla, Meta pide un archivo de ejemplo. Súbelo con [Subir el medio de un encabezado](/reference/templates#upload-template-media) y usa el `handle` que devuelve en `components[].example.header_handle`.

Al enviar, Easyhook usa ese mismo archivo. Para mandar otro, agrega `media` con uno de `name` (de tu [biblioteca](/reference/media)), `link` o `id`:

```json
{
  "template": { "name": "oferta_enero", "language": "es_MX" },
  "media": { "name": "oferta-enero-2027" }
}
```

## Errores frecuentes {#errors}

| Código | Causa |
| --- | --- |
| `phone_or_template_not_found` | El nombre o el idioma no coinciden, o falta sincronizar. |
| `template_not_approved` | Meta todavía no la aprueba o la rechazó. |
| `opt_in_required` | El contacto no tiene opt-in. Ver el paso 2. |
| `recipient_opted_out` | El contacto pidió no recibir mensajes. No insistas. |
| `meta_send_failed` | Meta la rechazó; revisa `meta_code` en [códigos de Meta](/errors#meta). |

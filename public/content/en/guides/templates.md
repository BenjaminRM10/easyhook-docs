# Templates {#templates}

A template is a message that Meta approves before you use it. It's the only thing you can send to someone who hasn't written to you in the last 24 hours: confirmations, reminders, shipping notices, promotions.

The templates live in the WhatsApp Business account: all numbers in that account share them.

## Categories {#categories}

| Categoría | Para qué | Ejemplo |
| --- | --- | --- |
| `UTILITY` | Algo que el cliente pidió o espera | "Tu pedido A-1024 está listo para recoger." |
| `MARKETING` | Promociones y novedades | "Este fin de semana, 20% en toda la tienda." |
| `AUTHENTICATION` | Códigos de verificación | "Tu código es 482913." |

Meta reviews the text and can change the category. Before sending it for approval you can [check the category](/reference/templates#classify-template) with Easyhook.

## 1. Create the template {#create}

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

If you created it in WhatsApp Manager, first [sync it](/reference/templates#sync-templates) so Easyhook knows about it.

## 2. Secure consent {#consent}

Easyhook only sends templates to contacts with registered opt-in. If you already collected the permission on your site or CRM, register it once per contact:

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

## 3. Send the template {#send}

Choose the template by name and language and pass the variables in order:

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

## Header with image, video or document {#media-header}

Para aprobarla, Meta pide un archivo de ejemplo. Súbelo con [Subir el medio de un encabezado](/reference/templates#upload-template-media) y usa el `handle` que devuelve en `components[].example.header_handle`.

Al enviar, Easyhook usa ese mismo archivo. Para mandar otro, agrega `media` con uno de `name` (de tu [biblioteca](/reference/media)), `link` o `id`:

```json
{
  "template": { "name": "oferta_enero", "language": "es_MX" },
  "media": { "name": "oferta-enero-2027" }
}
```

## Frequent errors {#errors}

| Código | Causa |
| --- | --- |
| `phone_or_template_not_found` | El nombre o el idioma no coinciden, o falta sincronizar. |
| `template_not_approved` | Meta todavía no la aprueba o la rechazó. |
| `opt_in_required` | El contacto no tiene opt-in. Ver el paso 2. |
| `recipient_opted_out` | El contacto pidió no recibir mensajes. No insistas. |
| `meta_send_failed` | Meta la rechazó; revisa `meta_code` en [códigos de Meta](/errors#meta). |

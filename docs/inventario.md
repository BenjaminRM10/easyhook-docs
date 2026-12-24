# Inventario de la documentación (23 dic 2026)

Corte: API `b2bdb90`, MCP `d6dc920` (0.9.0 sin publicar), n8n `bce3fec`
(0.3.0 sin publicar) y docs `7217622`. Las rutas salen de `src/app.ts`, no de
la doc vieja. `node scripts/inventory.mjs --write` regenera
[`inventory-routes.md`](inventory-routes.md) con el detalle por ruta.

## Páginas

Hay 13 páginas en una sola lista lateral. La referencia de la API es un solo
archivo de 3,900 líneas.

| Página | Líneas | Original | Traducciones |
| --- | ---: | --- | --- |
| `getting-started` | 54 | es | en, pt-BR |
| `onboarding` | 135 | es | en, pt-BR |
| `channels` | 265 | es | en, pt-BR |
| `inbox-mobile` | 62 | es | en, pt-BR |
| `live-chat` | 56 | es | en, pt-BR |
| `api-reference` | 3,900 | en | es, pt-BR |
| `telecom` | 498 | en | es, pt-BR |
| `webhooks` | 1,506 | en | es, pt-BR |
| `n8n` | 417 | en | es, pt-BR |
| `ai-agents` | 372 | en | es, pt-BR |
| `agent-skill` | 77 | es | en, pt-BR |
| `chatwoot` | 57 | es | en, pt-BR |
| `supabase-auth` | 168 | es | en, pt-BR |

## Rutas

La API registra 267 rutas. Son públicas 104: 88 con llave de organización y
16 con sesión de visitante (Live Chat) o de onboarding. Las demás son del
portal (57), callbacks de proveedores (22), internas o de administración (74)
y funciones cerradas (10, responden `404 feature_not_available`).

De las 104, 88 aparecen en la doc. Muchas solo como una fila del índice, sin
cuerpo, respuesta ni errores (por ejemplo, los borradores de correo). Faltan:

- Las 12 rutas del visitante de Live Chat (`/v1/live-chat/sessions*`). La
  página solo explica el widget.
- `POST /v1/webhooks/{id}/pause` y `POST /v1/webhooks/{id}/resume`. MCP 0.9.0
  y n8n 0.3.0 ya las usan.
- `GET` y `PATCH /v1/whatsapp/calling/settings`.

La doc pública cita 41 rutas que un cliente no puede llamar con su llave: las
del portal (`/v1/api-keys`, `/v1/hooks`, `/v1/meta/whatsapp/*`,
`/v1/integrations/chatwoot`), webhooks de Meta y rutas `/admin` e `/internal`.
Confunden a quien busca qué puede usar.

## Errores y permisos

- Los handlers públicos devuelven 227 códigos de error distintos. La doc
  menciona 25. No hay una página de errores; la tabla de `api-reference` cubre
  los de envío y Meta.
- Los permisos de las llaves están repartidos en la columna de una tabla y en
  notas sueltas. El código aplica reglas que no se ven en esa tabla:
  `webhooks:read` y `webhooks:write` por método, `messages:read` para leer
  conversaciones, programados y consentimiento, y `onboarding:write` para
  desconectar remitentes. No hay una tabla de permiso por ruta.

## Problemas de contenido

- **Empezar** dice que se necesita saldo para enviar. Cada dueño tiene 100
  envíos gratis al mes, así que el primer mensaje no requiere recargar.
- **Empezar** no lleva al primer mensaje: no dice dónde ver el número en
  formato `from`, qué hacer si la API responde un error ni cómo confirmar la
  entrega.
- El contenido de API, webhooks, n8n y agentes está escrito en inglés y
  traducido; el de producto, en español. El tono cambia entre páginas.
- **n8n** describe hasta 0.2.39 por funciones sueltas. 0.3.0 reorganiza los
  recursos (Message, Email, WhatsApp, Scheduled Message, WhatsApp Flow,
  WhatsApp Consent) y añade la sesión de visitante y de onboarding.
- **Agentes y MCP** es una guía de integración HTTP. La instalación del MCP
  está dentro de `api-reference`. No lista las 90 herramientas de 0.9.0 ni los
  modos de llave.
- Hay guías por tarea solo para WhatsApp (onboarding) y canales. Plantillas,
  webhooks, consentimiento, envíos programados y correo están dentro de la
  referencia.
- Los ejemplos son solo `curl`. No hay Node ni Python.

## Diseño y navegación

- No usa los tokens del portal. El modo oscuro tiene acento verde (`#22d3a6`)
  y el portal es azul (`#0588ff`) con barra lateral azul marino. Sin radios,
  con tamaños de letra distintos.
- La búsqueda descarga las 13 páginas en cada tecla y solo encuentra páginas,
  no secciones.
- El índice de la derecha muestra los primeros 14 títulos; en la referencia
  hay más de 60.
- Las pruebas solo revisan enlaces internos a páginas, no anclas, y no hay
  pruebas de navegador.

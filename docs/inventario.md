# Inventario de la documentación pública

Corte del 23 de diciembre de 2026. La fuente de rutas es `../easyhook/src/app.ts`.
La tabla completa se regenera con `node scripts/inventory.mjs --write` y está en
[`inventory-routes.md`](inventory-routes.md).

## Resultado

- La API registra 267 rutas.
- Hay 104 rutas públicas. Son 88 rutas con llave de organización y 16 rutas de
  sesión para Live Chat y onboarding.
- Las 104 rutas aparecen en español, inglés y portugués brasileño. Cada grupo de
  referencia incluye método, URL, permisos, parámetros, respuesta y ejemplos en
  curl, Node.js y Python.
- Los handlers públicos exponen 227 códigos de error. La página [Errores](/errors)
  incluye el formato JSON, reglas de reintento, `delivery_state`, `retryable` y
  códigos de Meta.
- Las rutas del portal, callbacks de proveedores y mantenimiento interno se
  excluyeron de la referencia pública. La tabla conserva cuatro menciones
  heredadas que siguen pendientes de retirar de contenido histórico.

## Estructura publicada

| Grupo | Páginas |
| --- | --- |
| Inicio | Inicio rápido, Cómo funciona |
| Guías | Conectar un número, Plantillas, Recibir mensajes, Consentimiento, Programar envíos, Buzones de correo, Otros canales, Telefonía |
| Producto | Inbox y app móvil, Live Chat |
| Referencia | Introducción, 13 grupos de API, eventos de webhook, errores y permisos |
| Agentes e integraciones | MCP, n8n, Skill para agentes, Chatwoot, Supabase Auth |

Las URL antiguas `/getting-started`, `/onboarding`, `/api-reference` y
`/ai-agents` se resuelven como alias para conservar enlaces existentes.

## Integraciones de agentes

- MCP `easyhook-mcp-server` 0.9.0 está documentado como versión en borrador y
  no se publicó en npm.
- n8n `n8n-nodes-easyhook` 0.3.0 está documentado como versión en borrador y no
  se publicó en npm.
- La documentación no cambia la API ni incluye llaves, números, mensajes de
  clientes o URLs privadas de media.

## Verificaciones

```bash
npm run build
npm run test:browser
pesado node scripts/test-examples.mjs --locale es
pesado node scripts/test-examples.mjs --locale en
pesado node scripts/test-examples.mjs --locale pt-BR
```

Los ejemplos se ejecutan contra `scripts/sandbox-api.mjs`, que usa los handlers
reales de Easyhook con stores en memoria y una respuesta simulada de Meta.
`test:browser` levanta Vite localmente, recorre las 34 páginas en los tres
idiomas, comprueba enlaces y anclas y verifica la navegación y búsqueda a 390 px.
No usa producción.

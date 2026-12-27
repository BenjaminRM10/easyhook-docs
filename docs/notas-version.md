# Notas de versión de la documentación

## 27 de diciembre de 2026 · Programar envíos

- En español, inglés y portugués, la guía distingue el flujo del portal del uso de `at` por API. Incluye permisos, hora local, revisión, cancelación y consulta de errores en Registros.
- La referencia de texto, archivos y plantillas documenta los 30 segundos de anticipación, la zona horaria de `expires_at` y los cuatro errores de validación de fechas.
- Para enviar un archivo de la biblioteca con una llave de cliente se usa `media_name`. Se corrigió el PDF de prueba para que los ejemplos de envío pasen por la validación de tipo de archivo.
- Los envíos de WhatsApp fuera de la ventana de atención requieren una plantilla aprobada y el consentimiento del destinatario.

## 24 de diciembre de 2026: traducción completa de inglés y portugués

Publicada el 25 de diciembre en docs.easyhook.dev.

### Qué cambió

- Las páginas en inglés (`en/`) y portugués de Brasil (`pt-BR/`) que todavía
  tenían párrafos, tablas o encabezados en español se tradujeron completas
  desde la versión en español: Cómo funciona, Telefonía, Referencia de la API,
  MCP, n8n, Inicio rápido (pt-BR) y las seis guías (conectar un número,
  plantillas, recibir mensajes, consentimiento, programar envíos y buzones de
  correo).
- Los textos de ejemplo de la referencia generada (cuerpos de mensajes,
  asuntos, notas, nombres de plantilla de muestra, `Idempotency-Key`, etiquetas
  de muestra) ahora salen en el idioma de cada página. `reference/*.mjs` los
  declara con `t(es, en, pt)` y `scripts/build-reference.mjs` los resuelve por
  idioma. La salida en español no cambió.
- En portugués se corrigieron restos de traducción automática: `from`
  traducido como «de», etiquetas del portal en español y frases mal traducidas
  de Eventos de webhook (BSUID, medios, onboarding alojado).
- Las etiquetas del portal usan los mismos textos que el panel en cada idioma
  (Connect channels / Conectar canais, Organization / Organização, etc.).

### Qué no cambió

- Rutas, nombres de campos, enlaces, anclas y código de los ejemplos.
- Valores reales de la API que aparecen en ejemplos, como las palabras clave
  fijas de baja (`dame de baja`, `no me contactes`), el bot de Telegram del
  sandbox (`@tienda_ejemplo_bot`) y el archivo de biblioteca `catalogo-2027`.

### Verificación

- `pesado npm run build`: 1,995 enlaces y anclas internos revisados en 102
  páginas, 34 páginas × 3 idiomas, build de Vite correcto.
- `node scripts/build-reference.mjs --check`: referencia al día.
- `scripts/test-examples.mjs` en `es`, `en` y `pt-BR`: sin errores de forma.
- `npm run test:browser` contra Vite local: 34 páginas × 3 idiomas, enlaces,
  anclas, navegación y búsqueda a 390 px. No se usó producción.

### Pendiente

- `pt-BR/webhooks.md` y `pt-BR/ai-agents.md` (esta última no se publica, es un
  alias de MCP) ya no tienen español, pero partes de su portugués todavía
  suenan a traducción automática. Conviene pulirlas en otra pasada.

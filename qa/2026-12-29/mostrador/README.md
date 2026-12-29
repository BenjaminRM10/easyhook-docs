# Fase 7B — Easyhook Docs (Mostrador azul)

Fecha: 2026-12-29

## Qué cambió
- **`index.html`:** carga `Bricolage Grotesque`, `Hanken Grotesk` y `JetBrains Mono` (`display=swap`), `theme-color` actualizado a `#E8ECF1`. Logo `/easyhook-icon.png` intacto.
- **`src/styles.css`:** migrado por completo a tokens **Mostrador azul** (lienzo `#E8ECF1` en la barra lateral, superficie de lectura `#FBFCFD`, superficies secundarias `#F2F5F8`, tintas `#121B27`/`#434E5C`/`#5D6878`, azul `#0066E6`/`#0055C2`, píldora activa `#E2EEFD` sin borde izquierdo, tablas tabulares redondeadas, buscador modal estilo `⌘K` y modo oscuro coherente en slate azul).
- **`src/main.js`:** prefetch de Markdown al pasar el puntero o enfocar enlaces de la barra lateral, `theme-color` sincronizado con modo claro/oscuro, y corrección de dos hallazgos de accesibilidad `axe-core` en móvil (`aria-label` en el botón de búsqueda móvil y `tabindex="0"` en `.table-wrap`).

## Verificación local
- `npm run build` (`check:links` + `check:i18n` + `vite build`): `2,058` enlaces y anclas en `102` páginas (`34 × 3`).
- `scripts/qa-mostrador.mjs`: 7 tamaños (`1440×900`, `1366×768`, `1920×1080`, `1180×820`, `1024×768`, `820×1180`, `390×844`) + modo oscuro + buscador + referencia de API (`Mensajes`):
  - Desborde horizontal: `0` en los 7 tamaños.
  - CLS: `0` a `0.0004`.
  - Navegación interna con caché/prefetch: `224 ms`.
  - Consola y errores de red: `0`.
  - `axe-core` WCAG 2.1 AA: `0` infracciones en 1440 claro, 1440 oscuro y 390 móvil.
- `scripts/test-browser.mjs`: `34 páginas × 3 idiomas`, enlaces internos y anclas, navegación 390 px, búsqueda, cambio de idioma, tema oscuro, TOC y alineación de cabecera en los 9 anchos (`320..1920`).

## Evidencia antes / después
- Antes: `antes-1440x900.jpg` … `antes-390x844.jpg`, `antes-mediciones.json`.
- Después: `docs-1440x900.jpg` … `docs-390x844.jpg`, `docs-dark-1440x900.jpg`, `docs-search-1440x900.jpg`, `docs-reference-1440x900.jpg`, `docs-mediciones.json`.

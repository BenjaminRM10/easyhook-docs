# Docs · revisión del 28 de diciembre

El encabezado, la navegación y las acciones de la página se verificaron con el sitio compilado en local. El buscador se probó con «plantillas» y datos de la documentación pública. Las seis capturas muestran Inicio rápido y los resultados a 390, 1024 y 1440 px.

- npm run build verificó 2058 enlaces y anclas de 34 páginas en cada uno de los tres idiomas.
- scripts/test-browser.mjs recorrió las 102 combinaciones de página e idioma en Chromium. Comprobó menú, búsqueda, persistencia del idioma, tema y navegación por anclas. También midió el encabezado en 320, 390, 720, 768, 901, 1024, 1280, 1536 y 1920 px.

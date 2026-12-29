# Docs · Coexistence con los pasos nuevos de Meta (28 dic)

La guía «Conectar un número» describe ahora el Embedded Signup v4 en es, en y pt-BR. Meta pide primero el número y luego muestra un QR, que también manda como enlace por WhatsApp. Si Meta pide un código por SMS o llamada en vez del QR, la guía avisa que no hay que solicitarlo. También hay una fila nueva en «Problemas comunes». Antes, la guía decía que había que escanear desde «Dispositivos vinculados» y mencionaba una tarjeta del portal con otro nombre.

- `npm run build` revisó 2058 enlaces y anclas en 34 páginas × 3 idiomas.
- La prueba con el build local de Chromium abrió `/onboarding`, el enlace «Ver guía completa» del portal. Llegó a `/guides/connect-whatsapp` en las seis combinaciones: es a 1440, 1024, 820 y 390 px, y en y pt-BR a 390 px. Hubo un solo aviso de SMS, sin desborde horizontal, errores de consola ni solicitudes fallidas. La carga tomó 0,25–0,71 s (`result.json`).
- Revisé las capturas `guia-coexistence-*.jpg` a ojo.

# Medios

La biblioteca guarda archivos que reutilizas por nombre en cualquier envío (`media_name`). No expiran. Cada dueño tiene 1 GB incluido; lo que pase se cobra a 3 MXN por GB al mes.

Los archivos que mandan tus clientes también se descargan con estas rutas. Llegan en los webhooks con `media_asset_id`.

## Subir un archivo a la biblioteca {#upload-media}

<p class="endpoint"><span class="method post">POST</span><code>/v1/media</code><span class="scope">Permiso: <code>media:write</code></span></p>

Guarda un archivo con un nombre único en tu organización. Después lo envías con `media_name`.

- Límites: imagen JPEG, PNG o WebP hasta 5 MB; sticker WebP hasta 5 MB; video MP4 o 3GPP, audio y documento hasta 25 MB.

### Cuerpo

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `name` | string · **obligatorio** | Nombre único: minúsculas, números, `_`, `.` o `-`. |
| `type` | string · **obligatorio** | `image`, `video`, `audio`, `document` o `sticker`. |
| `file_name` | string · **obligatorio** | Nombre del archivo. |
| `file_type` | string · **obligatorio** | Tipo MIME. |
| `file_base64` | string · **obligatorio** | Contenido en base64. En la terminal: `base64 -w 0 archivo.pdf`. |

### Ejemplo

```bash
curl -X POST "https://api.easyhook.dev/v1/media" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "logo",
    "type": "image",
    "file_name": "logo.png",
    "file_type": "image/png",
    "file_base64": "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/media", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    "name": "logo",
    "type": "image",
    "file_name": "logo.png",
    "file_type": "image/png",
    "file_base64": "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="
  }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/media",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={
        "name": "logo",
        "type": "image",
        "file_name": "logo.png",
        "file_type": "image/png",
        "file_base64": "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="
    },
)
print(response.status_code, response.json())
```

### Respuesta `201`

```json
{
  "ok": true,
  "media": {
    "id": "0c2b6f9e-7a41-4d1e-9b35-8f2a6d4c1e90",
    "name": "logo",
    "channel": "whatsapp",
    "type": "image",
    "mime_type": "image/png",
    "file_name": "logo.png",
    "size_bytes": 70,
    "sha256": "9f2c4e1a…",
    "retention_policy": "permanent",
    "expires_at": null,
    "download_url": "https://api.easyhook.dev/v1/media/0c2b6f9e-7a41-4d1e-9b35-8f2a6d4c1e90/download"
  },
  "storage": {
    "included_bytes": 1073741824,
    "used_bytes": 482183,
    "overage_price_mxn_per_gb": 3,
    "billed_monthly": true
  }
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `409` | [`media_name_already_exists`](/errors#media_name_already_exists) | Ya hay un archivo con ese `name`. Usa otro nombre o borra el anterior. |
| `400` | [`unsupported_or_too_large_media`](/errors#unsupported_or_too_large_media) | El tipo de archivo no se admite o pesa más de lo permitido. |
| `400` | [`invalid_file_base64`](/errors#invalid_file_base64) | `file_base64` no es base64 válido. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Listar la biblioteca {#list-media}

<p class="endpoint"><span class="method get">GET</span><code>/v1/media</code><span class="scope">Permiso: <code>media:read</code></span></p>

Devuelve los archivos de la biblioteca con su `download_url`.

### Ejemplo

```bash
curl "https://api.easyhook.dev/v1/media" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/media", {
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
  },
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.get(
    "https://api.easyhook.dev/v1/media",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "media": [
    {
      "id": "0c2b6f9e-7a41-4d1e-9b35-8f2a6d4c1e90",
      "name": "catalogo-2027",
      "channel": "whatsapp",
      "type": "document",
      "mime_type": "application/pdf",
      "file_name": "catalogo-2027.pdf",
      "size_bytes": 482113,
      "sha256": "9f2c4e1a…",
      "retention_policy": "permanent",
      "expires_at": null,
      "download_url": "https://api.easyhook.dev/v1/media/0c2b6f9e-7a41-4d1e-9b35-8f2a6d4c1e90/download"
    }
  ]
}
```

## Descargar un archivo {#download-media}

<p class="endpoint"><span class="method get">GET</span><code>/v1/media/{mediaAssetId}/download</code><span class="scope">Permiso: <code>media:read</code></span></p>

Devuelve los bytes de un archivo de la biblioteca o de uno que recibiste. Descárgalo desde tu servidor: la llave no debe ir en el navegador.

- Con `?redirect=1` responde `302` a una URL firmada que vence en 5 minutos. No la guardes ni la compartas.

- Cada dueño tiene 10 GB de descargas al mes; después, 3 MXN por GB.

### Parámetros de ruta

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `mediaAssetId` | string · **obligatorio** | `media_asset_id` del archivo. |

### Parámetros de consulta

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `redirect` | string · opcional | `1` para recibir una URL firmada en vez de los bytes. |

### Ejemplo

```bash
curl "https://api.easyhook.dev/v1/media/0c2b6f9e-7a41-4d1e-9b35-8f2a6d4c1e90/download" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -L -o catalogo-2027.pdf
```

```javascript
import { writeFile } from "node:fs/promises";

const response = await fetch("https://api.easyhook.dev/v1/media/0c2b6f9e-7a41-4d1e-9b35-8f2a6d4c1e90/download", {
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
  },
});
if (!response.ok) throw new Error(JSON.stringify(await response.json()));
await writeFile("catalogo-2027.pdf", Buffer.from(await response.arrayBuffer()));
```

```python
import os

import requests

response = requests.get(
    "https://api.easyhook.dev/v1/media/0c2b6f9e-7a41-4d1e-9b35-8f2a6d4c1e90/download",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
response.raise_for_status()
with open("catalogo-2027.pdf", "wb") as file:
    file.write(response.content)
```

### Respuesta `200`

El cuerpo es el archivo, con su `Content-Type`.

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `404` | [`media_asset_not_found`](/errors#media_asset_not_found) | No existe un archivo con ese nombre o ID en tu biblioteca. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

## Borrar un archivo {#delete-media}

<p class="endpoint"><span class="method delete">DELETE</span><code>/v1/media/{mediaAssetId}</code><span class="scope">Permiso: <code>media:write</code></span></p>

Borra un archivo de la biblioteca. Los mensajes ya enviados no cambian.

### Parámetros de ruta

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `mediaAssetId` | string · **obligatorio** | `id` del archivo. |

### Ejemplo

```bash
curl -X DELETE "https://api.easyhook.dev/v1/media/0c2b6f9e-7a41-4d1e-9b35-8f2a6d4c1e90" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/media/0c2b6f9e-7a41-4d1e-9b35-8f2a6d4c1e90", {
  method: "DELETE",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
  },
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.delete(
    "https://api.easyhook.dev/v1/media/0c2b6f9e-7a41-4d1e-9b35-8f2a6d4c1e90",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
)
print(response.status_code, response.json())
```

### Respuesta `200`

```json
{
  "ok": true
}
```

### Errores

| HTTP | Código | Descripción |
| --- | --- | --- |
| `404` | [`media_asset_not_found`](/errors#media_asset_not_found) | No existe un archivo con ese nombre o ID en tu biblioteca. |

También puede responder los [errores comunes](/errors#common) de autenticación, remitente y saldo.

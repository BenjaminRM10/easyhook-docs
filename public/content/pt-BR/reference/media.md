# Mídia

A biblioteca guarda arquivos que você reutiliza pelo nome em qualquer envio (`media_name`). Não expiram. Cada dono tem 1 GB incluído; o que passar custa 3 MXN por GB ao mês.

Os arquivos que seus clientes enviam também são baixados com estas rotas. Chegam nos webhooks com `media_asset_id`.

## Enviar um arquivo para a biblioteca {#upload-media}

<p class="endpoint"><span class="method post">POST</span><code>/v1/media</code><span class="scope">Permissão: <code>media:write</code></span></p>

Guarda um arquivo com um nome único na sua organização. Depois envie com `media_name`.

- Limites: imagem JPEG, PNG ou WebP até 5 MB; figurinha WebP até 5 MB; vídeo MP4 ou 3GPP, áudio e documento até 25 MB.

### Corpo

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `name` | string · **obrigatório** | Nome único: minúsculas, números, `_`, `.` ou `-`. |
| `type` | string · **obrigatório** | `image`, `video`, `audio`, `document` ou `sticker`. |
| `file_name` | string · **obrigatório** | Nome do arquivo. |
| `file_type` | string · **obrigatório** | Tipo MIME. |
| `file_base64` | string · **obrigatório** | Conteúdo em base64. No terminal: `base64 -w 0 archivo.pdf`. |

### Exemplo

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

### Resposta `201`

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

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `409` | [`media_name_already_exists`](/errors#media_name_already_exists) | Já existe um arquivo com esse `name`. Use outro nome ou apague o anterior. |
| `400` | [`unsupported_or_too_large_media`](/errors#unsupported_or_too_large_media) | O tipo de arquivo não é aceito ou o arquivo é grande demais. |
| `400` | [`invalid_file_base64`](/errors#invalid_file_base64) | `file_base64` não é base64 válido. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Listar a biblioteca {#list-media}

<p class="endpoint"><span class="method get">GET</span><code>/v1/media</code><span class="scope">Permissão: <code>media:read</code></span></p>

Devolve os arquivos da biblioteca com o `download_url`.

### Exemplo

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

### Resposta `200`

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

## Baixar um arquivo {#download-media}

<p class="endpoint"><span class="method get">GET</span><code>/v1/media/{mediaAssetId}/download</code><span class="scope">Permissão: <code>media:read</code></span></p>

Devolve os bytes de um arquivo da biblioteca ou de um recebido. Baixe pelo seu servidor: a chave não deve ir para o navegador.

- Com `?redirect=1` responde `302` para uma URL assinada que vence em 5 minutos. Não guarde nem compartilhe.

- Cada dono tem 10 GB de downloads por mês; depois, 3 MXN por GB.

### Parâmetros de rota

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `mediaAssetId` | string · **obrigatório** | O `media_asset_id` do arquivo. |

### Parâmetros de consulta

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `redirect` | string · opcional | `1` para receber uma URL assinada em vez dos bytes. |

### Exemplo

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

### Resposta `200`

O corpo é o arquivo, com o `Content-Type`.

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `404` | [`media_asset_not_found`](/errors#media_asset_not_found) | Não existe arquivo com esse nome ou ID na sua biblioteca. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

## Apagar um arquivo {#delete-media}

<p class="endpoint"><span class="method delete">DELETE</span><code>/v1/media/{mediaAssetId}</code><span class="scope">Permissão: <code>media:write</code></span></p>

Apaga um arquivo da biblioteca. Mensagens já enviadas não mudam.

### Parâmetros de rota

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `mediaAssetId` | string · **obrigatório** | `id` do arquivo. |

### Exemplo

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

### Resposta `200`

```json
{
  "ok": true
}
```

### Erros

| HTTP | Código | Descrição |
| --- | --- | --- |
| `404` | [`media_asset_not_found`](/errors#media_asset_not_found) | Não existe arquivo com esse nome ou ID na sua biblioteca. |

Também pode responder os [erros comuns](/errors#common) de autenticação, remetente e saldo.

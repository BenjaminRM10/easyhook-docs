# Media

The library stores files you reuse by name in any send (`media_name`). They do not expire. Each owner has 1 GB included; beyond that it costs 3 MXN per GB per month.

Files your customers send are downloaded with these routes too. They arrive in webhooks with `media_asset_id`.

## Upload a file to the library {#upload-media}

<p class="endpoint"><span class="method post">POST</span><code>/v1/media</code><span class="scope">Permission: <code>media:write</code></span></p>

Stores a file under a unique name in your organization. Then send it with `media_name`.

- Limits: JPEG, PNG or WebP image up to 5 MB; WebP sticker up to 5 MB; MP4 or 3GPP video, audio and document up to 25 MB.

### Body

| Field | Type | Description |
| --- | --- | --- |
| `name` | string · **required** | Unique name: lowercase letters, numbers, `_`, `.` or `-`. |
| `type` | string · **required** | `image`, `video`, `audio`, `document` or `sticker`. |
| `file_name` | string · **required** | File name. |
| `file_type` | string · **required** | MIME type. |
| `file_base64` | string · **required** | Contents in base64. In a terminal: `base64 -w 0 archivo.pdf`. |

### Example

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

### Response `201`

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

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `409` | [`media_name_already_exists`](/errors#media_name_already_exists) | A file with that `name` already exists. Use another name or delete the old one. |
| `400` | [`unsupported_or_too_large_media`](/errors#unsupported_or_too_large_media) | The file type is not supported or the file is too large. |
| `400` | [`invalid_file_base64`](/errors#invalid_file_base64) | `file_base64` is not valid base64. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## List the library {#list-media}

<p class="endpoint"><span class="method get">GET</span><code>/v1/media</code><span class="scope">Permission: <code>media:read</code></span></p>

Returns the library files with their `download_url`.

### Example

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

### Response `200`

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

## Download a file {#download-media}

<p class="endpoint"><span class="method get">GET</span><code>/v1/media/{mediaAssetId}/download</code><span class="scope">Permission: <code>media:read</code></span></p>

Returns the bytes of a library file or of one you received. Download it from your server: the key must not reach the browser.

- With `?redirect=1` it answers `302` to a signed URL that expires in 5 minutes. Do not store or share it.

- Each owner has 10 GB of downloads per month; after that, 3 MXN per GB.

### Path parameters

| Field | Type | Description |
| --- | --- | --- |
| `mediaAssetId` | string · **required** | The file's `media_asset_id`. |

### Query parameters

| Field | Type | Description |
| --- | --- | --- |
| `redirect` | string · optional | `1` to get a signed URL instead of the bytes. |

### Example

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

### Response `200`

The body is the file, with its `Content-Type`.

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `404` | [`media_asset_not_found`](/errors#media_asset_not_found) | No file with that name or ID exists in your library. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

## Delete a file {#delete-media}

<p class="endpoint"><span class="method delete">DELETE</span><code>/v1/media/{mediaAssetId}</code><span class="scope">Permission: <code>media:write</code></span></p>

Deletes a library file. Messages already sent are not affected.

### Path parameters

| Field | Type | Description |
| --- | --- | --- |
| `mediaAssetId` | string · **required** | File `id`. |

### Example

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

### Response `200`

```json
{
  "ok": true
}
```

### Errors

| HTTP | Code | Description |
| --- | --- | --- |
| `404` | [`media_asset_not_found`](/errors#media_asset_not_found) | No file with that name or ID exists in your library. |

It can also return the [common errors](/errors#common) for authentication, sender and balance.

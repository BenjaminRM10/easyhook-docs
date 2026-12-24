# Quickstart {#quickstart}

Connect WhatsApp Business, create an API key, and send your first message in about 10 minutes. You need a WhatsApp Business number and access to your Meta business account.

Your first message is free. Each account has 100 Easyhook sends per month at no charge.

## 1. Create your account {#account}

Open [easyhook.dev](https://www.easyhook.dev/portal), sign up, and create an organization. Your numbers, keys, and balance belong to that organization.

## 2. Connect your number {#connect}

In the portal, open **Connect channels** and choose a mode:

| Mode | Use it when |
| --- | --- |
| **Coexistence** | The number already uses WhatsApp Business and must keep working in the app. |
| **Cloud API** | The number is new or will be used only through the API. |

Follow Meta's steps. When you finish, the number appears as connected. If anything fails, see [Connect a number](/guides/connect-whatsapp).

## 3. Create an API key {#key}

Open **API**, create a key, and copy it. The full key is shown once. Store it in an environment variable:

```bash
export EASYHOOK_API_KEY="eh_live_tu_llave"
```

Check the key and list the senders it can use:

```bash
curl https://api.easyhook.dev/v1/senders \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

For WhatsApp, `address` is the phone number in international digits. Use it as `from`.

```json
{
  "senders": [
    { "provider": "whatsapp", "account_id": "109876543210987", "name": "Ventas", "address": "15550100002" }
  ]
}
```

## 4. Open the service window {#open-window}

From your personal phone, send “hello” to the connected number. WhatsApp allows free-form text for 24 hours after the customer's message. To contact someone first, use an approved [template](/guides/templates).

## 5. Send your first message {#send}

Replace `from` and `to` with your numbers, including the country code and no `+`:

```bash
curl -X POST https://api.easyhook.dev/v1/messages/text \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "to": "15550100003",
    "body": "Hola desde Easyhook"
  }'
```

```javascript
const response = await fetch("https://api.easyhook.dev/v1/messages/text", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.EASYHOOK_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ from: "15550100002", to: "15550100003", body: "Hola desde Easyhook" }),
});
console.log(response.status, await response.json());
```

```python
import os

import requests

response = requests.post(
    "https://api.easyhook.dev/v1/messages/text",
    headers={"Authorization": f"Bearer {os.environ['EASYHOOK_API_KEY']}"},
    json={"from": "15550100002", "to": "15550100003", "body": "Hola desde Easyhook"},
)
print(response.status_code, response.json())
```

A successful response looks like this:

```json
{ "ok": true, "wamid": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY" }
```

## If something fails {#troubleshooting}

Every API error includes an `error` code. Look it up in [Errors](/errors).

| Code | Fix |
| --- | --- |
| `invalid_api_key` | Check the complete key and make sure it starts with `eh_live_`. |
| `phone_not_found` | `from` is not connected to this organization. Copy `address` from `GET /v1/senders`. |
| `customer_service_window_closed` | Send a message from the customer phone, then retry. |
| `invalid_whatsapp_recipient` | Add the recipient country code to `to`. |
| `sender_not_allowed` | Edit the key in **API** to allow this sender. |

## Next step {#next}

- [Receive customer messages](/guides/webhooks) on your server.
- [Send a template](/guides/templates) outside the service window.
- [Schedule a reminder](/guides/scheduling).
- Connect an AI agent with [MCP](/mcp) or automate with [n8n](/n8n).

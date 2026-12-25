# Receive messages {#receive}

When a customer writes to you, Easyhook sends an event to your server with a `POST`. The format is the same on every channel. This guide creates the subscription, verifies the signature and responds correctly.

## 1. Prepare a URL {#url}

You need a public HTTPS URL that accepts `POST` with JSON. To test without a server, use a temporary URL from a service such as webhook.site; for local development, a tunnel such as `cloudflared` or `ngrok`.

## 2. Create the subscription {#create}

```bash
curl -X POST https://api.easyhook.dev/v1/webhooks \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "My server",
    "url": "https://example.com/webhooks/easyhook",
    "providers": ["whatsapp"],
    "events": ["message.*", "status.*"],
    "scope": { "type": "organization" }
  }'
```

The response includes `secret` **only once**. Store it in an environment variable: you use it to verify every delivery.

```json
{
  "webhook": { "id": "15c4a110-7e2d-4b9a-8f63-0d1e2c3b4a5f", "status": "active" },
  "secret": "whsec_3f9c2a71d8e4b6…"
}
```

- `providers` selects the channels; `["*"]` receives all of them.
- `events` filters: `message.*` are incoming messages and `status.*` are delivery and read receipts. The list is in [Webhook events](/webhooks#filters).
- `scope` limits the subscription to a number (`{ "type": "phone", "from": "15550100002" }`), a WhatsApp Business account (`waba`) or a channel (`channel`).

You can also create it in the portal, under **Webhooks**.

## 3. Verify the signature {#verify}

Each delivery includes `X-Easyhook-Signature: sha256=<hex>`: the HMAC-SHA256 of the exact body you received, keyed with your `secret`. Compute it over the raw bytes, before parsing them as JSON.

```javascript
import { createHmac, timingSafeEqual } from "node:crypto";
import { createServer } from "node:http";

const secret = process.env.EASYHOOK_WEBHOOK_SECRET;

function isValid(rawBody, header) {
  const expected = "sha256=" + createHmac("sha256", secret).update(rawBody).digest("hex");
  return header?.length === expected.length && timingSafeEqual(Buffer.from(header), Buffer.from(expected));
}

createServer((req, res) => {
  const chunks = [];
  req.on("data", (chunk) => chunks.push(chunk));
  req.on("end", () => {
    const rawBody = Buffer.concat(chunks);
    if (!isValid(rawBody, req.headers["x-easyhook-signature"])) {
      res.writeHead(401).end();
      return;
    }
    res.writeHead(200).end();
    const event = JSON.parse(rawBody);
    console.log(event.type, event.contact?.id, event.message?.text);
  });
}).listen(3000);
```

```python
import hashlib
import hmac
import json
import os

from flask import Flask, request

app = Flask(__name__)
secret = os.environ["EASYHOOK_WEBHOOK_SECRET"].encode()


@app.post("/webhooks/easyhook")
def easyhook():
    raw_body = request.get_data()
    expected = "sha256=" + hmac.new(secret, raw_body, hashlib.sha256).hexdigest()
    if not hmac.compare_digest(expected, request.headers.get("X-Easyhook-Signature", "")):
        return "", 401
    event = json.loads(raw_body)
    print(event["type"], event.get("contact", {}).get("id"), event.get("message", {}).get("text"))
    return "", 200
```

## 4. Read the event {#event}

A WhatsApp text message arrives like this:

```json
{
  "id": "7ef9509d-8dc2-43d5-9887-1eb7abe3a12e",
  "type": "message.received",
  "channel": "whatsapp",
  "account": { "id": "109876543210987", "phone": "15550100002" },
  "contact": { "id": "15550100003", "name": "Ana" },
  "message": {
    "id": "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY",
    "type": "text",
    "text": "Is my order ready yet?",
    "timestamp": "2027-01-08T16:00:00.000Z"
  }
}
```

To reply, use `account.id` (or the number) as `from` and `contact.id` as `to` in [Send a text](/reference/messages#send-text). The other message types and events are in [Webhook events](/webhooks).

## 5. Respond quickly {#respond}

- Respond with `2xx` in under 10 seconds. Store the event and process it later; don't call other services before responding.
- Any other response, or none at all, counts as a failure. Easyhook retries up to five times with increasing delays and honors `Retry-After`.
- Easyhook does not follow redirects: the URL must respond directly.
- The same delivery can arrive twice. Use the event `id` (or the `X-Easyhook-Delivery` header) to discard duplicates.
- If your URL responds with `404` or `410` many times in a row, Easyhook pauses the subscription and notifies you by email. Resume it with [`POST /v1/webhooks/{id}/resume`](/reference/webhooks#resume-webhook).

Receiving and delivering events is free.

## Recover missed events {#recover}

- Failed deliveries can be retried with [`POST /v1/webhooks/{id}/replay`](/reference/webhooks#replay-webhook). They keep their `id`.
- To load the history imported from the WhatsApp Business app into a new system, use [Replay history](/reference/webhooks#start-history-replay).
- To pause without deleting the subscription, use [`POST /v1/webhooks/{id}/pause`](/reference/webhooks#pause-webhook).

## Other ways to authenticate {#auth-types}

If your server can't verify HMAC, create the subscription with `auth_type`:

| `auth_type` | What you receive |
| --- | --- |
| `hmac` (default) | `X-Easyhook-Signature: sha256=<hex>` |
| `bearer` | `Authorization: Bearer <secret>` |
| `custom_header` | The header you name in `auth_header_name`, carrying the secret |
| `none` | Nothing. For testing only. |

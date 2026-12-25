# Templates {#templates}

A template is a message that Meta approves before you use it. It is the only thing you can send to someone who hasn't written to you in the last 24 hours: confirmations, reminders, shipping updates, promotions.

Templates live in the WhatsApp Business account: every number in that account shares them.

## Categories {#categories}

| Category | Used for | Example |
| --- | --- | --- |
| `UTILITY` | Something the customer asked for or expects | "Your order A-1024 is ready for pickup." |
| `MARKETING` | Promotions and news | "This weekend, 20% off storewide." |
| `AUTHENTICATION` | Verification codes | "Your code is 482913." |

Meta reviews the text and may change the category. Before submitting it for approval, you can [check the category](/reference/templates#classify-template) with Easyhook.

## 1. Create the template {#create}

You can create it in the portal (**Templates**), in WhatsApp Manager or through the API. Variables are written as `{{1}}`, `{{2}}`, and each one needs an example:

```bash
curl -X POST https://api.easyhook.dev/v1/templates \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Idempotency-Key: template-order-ready-v1" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "name": "order_ready",
    "language": "en_US",
    "category": "UTILITY",
    "components": [
      {
        "type": "BODY",
        "text": "Hi {{1}}, your order {{2}} is ready for pickup.",
        "example": { "body_text": [["Ana", "A-1024"]] }
      }
    ]
  }'
```

The template starts as `PENDING`. Meta usually responds within minutes. The result arrives through the `template.status_updated` webhook, or you can check it:

```bash
curl "https://api.easyhook.dev/v1/templates?from=15550100002" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

If you created it in WhatsApp Manager, [sync it](/reference/templates#sync-templates) first so Easyhook knows about it.

## 2. Make sure you have consent {#consent}

Easyhook only sends templates to contacts with a recorded opt-in. If you already collected permission on your website or CRM, record it once per contact:

```bash
curl -X POST https://api.easyhook.dev/v1/consent \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "to": "15550100003",
    "scope": "service",
    "status": "opt_in",
    "source": "checkout",
    "evidence": { "form": "checkout-v4", "accepted_at": "2027-01-08T18:00:00Z" }
  }'
```

Use `scope: "marketing"` for marketing templates. Other ways to get consent are in [Consent](/guides/consent).

## 3. Send the template {#send}

Choose the template by name and language, and pass the variables in order:

```bash
curl -X POST https://api.easyhook.dev/v1/messages/template \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Idempotency-Key: order-A-1024-ready" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "to": "15550100003",
    "template": { "name": "order_ready", "language": "en_US" },
    "parameters": { "body": ["Ana", "A-1024"] }
  }'
```

With `Idempotency-Key`, if you repeat the call with the same key within 25 hours, you get the same `wamid` and the customer does not receive the message twice. Use a new key for each different send.

If the template uses named variables (`{{name}}`), pass them as an object: `"parameters": { "body": { "name": "Ana" } }`.

## Header with an image, video or document {#media-header}

To approve it, Meta asks for a sample file. Upload it with [Upload header media](/reference/templates#upload-template-media) and use the `handle` it returns in `components[].example.header_handle`.

When sending, Easyhook uses that same file. To send a different one, add `media` with one of `name` (from your [library](/reference/media)), `link` or `id`:

```json
{
  "template": { "name": "january_offer", "language": "en_US" },
  "media": { "name": "january-offer-2027" }
}
```

## Common errors {#errors}

| Code | Cause |
| --- | --- |
| `phone_or_template_not_found` | The name or language doesn't match, or the template hasn't been synced. |
| `template_not_approved` | Meta hasn't approved it yet or rejected it. |
| `opt_in_required` | The contact has no opt-in. See step 2. |
| `recipient_opted_out` | The contact asked not to receive messages. Don't insist. |
| `meta_send_failed` | Meta rejected it; check `meta_code` in [Meta codes](/errors#meta). |

# Schedule messages {#scheduling}

To send a reminder tomorrow at 9, add `at` to the send. Easyhook stores it and sends it at that time. It works with text, files and templates.

## Schedule a message {#schedule}

```bash
curl -X POST https://api.easyhook.dev/v1/messages/template \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Idempotency-Key: appointment-reminder-311" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "to": "15550100003",
    "template": { "name": "appointment_reminder", "language": "en_US" },
    "parameters": { "body": ["Ana", "Friday the 10th at 9:00"] },
    "at": "2027-01-09T09:00:00-06:00",
    "expires_at": "2027-01-09T09:30:00-06:00",
    "client_reference": "appointment-311"
  }'
```

The API responds with `202` and the ID of the scheduled message:

```json
{
  "ok": true,
  "scheduled": true,
  "scheduled_message": {
    "id": "8d4f2b6a-3e1c-4a7d-9f50-6c2b8e1a0d37",
    "client_reference": "appointment-311",
    "kind": "whatsapp_template",
    "status": "scheduled",
    "scheduled_at": "2027-01-09T15:00:00.000Z",
    "attempt_count": 0
  }
}
```

- `at` is an ISO 8601 date. A time zone (`-06:00` or `Z`) is honored; without one it is read as UTC.
- `expires_at` is the latest useful time. If for some reason the message couldn't be sent before then, it fails with `scheduled_message_expired` instead of arriving late. It defaults to `at` + 15 minutes.
- `client_reference` is your own ID. It comes back in the message's webhooks.
- `Idempotency-Key` prevents scheduling the same reminder twice if you repeat the call.

## Free text or template {#window}

A scheduled text or file is only sent if the 24-hour window is still open at the `at` time. If Easyhook already knows it won't be, it responds with `409 scheduled_customer_service_window_closed` when you schedule it. For reminders far in the future, use a template.

## Check and cancel {#manage}

```bash
curl https://api.easyhook.dev/v1/scheduled-messages/8d4f2b6a-3e1c-4a7d-9f50-6c2b8e1a0d37 \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

`status` goes through `scheduled` and `processing` and ends in `sent`, `failed` or `cancelled`. Once sent, `message_id` holds the `wamid` and `provider_status` tells you whether it was delivered or read.

While it is `scheduled` you can cancel it:

```bash
curl -X DELETE https://api.easyhook.dev/v1/scheduled-messages/8d4f2b6a-3e1c-4a7d-9f50-6c2b8e1a0d37 \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

You can also view and cancel them in the portal, under **Scheduled**.

## Get notified by webhook {#webhooks}

Subscribe to `scheduled.*` to find out when a message is created, sent, fails or is cancelled, without polling. Every event includes your `client_reference`.

## If it fails {#failures}

Easyhook retries only when it knows the previous attempt did not arrive, up to five times and never after `expires_at`. The final error tells you what to do:

| Field | What it means |
| --- | --- |
| `delivery_state: "not_sent"` | It did not arrive. It is safe to create a new attempt if it is still useful. |
| `delivery_state: "unknown"` | It may have arrived. Don't resend it automatically; check the delivery. |
| `fallback_allowed: true` | A free-text message wasn't sent because the window closed. You can send a template. |

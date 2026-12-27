# Schedule messages {#scheduling}

You can schedule a WhatsApp message in the portal or [through the API](#schedule). Check the send time and the recipient’s customer service window before you confirm.

## In the portal {#portal}

Owners, administrators and developers can schedule and cancel messages with an [organization API key](/permissions) that has `messages:write` and access to the sender. Agents can view scheduled messages.

1. In the [portal](https://www.easyhook.dev/portal?section=scheduled), open **Scheduled** and select **Schedule message**.
2. Choose the WhatsApp sender and enter the recipient’s phone number including the country code.
3. Pick a date and time at least 30 seconds in the future. The portal uses your browser’s time zone. Check it, especially if the recipient lives in another time zone. The portal allows up to 15 minutes after the scheduled time to start a send attempt.
4. Write a text message, select a file from the library or choose a template approved for that number.
5. Select **Review message** and check the recipient, content and send time. Select **Edit** to make changes.
6. Enter your **API key** and select **Confirm schedule**. The message will appear in **Upcoming**. The portal does not save the key. API rates apply.

Text messages can contain up to 4,096 characters. Images, videos and documents accept captions of up to 1,024 characters. Audio and stickers have no captions. For templates, fill in the variables before reviewing the message.

To change the time, open **Upcoming** and select **Cancel scheduled message** while the status is **Scheduled**. Enter your API key and select **Confirm cancellation**. Check that the message appears in **Cancelled** before creating another one. Once the status changes to **Sending**, you can no longer cancel it.

If the message fails, open **Failed** to see why. If you have access to **Logs**, open them from the message to see the details. If you lose your connection while confirming, check **Upcoming** and **Sent** before trying again.

## Through the API {#schedule}

Include `at` in your [text](/reference/messages#send-text), [media](/reference/messages#send-media) or [template](/reference/messages#send-template) request. Without `at`, Easyhook sends the message immediately. Replace the dates in the example with future dates.

```bash
curl -X POST https://api.easyhook.dev/v1/messages/template \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Idempotency-Key: appointment-reminder-311" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "to": "15550100003",
    "template": { "name": "appointment_reminder", "language": "en_US" },
    "parameters": { "body": ["Ana", "Sunday, January 10 at 9:00"] },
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

- `at` — Use an ISO 8601 date and time at least 30 seconds in the future. If you omit the time zone, Easyhook uses UTC. For example, 09:00 with the offset `-06:00` is 15:00 UTC.
- `expires_at` sets the deadline for starting a send attempt. Include a time zone and choose a time after `at`. The default is 15 minutes after `at`. Expiration cannot recall a message the provider already accepted.
- `client_reference` is your own ID. It comes back in the message's webhooks.
- `Idempotency-Key` prevents scheduling the same reminder twice if you repeat the call.

## Free text or template {#window}

For free-form text or media, the 24-hour WhatsApp customer service window must still be open at the scheduled time. If Easyhook already knows it will be closed, the API returns `409 scheduled_customer_service_window_closed`. Outside the window, use an [approved template](/guides/templates) and verify the recipient’s [consent](/guides/consent).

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

## Get notified by webhook {#webhooks}

Subscribe to `scheduled.*` to learn when a message is created, cancelled, fails or is accepted by the provider. Add `status.*` for delivery and read receipts. Use `client_reference` to match [events](/webhooks) to your records.

## If it fails {#failures}

Easyhook retries only when it knows the previous attempt was not sent. It makes up to five attempts in total and never starts one after `expires_at`. The final error tells you what to do.

| Field | What it means |
| --- | --- |
| `delivery_state: "not_sent"` | It did not arrive. It is safe to create a new attempt if it is still useful. |
| `delivery_state: "unknown"` | It may have arrived. Check delivery before sending it again. |
| `fallback_allowed: true` | A free-text message wasn't sent because the window closed. You can send a template. |

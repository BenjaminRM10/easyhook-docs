# How it works {#concepts}

Easyhook is a single API for WhatsApp, SMS, Messenger, Instagram, Telegram, TikTok, Mercado Libre, email and Live Chat. You connect each channel once in the portal, then send and receive through the same routes.

## Organization {#organization}

Everything belongs to an organization: numbers and channels, API keys, balance, webhooks and integrations. A key only works inside its own organization. Never send `tenant_id`: the organization comes from the key, and if you send it the API responds with `tenant_id_not_allowed`.

You can invite your team from the portal. Each person signs in with their own account.

## Senders and `from` {#senders}

A sender is any connected number or channel. On every send, `from` says which one to use:

| Channel | What goes in `from` |
| --- | --- |
| WhatsApp | Your number in international digits (`15550100002`) or its Phone Number ID. |
| SMS | Your Easyhook number in E.164 (`+13125550100`). |
| Messenger, Instagram | The page or account ID. |
| Telegram | The account ID or the bot's `@username`. |
| Email | The mailbox address (`sales@example.com`). |

`GET /v1/senders` lists yours. If the same value exists on two channels, the API responds with `409 ambiguous_sender` and you need to send `channel`. Easyhook never picks a different sender on its own.

## Keys and permissions {#keys}

Keys are created in the portal, under **API**. They go in the `Authorization: Bearer eh_live_...` header.

Each key has permissions by area (`messages:write`, `templates:read`, `webhooks:write`…) and can be limited to specific numbers or channels. A key for an AI agent should have only what it needs. The full list is in [Key permissions](/permissions).

## WhatsApp's 24-hour window {#service-window}

WhatsApp lets you send free text, files, buttons and Flows only during the 24 hours after the customer's last message. Outside that window you can only send Meta-approved [templates](/guides/templates).

If the window is closed, the API responds with `409 customer_service_window_closed` and sends nothing. Other channels have their own rules: Messenger and Instagram also limit how long you can reply; email does not.

## Incoming messages {#inbound}

Messages from your customers reach the portal's Inbox and, if you create a subscription, your server by [webhook](/guides/webhooks). Every channel uses the same event format: only `channel` and the provider IDs change. You can also read the history with [Conversations](/reference/conversations).

## Billing {#billing}

Easyhook charges per use, with no monthly plan. You top up your balance in the portal, and it never expires.

- Each owner gets 100 messages a month free of Easyhook charges, shared across their organizations.
- Receiving messages and webhook deliveries are free.
- Meta bills its WhatsApp fees separately, directly to your Meta account.
- Telephony numbers have an activation fee, monthly rent and usage. See [Telephony](/telecom).

If the balance is not enough, the API responds with `402 insufficient_balance` and does not run the operation.

## Safe retries {#idempotency}

Send the `Idempotency-Key` header with a unique value per operation, such as the order ID. If the network fails and you repeat the call with the same key, Easyhook does not charge twice, and for templates and scheduled messages it does not send twice either.

Every error includes `retryable` and `delivery_state`. Only retry when `retryable` is `true`. With `delivery_state: "unknown"` the message may have arrived: check before sending it again. More detail in [Errors](/errors#format).

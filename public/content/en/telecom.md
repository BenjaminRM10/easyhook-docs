# Telephony {#telecom}

With Telephony you buy your own numbers in the United States, Canada or Mexico to send and receive SMS and MMS and to make and receive calls. You can also place WhatsApp calls from your WhatsApp numbers. Calls can be answered from the portal, the mobile app, your own software or an AI voice agent.

## Buy a number {#buy}

From the portal (**Organization > Numbers**) or through the API:

1. Search for numbers with [`GET /v1/telecom/numbers/available`](/reference/telephony#search-numbers). Each result includes `activation_price`, `initial_period_price`, `monthly_price` and `due_today` in your balance currency.
2. Buy with [`POST /v1/telecom/numbers/orders`](/reference/telephony#order-number), sending the same amounts. If the price changed, the order is rejected with `telecom_price_changed` and nothing is charged.

Some countries require regulatory documents before you buy; the portal asks for them when needed. A number with SMS needs an active messaging profile for the destination country.

## Pricing {#pricing}

| Item | How it is charged |
| --- | --- |
| Activation | Once, at purchase. |
| First period | The remaining days of the purchase month, including today. Included in `due_today`. |
| Rent | In advance, on the 1st of each month at 00:00 UTC. |
| SMS and MMS | Per segment or message, inbound and outbound, according to the quote. |
| Calls | Per connected second; the cost depends on the direction and destination. |

Quotes in MXN already include exchange-rate protection: what you see is what you pay. If your balance does not cover the rent, the number enters a grace period and is then released; the `number.renewal_due`, `number.grace` and `number.released` events keep you informed.

## SMS and MMS {#sms}

Send with [Send a text](/reference/messages#send-text) and your number in `from`, in E.164:

```bash
curl -X POST https://api.easyhook.dev/v1/messages/text \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Idempotency-Key: sms-order-A-1024" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "+13125550100",
    "to": "+13125550199",
    "body": "Your order A-1024 shipped today."
  }'
```

If the same number is also connected to WhatsApp, add `"channel": "sms"`.

Before sending, Easyhook holds the maximum possible cost (`maximum_reserved_cost`) from your balance. When the carrier confirms the segments, it charges the actual cost and releases the rest. SMS you receive reach the Inbox and your webhooks as `message.received` with `channel: "sms"`.

## Calls {#calls}

To place a call, first register where it will be answered: a browser, the app, your server or a SIP address ([Register an answering endpoint](/reference/telephony#register-call-endpoint)). Web, Android and iOS get a WebRTC token.

Then start the call:

```bash
curl -X POST https://api.easyhook.dev/v1/calls \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Idempotency-Key: call-crm-1842" \
  -H "Content-Type: application/json" \
  -d '{
    "channel": "phone",
    "from": "+13125550100",
    "to": "+13125550199",
    "endpoint_id": "4b2d8f6e-9a1c-4e3b-a7d5-0c9e8f7a6b54",
    "max_duration_seconds": 1800
  }'
```

`max_duration_seconds` is required (30 to 14,400). Easyhook holds the cost of that duration and ends the call when it reaches the limit. Only connected time is charged; an unanswered call costs nothing.

## Incoming calls {#inbound}

When a call comes in, Easyhook offers it to one answering endpoint at a time and notifies you with the `call.offered` webhook:

1. The endpoint that answers [claims](/reference/telephony#claim-call) it. Only one wins.
2. For WhatsApp calls, it [pre-accepts](/reference/telephony#pre-accept-call) with your SDP answer, connects the audio and [accepts](/reference/telephony#accept-call) with the same SDP.
3. If it can't take the call, it [declines](/reference/telephony#decline-call) it and the call moves to the next endpoint.

By default, the agent assigned to the contact rings first, then whoever has gone longest without a call, and finally the owners and admins. Each attempt rings for 20 seconds. You can change this with [call routing](/reference/telephony#update-call-routing).

## WhatsApp calls {#whatsapp-calling}

To call a customer on WhatsApp you need their permission:

1. [Check the permission](/reference/telephony#get-whatsapp-calling-permission). If `start_call` is allowed, you can call right away.
2. If not, and Meta allows `send_call_permission_request`, [request it](/reference/telephony#request-whatsapp-calling-permission). The answer arrives by webhook.
3. Call with `POST /v1/calls`, `channel: "whatsapp"` and your WebRTC client's SDP offer in `session`.

Meta bills WhatsApp calls directly to your account; Easyhook charges its per-minute rate. The audio never passes through Easyhook.

## AI voice agents {#voice-ai}

You can connect your ElevenLabs account under **Integrations** and assign an agent to each number: one to answer and, optionally, another to place calls. Audio flows directly between the carrier and ElevenLabs; the prompt, voice and tools are configured in ElevenLabs.

For incoming calls, the agent can always answer or answer first and then hand over to your team. If you enable human handoff, the agent can transfer the call to your team.

For outbound calls with `handler: "ai"`:

- The contact needs a voice opt-in recorded with [`POST /v1/consent`](/reference/consent#record-consent) and `channel: "voice"`.
- Easyhook allows one attempt per hour and three every 24 hours per number and contact.
- They only work over the phone network, not WhatsApp.
- You can pass data to the agent in `context` (simple values, no credentials).

```json
{
  "channel": "phone",
  "handler": "ai",
  "from": "+13125550100",
  "to": "+13125550199",
  "max_duration_seconds": 900,
  "context": { "customer_id": "crm-1842", "language": "en" }
}
```

## Events {#webhooks}

Subscribe with `providers: ["sms"]` or `["voice"]`. WhatsApp calls use `voice`.

| Event | When it arrives |
| --- | --- |
| `message.received`, `message.status` | An SMS or MMS was received, or a message you sent changed delivery status |
| `call.initiated`, `call.ringing`, `call.answered`, `call.ended` | The lifecycle of a call |
| `call.offered` | An incoming call is waiting for an answering endpoint to claim it |
| `call.cost_updated` | The final cost of the call was calculated |
| `number.renewal_due`, `number.renewed`, `number.grace`, `number.released` | Number rent |

The format of each event is in [Webhook events](/webhooks).

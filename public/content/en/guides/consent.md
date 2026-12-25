# Consent {#consent}

Meta requires the customer's permission to receive messages from a business, and Easyhook enforces it: templates are only sent to contacts with a recorded opt-in. Each contact has two separate permissions, `service` (service notifications) and `marketing`.

Easyhook keeps the record, but collecting valid permission and honoring opt-outs is your organization's responsibility.

## What gets blocked {#rules}

| Contact status | Templates | Free text within 24 hours |
| --- | --- | --- |
| `opt_in` | Sent | Sent |
| `unknown` (no record) | `409 opt_in_required` | Sent |
| `opt_out` | `409 recipient_opted_out` | Sent |

Free text is still allowed after an opt-out because the customer wrote first.

## Option 1: record the permission you already have {#record}

If the customer agreed on your website, your app or your CRM, record the opt-in with the evidence: what they agreed to and when.

```bash
curl -X POST https://api.easyhook.dev/v1/consent \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "to": "15550100003",
    "scope": "marketing",
    "status": "opt_in",
    "source": "web_signup",
    "evidence": { "form": "signup-v3", "url": "https://example.com/signup", "accepted_at": "2027-01-08T18:00:00Z" }
  }'
```

If the customer opts out through another channel, record `"status": "opt_out"` right away.

## Option 2: ask on WhatsApp {#flow}

Easyhook has two ready-made Flows: one to opt in and one to opt out. Enable them once per WhatsApp Business account:

```bash
curl -X POST https://api.easyhook.dev/v1/consent/enable \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "copy": { "language": "en", "business_name": "Example Store" }
  }'
```

Then, when the customer writes to you, send them the Flow. Because it is an interactive message, the 24-hour window must be open:

```bash
curl -X POST https://api.easyhook.dev/v1/consent \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{ "from": "15550100002", "to": "15550100003", "mode": "opt_in" }'
```

The customer's answer is saved automatically and arrives by webhook as `consent.updated`.

With `auto_opt_in_enabled: true`, Easyhook sends the Flow on its own 23 hours after each contact's first message, if the window is still open and the contact hasn't decided yet.

## Keyword opt-outs {#keywords}

If a customer writes phrases such as "stop" or "unsubscribe", Easyhook doesn't opt them out immediately: it marks `pending_opt_out` and, if consent is enabled, sends the opt-out Flow so they can confirm. The mark lasts one hour.

You can add your own phrases with `custom_keywords` in [Update the configuration](/reference/consent#update-consent-config).

## Check the status {#status}

```bash
curl "https://api.easyhook.dev/v1/consent/status?from=15550100002&contact=15550100003" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

`unknown` means there is no record, not that the customer agreed. To avoid polling, subscribe to `consent.updated`.

## AI calls {#voice}

Outbound calls with a voice agent need a separate voice opt-in, per Easyhook number and destination. It is recorded with the same route and `channel: "voice"`. See [Telephony](/telecom).

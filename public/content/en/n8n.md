# n8n {#n8n}

The `n8n-nodes-easyhook` package adds three nodes to n8n: **Easyhook** to send and manage, **Easyhook Trigger** to receive events and **Easyhook Session** for Live Chat and onboarding without an organization key.

> **Version.** This page describes `n8n-nodes-easyhook` 0.3.0. Workflows saved with earlier versions keep working.

## Install {#install}

In n8n, open **Settings > Community Nodes**, choose **Install** and enter:

```text
n8n-nodes-easyhook
```

On self-hosted n8n you can also install it with npm in the custom nodes folder.

## Credential {#credentials}

Create an **Easyhook API** credential with your `eh_live_...` key. n8n tests it with `GET /v1/me`, so you don't need to pick a number to validate it. Use a key with only the permissions your workflows need ([Key permissions](/permissions)).

## Receive events {#trigger}

1. Add **Easyhook Trigger** as the first node and choose the credential.
2. Choose the provider (WhatsApp, Gmail…). The node loads only the compatible events and scopes.
3. Choose the scope: the whole organization, a WhatsApp Business account, a number or a channel.
4. Activate the workflow.

When you activate it, n8n creates the subscription in Easyhook and stores the HMAC secret; when you deactivate it, the subscription is deleted. There is nothing to copy into the portal. Each execution receives the event in the [standard format](/webhooks).

To reply, use `account.id` as the sender and `contact.id` as the recipient in the **Easyhook** node.

## Send a message {#send}

In the **Easyhook** node:

- **Resource:** Message
- **Operation:** Send Text
- **Channel:** the number or channel (filled with your senders)
- **To:** `{{ $json.contact.id }}` when it comes from the Trigger
- **Body:** the text

**Delivery: Humanized** marks the message as read and shows "typing…" before sending. To schedule, open **Additional Options** and fill in **Schedule At** (and, optionally, **Expires At**).

If the 24-hour window is closed, the node fails with `customer_service_window_closed`. Use **WhatsApp > Send Template**.

## Easyhook node resources {#resources}

| Resource | What it does |
| --- | --- |
| Message | Text, files, buttons and quick replies on any channel |
| Message Control | Read receipts, typing indicator, quoted replies and reactions |
| WhatsApp | Templates, Flows, and recording or requesting consent |
| Template | List, sync, check category, create, upload header and delete templates |
| WhatsApp Flow | Create, publish and delete Flows, and read their responses |
| WhatsApp Consent | Configure and enable consent for the account |
| Email | Send, reply, forward, flag, archive and drafts |
| Conversation | List conversations, read messages and wait for the next one |
| Scheduled Message | Get or cancel a scheduled message |
| Media | Upload, list, download and delete files; send a temporary file on Messenger or Instagram |
| Account | Test the key, list senders, check their health and save contact names |
| Webhook | Manage your own subscriptions: create, pause, resume, retry and replay history |
| Onboarding | Create or send onboarding links for your customers |
| Telecom, Call Routing, WhatsApp Calling, Voice Call | Numbers, call routing, calling permissions, and human or AI calls |
| Live Chat | Sign identities and create conversations from your app |

The **Webhook** resource is for subscriptions you manage yourself. The Trigger manages its own; don't create another one for the same workflow.

Each operation maps to an API route; the full list is in the [package inventory](https://github.com/BenjaminRM10/n8n-nodes-easyhook/blob/main/docs/inventory.md). Disconnecting senders and buying numbers are not available in n8n: do them in the portal.

## Easyhook Session {#session}

This node does not use the organization credential. Each item carries a session token:

- **Visitor:** opens a Live Chat session with the widget's public key and the allowed origin, then reads, sends and acts as that visitor.
- **Hosted:** gets an onboarding session and starts the provider authorization.

Session tokens, onboarding links and secrets are sensitive. In workflows that use them, turn off saving execution data and never send them to an AI model.

## Errors {#errors}

When a call fails, the node keeps the Easyhook code. With **Continue On Fail**, the output includes `error_code`, `request_id`, `http_status`, `retryable`, `delivery_state` and `required_action`. Use those fields to decide what to do; a failed send never counts as delivered. The codes are listed in [Errors](/errors).

## Coexistence history {#history}

To receive the history a Coexistence number imports:

1. Create a workflow with **Easyhook Trigger**, the WhatsApp provider and the **Coexistence history (`history.*`)** event.
2. Activate it **before** connecting the number or requesting the sync.
3. Each batch arrives in one execution with up to 100 items. `message.direction` says whether it is inbound (`in`) or outbound (`out`), and `message.source` is `history`.

If the workflow was off or failed, fix it and use **Replay history** in the portal or **Webhook > Replay History**. You don't need to reconnect the number.

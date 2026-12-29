# Connect a WhatsApp number {#connect-whatsapp}

Easyhook uses Meta's official signup (Embedded Signup). Before you start, decide what happens to the number after you connect it: it is not easy to undo.

| | Coexistence | Cloud API |
| --- | --- | --- |
| WhatsApp Business app | Keeps working on the phone | No longer used |
| Number | One already on WhatsApp Business | A new one from Meta, or an existing one you migrate |
| Last step | Scan a QR code | Register the number with a PIN |
| Use it when | Your team keeps replying from the phone | Everything goes through the API, the Inbox or an agent |

> **Important.** A number you migrate to Cloud API stops working in the WhatsApp and WhatsApp Business apps.

## Coexistence {#coexistence}

Requirements:

- The number uses WhatsApp Business, not personal WhatsApp, and Meta considers it eligible.
- You must open the app at least once every 14 days, or Meta disconnects the number.

Steps:

1. In the portal, open **Connect channels > My WhatsApp Business number** and click **Continue with Meta**.
2. In the Meta window, log in and enter your WhatsApp Business number. Meta asks for the number before you choose the portfolio.
3. Meta shows a QR code. Scan it from WhatsApp Business on the phone. You also get a WhatsApp message with a link to the QR code, which helps if you are on that same phone.
4. In the app, confirm the connection and choose whether to share your chat history. Share it only if you plan to import it.
5. Accept Meta's terms, go back to the portal and confirm the number shows as active under **Organization**.

> **If Meta asks for a code by SMS or call instead of the QR code, do not request it.** It means Meta did not recognize the number as WhatsApp Business and is treating it as a new Cloud API number: if you continue, it may stop working in the app. Close the Meta window, make sure the number is on WhatsApp Business (not regular WhatsApp) with an up-to-date app, and try again.

Contacts and current state sync when you connect. Importing the message history is optional and costs a one-time USD 2 or MXN 40 per number. Imported messages arrive as `history.*` events, not as new messages: they must not trigger automatic replies.

## Cloud API {#cloud-api}

1. In the portal, open **Connect channels > WhatsApp API**.
2. Choose a new number from Meta or an existing one.
3. In Meta, choose the portfolio and the WhatsApp Business account.
4. Register the number and set the two-step PIN when Meta asks for it.
5. Confirm the number shows as active in the portal.

## After connecting {#after}

- Create an API key under **API** and send your first message with the [quickstart](/quickstart).
- `GET /v1/senders/{account_id}/health` tells you whether the number is still connected. Subscribe to `channel.health_changed` to find out if Meta disconnects it.
- To stop using the number, disconnect it in the portal or with [`DELETE /v1/senders/{account_id}`](/reference/account#disconnect-sender). The history is not deleted.

## If your customers connect their own number {#hosted-onboarding}

If you build a product on top of Easyhook, your customers don't need to sign in to the portal. Create a session and send them to its `url`: there they authorize with Meta (or Google, Microsoft, Telegram…) and the channel is added to your organization.

```bash
curl -X POST https://api.easyhook.dev/v1/onboarding/sessions \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "provider": "whatsapp",
    "signup_mode": "coexistence",
    "language": "en",
    "return_url": "https://app.example.com/channels",
    "metadata": { "customer_id": "cus_123" }
  }'
```

- The session lasts up to one hour and can be used once.
- You learn the result through the `onboarding.completed` webhook, which includes your `metadata` and the `account_id` of the new channel.
- `POST /v1/onboarding/sessions/send` creates the session and sends the link on WhatsApp from your number.

Every field is in the [onboarding reference](/reference/onboarding).

## Troubleshooting {#troubleshooting}

| Symptom | Cause and fix |
| --- | --- |
| Meta doesn't show the number | The number is not eligible for Coexistence or belongs to another portfolio. Check WhatsApp Manager. |
| Meta asks for an SMS or call code instead of the QR code | Meta did not detect the number on WhatsApp Business. Do not request the code: close the window, update WhatsApp Business and try again. |
| `meta_page_access_unavailable` when connecting Messenger | The page was not selected in the Meta login, or the `pages_messaging` permission was not granted. Try again and select the page. |
| The number shows as `reauthorization_required` | Meta revoked access. Reconnect it from **Connect channels**. |

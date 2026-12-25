# Mailboxes {#mailboxes}

Connect Gmail, Outlook or any IMAP/SMTP mailbox and use it like any other channel: emails reach the Inbox and your webhooks, and you send, reply and forward through the API. All three options use exactly the same routes, so you can switch providers without touching your code.

Email has no 24-hour window: you can write whenever you want, within your provider's limits.

## 1. Connect the mailbox {#connect}

| Provider | In the portal | What you need |
| --- | --- | --- |
| Gmail | **Connect channels > Gmail** | Sign in to Google and accept the permissions. |
| Outlook | **Connect channels > Outlook** | Sign in to Microsoft. |
| Other | **Connect channels > Other email (IMAP/SMTP)** | IMAP and SMTP servers, ports, username and app password. |

With IMAP/SMTP, Easyhook tests both connections before saving and requires TLS or STARTTLS. It only receives emails that arrive after you connect, checking every minute; it doesn't import the existing mailbox. If your provider offers app passwords, use one instead of your main password.

When you're done, the address appears in `GET /v1/senders`. That address is your `from`.

## 2. Send an email {#send}

```bash
curl -X POST https://api.easyhook.dev/v1/messages/email \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "sales@example.com",
    "to": "customer@example.com",
    "subject": "Your quote",
    "body": "Hi, attached is the quote you requested.",
    "html": "<p>Hi, attached is the <strong>quote</strong> you requested.</p>"
  }'
```

If you send `body` and `html`, the email carries both versions. To attach files (up to 10, 20 MB in total), add `attachments` with `filename`, `content_type` and `content_base64`.

## 3. Receive emails {#receive}

Subscribe a webhook to `message.*` with `providers: ["gmail"]` (or `outlook`, `imap_smtp`). Each email arrives like this:

```json
{
  "type": "message.received",
  "channel": "gmail",
  "account": { "id": "sales@example.com" },
  "contact": { "id": "customer@example.com", "name": "Ana" },
  "message": {
    "id": "18f3c2a9b7e4d610",
    "type": "text",
    "subject": "Re: Your quote",
    "text": "Thanks, does it include shipping?",
    "html": "<p>Thanks, does it include shipping?</p>",
    "thread_id": "18f3c2a9b7e4d600",
    "attachments": []
  }
}
```

`html` comes from the sender: treat it as untrusted and sanitize it before displaying it. Attachments include `media_asset_id` so you can [download them](/reference/media#download-media) with a key that has `media:read`.

## 4. Reply in the same thread {#reply}

Use the same send route with `reply_to_message_id`, the `message.id` of the email you received. Easyhook sets the correct subject, thread and headers:

```bash
curl -X POST https://api.easyhook.dev/v1/messages/email \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "sales@example.com",
    "to": "customer@example.com",
    "subject": "Re: Your quote",
    "body": "Yes, shipping is included.",
    "reply_to_message_id": "18f3c2a9b7e4d610"
  }'
```

## More operations {#more}

| What you want to do | Route |
| --- | --- |
| Forward with a note | [`POST /v1/messages/email/forward`](/reference/email#forward-email) |
| Mark as read or unread, or archive | [`POST /v1/email/actions`](/reference/email#email-action) |
| Leave a draft for someone to review | [`POST /v1/email/drafts`](/reference/email#create-draft) |
| Send that draft | [`POST /v1/email/drafts/{draft_id}/send`](/reference/email#send-draft) |
| Read a customer's history | [`GET /v1/conversations/{contact}/messages`](/reference/conversations#list-messages) with the URL-encoded address (`customer%40example.com`) |

Actions and drafts happen in the real mailbox: an email archived through the API also shows as archived in Gmail.

## AI agents and email {#agents}

An agent can read and answer email with the [MCP server](/mcp) (`list_conversations`, `get_recent_messages`, `send_email`). If you want a person to approve each reply, have the agent create drafts instead of sending.

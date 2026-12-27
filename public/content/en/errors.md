# Errors {#errors}

When something fails, the API answers an HTTP `4xx` or `5xx` and a JSON body with `error`. The `error` code is stable across versions: branch on it, not on the `message` text. This page lists every code the public routes return.

## Format {#format}

```json
{
  "error": "meta_send_failed",
  "meta_code": 131026,
  "retryable": false,
  "delivery_state": "not_sent",
  "meta": {
    "status": 400,
    "code": 131026,
    "message": "Message undeliverable"
  }
}
```

Fields that may come along with `error`:

| Field | Description |
| --- | --- |
| `message` | Human explanation. It may change. |
| `retryable` | `true` if retrying may work. If `false`, fix the cause first. |
| `delivery_state` | `not_sent`: nothing went out. `unknown`: it may have; check before resending. |
| `fallback_allowed` | Scheduled sends: `true` if sending a template instead is safe. |
| `hint` | What to do to fix it. |
| `required_scopes` | Permissions the key is missing. |
| `meta_code` | Meta's numeric code when Meta rejected the operation. |
| `request_id` | Request ID on `5xx` errors. Share it with support. |

## When to retry {#retry}

Retry `429` and `5xx` with growing backoff and the same `Idempotency-Key`; if `retry_after_seconds` or `Retry-After` is present, wait that long. Do not retry `400`, `401`, `403`, `404`, `409` or `422` without changing something: they will fail again.

## Common errors {#common}

Any keyed route can return these.

| HTTP | Code | Description |
| --- | --- | --- |
| `401` | <span id="invalid_api_key"></span>`invalid_api_key` | The key is missing, revoked or lacks the route's permission. Check the `Authorization: Bearer ...` header. |
| `403` | <span id="missing_required_scope"></span>`missing_required_scope` | The key is valid but lacks the permission listed in `required_scopes`. Edit the key in the portal. |
| `403` | <span id="insufficient_api_scope"></span>`insufficient_api_scope` | The key lacks this route's permission. |
| `403` | <span id="sender_not_allowed"></span>`sender_not_allowed` | The key does not allow that number or channel. Nothing was sent or charged. Check `GET /v1/senders` or ask an admin to edit the key. |
| `400` | <span id="invalid_json"></span>`invalid_json` | The body is not valid JSON. Send `Content-Type: application/json`. |
| `400` | <span id="missing_required_fields"></span>`missing_required_fields` | A required field is missing. Some routes list them in `required`. |
| `400` | <span id="tenant_id_not_allowed"></span>`tenant_id_not_allowed` | You sent `tenant_id`. The organization comes from the key; remove the field. |
| `402` | <span id="insufficient_balance"></span>`insufficient_balance` | The balance does not cover the operation. Top up in the portal and retry. |
| `502` | <span id="wallet_charge_failed"></span>`wallet_charge_failed` | The operation could not be charged and did not run. Retry with the same `Idempotency-Key`. |
| `500` | <span id="internal_error"></span>`internal_error` | Easyhook error. `delivery_state: "unknown"`: check before resending. Share the `request_id` with support. |

## Meta codes {#meta}

If Meta rejects a send, the API answers `meta_send_failed` (or `meta_flow_send_failed`, `meta_reaction_failed`) with Meta's code in `meta_code`. `422` is a final rejection, `429` a rate limit you can retry, and `502` a temporary Meta failure. The same codes arrive in the `status.failed` event when a message fails after sending. These are the most common; the full list is in [Meta's documentation](https://developers.facebook.com/docs/whatsapp/cloud-api/support/error-codes).

| `meta_code` | Description | Retry |
| --- | --- | --- |
| <span id="meta-130429"></span>`130429` | You exceeded the number's messages-per-second limit. Retry with backoff. | yes, with backoff |
| <span id="meta-131048"></span>`131048` | Meta limited the number for spam reports. Lower the volume and check quality. | yes, with backoff |
| <span id="meta-131056"></span>`131056` | Too many messages in a row to the same contact. Wait before continuing. | yes, with backoff |
| <span id="meta-131026"></span>`131026` | Undeliverable: the number has no WhatsApp, has not accepted the terms or runs an old version. | no |
| <span id="meta-131047"></span>`131047` | More than 24 hours since the customer's last message. Use a template. | no |
| <span id="meta-131049"></span>`131049` | Meta withheld the marketing message to protect user experience. Do not retry right away. | no |
| <span id="meta-131050"></span>`131050` | The user stopped marketing messages from your business. | no |
| <span id="meta-131051"></span>`131051` | Unsupported message type. | no |
| <span id="meta-131052"></span>`131052` | Meta could not download the file the customer sent. | no |
| <span id="meta-131053"></span>`131053` | Meta could not download your file. Check that the link is public and the format valid. | no |
| <span id="meta-131037"></span>`131037` | The number has no approved display name. | no |
| <span id="meta-131042"></span>`131042` | Payment problem on the Meta account. Add a payment method in WhatsApp Manager. | no |
| <span id="meta-131031"></span>`131031` | Meta locked the account for policy violations. | no |
| <span id="meta-131008"></span>`131008` | A required parameter is missing. | no |
| <span id="meta-131009"></span>`131009` | A parameter has an invalid value. | no |
| <span id="meta-132000"></span>`132000` | The number of variables does not match the template. | no |
| <span id="meta-132001"></span>`132001` | The template does not exist in that language. | no |
| <span id="meta-132005"></span>`132005` | A variable makes the text exceed the limit. | no |
| <span id="meta-132007"></span>`132007` | The content violates Meta's formatting policy. | no |
| <span id="meta-132012"></span>`132012` | A variable has the wrong format (for example, text where an image goes). | no |
| <span id="meta-132015"></span>`132015` | Meta paused the template for low quality. | no |
| <span id="meta-132016"></span>`132016` | Meta disabled the template. | no |
| <span id="meta-133010"></span>`133010` | The number is not registered on Cloud API. Finish registration in the portal. | no |
| <span id="meta-368"></span>`368` | Meta temporarily blocked the account for policy violations. | no |
| <span id="meta-190"></span>`190` | Meta access expired or was revoked. Reconnect the number. | no |
| <span id="meta-10"></span>`10` | The Meta connection lacks a permission. Reconnect the number. | no |

## All codes {#catalog}

### Sender and recipient {#sender}

| HTTP | Code | Description |
| --- | --- | --- |
| `409` | <span id="ambiguous_sender"></span>`ambiguous_sender` | The same `from` exists on several channels. Retry with `channel` set to one of `available_channels`. |
| `502` | <span id="channel_disconnect_failed"></span>`channel_disconnect_failed` | The channel could not be disconnected. Retry. |
| `404` | <span id="channel_not_found"></span>`channel_not_found` | The `from` channel does not exist in your organization or is disconnected. |
| `404` | <span id="channel_or_phone_not_found"></span>`channel_or_phone_not_found` | `from` does not match any number or channel in your organization. |
| `503` | <span id="channel_token_not_available"></span>`channel_token_not_available` | The channel credential is missing. Reconnect it in the portal. |
| `503` | <span id="instagram_page_not_available"></span>`instagram_page_not_available` | The Instagram account has no usable Facebook page. Reconnect it. |
| `400` | <span id="invalid_from"></span>`invalid_from` | `from` is not a valid sender identifier. |
| `400` | <span id="invalid_whatsapp_recipient"></span>`invalid_whatsapp_recipient` | `to` is neither an international phone nor a WhatsApp BSUID. Include the country code. |
| `422` | <span id="operation_not_supported"></span>`operation_not_supported` | That channel does not offer this operation (for example, reactions on Messenger). It is not charged. |
| `404` | <span id="phone_not_found"></span>`phone_not_found` | That number is not connected to your organization. List yours with `GET /v1/senders`. |
| `409` | <span id="sender_identifier_mismatch"></span>`sender_identifier_mismatch` | `phone_id` is a WhatsApp phone but `channel` asks for another channel. |
| `404` | <span id="sender_not_found"></span>`sender_not_found` | No sender with that `account_id` exists in your organization. |
| `409` | <span id="sender_phone_mismatch"></span>`sender_phone_mismatch` | `from` and `phone_id` are different numbers. Send only one. |
| `409` | <span id="sender_waba_mismatch"></span>`sender_waba_mismatch` | The sender does not belong to the given `waba_id`. |
| `400` | <span id="unsupported_channel"></span>`unsupported_channel` | The `channel` value does not exist or the route does not support it. |
| `404` | <span id="waba_not_found"></span>`waba_not_found` | That WhatsApp Business account does not belong to your organization. |
| `503` | <span id="whatsapp_phone_token_not_available"></span>`whatsapp_phone_token_not_available` | The WhatsApp number credential is missing. Reconnect it in the portal. |

### 24-hour window {#window}

| HTTP | Code | Description |
| --- | --- | --- |
| `503` | <span id="conversation_policy_temporarily_unavailable"></span>`conversation_policy_temporarily_unavailable` | Easyhook could not check the 24-hour window. Nothing was sent. Retry with the same `Idempotency-Key`. |
| `409` | <span id="customer_service_window_closed"></span>`customer_service_window_closed` | More than 24 hours passed since the customer's last message, or there is none. Send an approved template. |
| `404` | <span id="latest_inbound_message_not_found"></span>`latest_inbound_message_not_found` | There is no recent message from that contact. Send `message_id` or wait for them to write. |
| `409` | <span id="scheduled_customer_service_window_closed"></span>`scheduled_customer_service_window_closed` | At the `at` time the 24-hour window will be closed. Schedule a template instead. |

### Field validation {#validation}

| HTTP | Code | Description |
| --- | --- | --- |
| `400` | <span id="after_id_contact_mismatch"></span>`after_id_contact_mismatch` | The `after_id` message belongs to another contact. |
| `400` | <span id="after_id_not_found"></span>`after_id_not_found` | The `after_id` message does not exist for that sender. |
| `400` | <span id="ambiguous_cursor"></span>`ambiguous_cursor` | You sent both `after_id` and `after`. Use only one. |
| `400` | <span id="contact_name_too_long"></span>`contact_name_too_long` | The name exceeds 200 characters. |
| `400` | <span id="invalid_after"></span>`invalid_after` | `after` is not an ISO 8601 date. |
| `400` | <span id="invalid_after_id"></span>`invalid_after_id` | `after_id` is not a valid message ID. |
| `400` | <span id="invalid_before"></span>`invalid_before` | `before` is not an ISO 8601 date. Copy `pagination.next_cursor` unchanged. |
| `400` | <span id="invalid_limit"></span>`invalid_limit` | `limit` is outside the allowed range (`range`). |
| `400` | <span id="invalid_target"></span>`invalid_target` | `target` must be `easyhook` or `provider`. |
| `400` | <span id="invalid_timeout_seconds"></span>`invalid_timeout_seconds` | `timeout_seconds` must be between 1 and 300. |
| `422` | <span id="provider_contact_write_unsupported"></span>`provider_contact_write_unsupported` | Meta does not allow writing to the WhatsApp Business app address book. Use `target: "easyhook"`. |
| `429` | <span id="too_many_active_waits"></span>`too_many_active_waits` | This key already has two open waits. Wait `Retry-After` seconds. |

### Content and files {#media}

| HTTP | Code | Description |
| --- | --- | --- |
| `400` | <span id="ambiguous_media_reference"></span>`ambiguous_media_reference` | You sent more than one file source. Use only one of `media_name`, `link` or `id`. |
| `422` | <span id="interactive_buttons_not_compatible"></span>`interactive_buttons_not_compatible` | WhatsApp does not mix `reply` and `url` buttons in one message. |
| `400` | <span id="invalid_file_base64"></span>`invalid_file_base64` | `file_base64` is not valid base64. |
| `400` | <span id="invalid_media_url"></span>`invalid_media_url` | `link` must be a public HTTPS URL without credentials. |
| `400` | <span id="invalid_reaction_emoji"></span>`invalid_reaction_emoji` | `emoji` must be a single emoji or empty. |
| `404` | <span id="media_asset_not_found"></span>`media_asset_not_found` | No file with that name or ID exists in your library. |
| `409` | <span id="media_name_already_exists"></span>`media_name_already_exists` | A file with that `name` already exists. Use another name or delete the old one. |
| `409` | <span id="media_type_mismatch"></span>`media_type_mismatch` | The library file does not match `type` (for example, a PDF sent as `image`). |
| `400` | <span id="sms_media_link_required"></span>`sms_media_link_required` | An MMS accepts files by `link` only. |
| `400` | <span id="unsupported_media_type"></span>`unsupported_media_type` | `type` must be `image`, `video`, `audio`, `document` or `sticker`. |
| `400` | <span id="unsupported_message_type"></span>`unsupported_message_type` | The route does not accept that `type`. |
| `400` | <span id="unsupported_or_too_large_media"></span>`unsupported_or_too_large_media` | The file type is not supported or the file is too large. |

### Templates and Flows {#template}

| HTTP | Code | Description |
| --- | --- | --- |
| `409` | <span id="flow_delete_only_draft"></span>`flow_delete_only_draft` | Meta only allows deleting draft Flows. |
| `404` | <span id="flow_not_found"></span>`flow_not_found` | No Flow with that ID exists in the `from` account. |
| `409` | <span id="flow_not_published"></span>`flow_not_published` | The Flow exists but is not published in Meta. |
| `400` | <span id="invalid_template_category"></span>`invalid_template_category` | `category` must be `UTILITY`, `MARKETING` or `AUTHENTICATION`. |
| `400` | <span id="invalid_template_media_reference"></span>`invalid_template_media_reference` | `media` must have exactly one of `name`, `link` or `id`, and `link` must be public HTTPS. |
| `404` | <span id="phone_or_flow_not_found"></span>`phone_or_flow_not_found` | No Flow with that reference exists in the `from` account. |
| `404` | <span id="phone_or_template_not_found"></span>`phone_or_template_not_found` | No template with that reference exists in the `from` account. Sync with `POST /v1/templates/sync`. |
| `409` | <span id="template_not_approved"></span>`template_not_approved` | The template exists but Meta has not approved it. |

### Consent {#consent}

| HTTP | Code | Description |
| --- | --- | --- |
| `400` | <span id="consent_evidence_required"></span>`consent_evidence_required` | An `opt_in` needs `evidence` with what the person accepted and when. |
| `409` | <span id="consent_not_enabled"></span>`consent_not_enabled` | Consent is not enabled for this account. Enable it with `POST /v1/consent/enable`. |
| `400` | <span id="invalid_voice_consent_evidence"></span>`invalid_voice_consent_evidence` | `source` exceeds 80 characters or `captured_at` is in the future. |
| `400` | <span id="invalid_voice_consent_fields"></span>`invalid_voice_consent_fields` | Voice consent is missing `to`, `status`, `source` or `captured_at`, or they are invalid. |
| `409` | <span id="opt_in_required"></span>`opt_in_required` | The number requires opt-in and this contact has none. Record it with `POST /v1/consent`. |
| `409` | <span id="recipient_opted_out"></span>`recipient_opted_out` | The contact opted out. Templates are not sent. |
| `404` | <span id="voice_sender_not_found"></span>`voice_sender_not_found` | The `from` number is not a Telephony number in your organization. |

### Idempotency {#idempotency}

| HTTP | Code | Description |
| --- | --- | --- |
| `409` | <span id="idempotency_key_expired"></span>`idempotency_key_expired` | The receipt for that key expired (25 hours) and the key stays used. Check delivery before creating a new operation. |
| `409` | <span id="idempotency_key_reused_with_different_request"></span>`idempotency_key_reused_with_different_request` | The key was used with a different body. Use a new key for each operation. |
| `409` | <span id="idempotency_request_in_progress"></span>`idempotency_request_in_progress` | Another request with the same key is still running. Retry later with the same key. |
| `409` | <span id="idempotency_result_unknown"></span>`idempotency_result_unknown` | It is unknown whether the earlier attempt reached Meta. Check delivery first; do not send a fallback automatically. |
| `400` | <span id="invalid_idempotency_key"></span>`invalid_idempotency_key` | `Idempotency-Key` must be 1 to 255 characters. |

### Scheduled messages {#schedule}

| HTTP | Code | Description |
| --- | --- | --- |
| `400` | <span id="invalid_scheduled_at"></span>`invalid_scheduled_at` | Use an ISO 8601 date and time for `at`. |
| `400` | <span id="invalid_scheduled_expires_at"></span>`invalid_scheduled_expires_at` | Set `expires_at` to an ISO 8601 date and time after `at` with an explicit time zone. |
| `400` | <span id="scheduled_at_required_for_expiry"></span>`scheduled_at_required_for_expiry` | If you include `expires_at`, also provide `at`. |
| `400` | <span id="scheduled_at_too_soon"></span>`scheduled_at_too_soon` | Choose a time at least 30 seconds after the API receives the request. |
| `409` | <span id="scheduled_message_not_cancellable"></span>`scheduled_message_not_cancellable` | The send already started, was sent, failed or was cancelled. |
| `404` | <span id="scheduled_message_not_found"></span>`scheduled_message_not_found` | No scheduled message with that ID exists in your organization. |
| `422` | <span id="scheduled_mms_not_supported"></span>`scheduled_mms_not_supported` | MMS cannot be scheduled yet. |
| `422` | <span id="scheduled_sms_not_supported"></span>`scheduled_sms_not_supported` | SMS cannot be scheduled yet. |

### Meta rejections {#meta}

| HTTP | Code | Description |
| --- | --- | --- |
| `502` | <span id="meta_flow_create_failed"></span>`meta_flow_create_failed` | Meta rejected the Flow creation; `meta` has the details. |
| `502` | <span id="meta_flow_delete_failed"></span>`meta_flow_delete_failed` | Meta rejected the deletion; `meta` has the details. |
| `502` | <span id="meta_flow_publish_failed"></span>`meta_flow_publish_failed` | Meta rejected publishing; `meta` has the details (for example, JSON errors). |
| `422` | <span id="meta_flow_send_failed"></span>`meta_flow_send_failed` | Meta rejected the Flow. Same as `meta_send_failed`: check `meta_code`. |
| `422` | <span id="meta_humanized_send_failed"></span>`meta_humanized_send_failed` | Meta rejected the humanized text. Same as `meta_send_failed`. |
| `422` | <span id="meta_reaction_failed"></span>`meta_reaction_failed` | Meta rejected the reaction. Same as `meta_send_failed`. |
| `422` | <span id="meta_send_failed"></span>`meta_send_failed` | Meta rejected the send. `meta_code` has Meta's code. Do not retry a `422`; retry a `429` (honor `retry_after_seconds`); `502` is temporary. See [Meta codes](/errors#meta). |

### Other channels {#channel}

| HTTP | Code | Description |
| --- | --- | --- |
| `502` | <span id="channel_media_send_failed"></span>`channel_media_send_failed` | The channel provider rejected the file or did not respond. |
| `502` | <span id="channel_media_upload_send_failed"></span>`channel_media_upload_send_failed` | The file was stored but the provider did not accept it. |
| `502` | <span id="channel_send_failed"></span>`channel_send_failed` | The channel provider rejected the text or did not respond. |

### Email {#email}

| HTTP | Code | Description |
| --- | --- | --- |
| `502` | <span id="email_action_failed"></span>`email_action_failed` | The email provider rejected the action. |
| `404` | <span id="email_channel_not_found"></span>`email_channel_not_found` | `from` is not a mailbox connected to your organization. |
| `502` | <span id="email_send_failed"></span>`email_send_failed` | The email provider rejected the send or did not respond. Check `GET /v1/senders/{id}/health`. |
| `400` | <span id="invalid_email_action"></span>`invalid_email_action` | `action` must be `mark_read`, `mark_unread` or `archive`, with `message_id`. |
| `400` | <span id="invalid_email_attachments"></span>`invalid_email_attachments` | An attachment lacks `filename`, `content_type` or `content_base64`, has an unsupported format, or there are more than 10 files or 20 MB. |

### Webhooks {#webhook}

| HTTP | Code | Description |
| --- | --- | --- |
| `400` | <span id="all_events_must_be_selected_alone"></span>`all_events_must_be_selected_alone` | `*` in `events` goes alone, with no other events. |
| `400` | <span id="all_providers_must_be_selected_alone"></span>`all_providers_must_be_selected_alone` | `*` in `providers` goes alone, with no other channels. |
| `404` | <span id="history_replay_not_found"></span>`history_replay_not_found` | No replay with that ID exists for this subscription. |
| `400` | <span id="invalid_auth_header_name"></span>`invalid_auth_header_name` | `auth_header_name` is invalid or reserved (`Authorization`, `X-Easyhook-*`). |
| `400` | <span id="invalid_hook_url"></span>`invalid_hook_url` | `url` must be public HTTPS. |
| `400` | <span id="invalid_max_events"></span>`invalid_max_events` | `max_events` must be between 1 and 100,000. |
| `400` | <span id="invalid_provider"></span>`invalid_provider` | `provider` is not a known channel. |
| `400` | <span id="invalid_replay_type"></span>`invalid_replay_type` | `replay_type` must be `history` or `contacts`. |
| `400` | <span id="invalid_scope_type"></span>`invalid_scope_type` | `scope_type` must be `organization`, `waba`, `phone` or `channel`. |
| `400` | <span id="invalid_webhook_events"></span>`invalid_webhook_events` | Some event does not exist or does not fit the channels; `invalid` lists them. |
| `400` | <span id="invalid_webhook_scope"></span>`invalid_webhook_scope` | The scope does not exist or could not be resolved. Use a value from `GET /v1/webhooks/options`. |
| `400` | <span id="sync_replay_scope_mismatch"></span>`sync_replay_scope_mismatch` | The subscription does not cover that number or that event type. |
| `400` | <span id="webhook_events_required"></span>`webhook_events_required` | `events` cannot be empty. |
| `404` | <span id="webhook_not_found"></span>`webhook_not_found` | No subscription with that ID is visible to this key. |
| `400` | <span id="webhook_providers_required"></span>`webhook_providers_required` | `providers` cannot be empty. |

### Onboarding {#onboarding}

| HTTP | Code | Description |
| --- | --- | --- |
| `503` | <span id="channel_oauth_not_configured"></span>`channel_oauth_not_configured` | That provider's authorization is not available. |
| `400` | <span id="custom_onboarding_message_not_supported"></span>`custom_onboarding_message_not_supported` | `body` is not accepted: Easyhook always sends its own text with the link. |
| `400` | <span id="invalid_expires_in_seconds"></span>`invalid_expires_in_seconds` | `expires_in_seconds` must be between 300 and 3600. |
| `400` | <span id="invalid_language"></span>`invalid_language` | `language` must be `es`, `en` or `pt-BR`. |
| `400` | <span id="invalid_onboarding_completion"></span>`invalid_onboarding_completion` | The Meta data to complete signup is invalid. |
| `400` | <span id="invalid_onboarding_provider"></span>`invalid_onboarding_provider` | `provider` cannot be connected through a session. |
| `400` | <span id="invalid_return_url"></span>`invalid_return_url` | `return_url` must be HTTPS. |
| `400` | <span id="invalid_signup_mode"></span>`invalid_signup_mode` | `signup_mode` must be `cloud_api` or `coexistence`. |
| `409` | <span id="onboarding_session_already_consumed"></span>`onboarding_session_already_consumed` | Another request completed the session at the same time. |
| `409` | <span id="onboarding_session_consumed"></span>`onboarding_session_consumed` | The session was already completed. Each session works once. |
| `410` | <span id="onboarding_session_expired"></span>`onboarding_session_expired` | The session expired. Create a new one. |
| `410` | <span id="onboarding_session_failed"></span>`onboarding_session_failed` | The connection failed; `detail` says why. Create a new session. |
| `404` | <span id="onboarding_session_not_found"></span>`onboarding_session_not_found` | The token matches no session. |
| `409` | <span id="onboarding_session_not_pending"></span>`onboarding_session_not_pending` | The session is no longer pending; `status` tells its state. |
| `400` | <span id="provider_requires_oauth_or_embedded_signup"></span>`provider_requires_oauth_or_embedded_signup` | That channel does not connect with `connect`: use `oauth/start` or `complete`. |

### Live Chat {#livechat}

| HTTP | Code | Description |
| --- | --- | --- |
| `400` | <span id="invalid_live_chat_action"></span>`invalid_live_chat_action` | `action`, `client_action_id`, `message_id` or `emoji` are invalid for that action. |
| `400` | <span id="invalid_live_chat_app_action"></span>`invalid_live_chat_app_action` | The app conversation action is invalid. |
| `400` | <span id="invalid_live_chat_app_message"></span>`invalid_live_chat_app_message` | The app conversation message is invalid. |
| `400` | <span id="invalid_live_chat_bootstrap"></span>`invalid_live_chat_bootstrap` | `Origin` or `public_key` is missing, or the public key is invalid. |
| `400` | <span id="invalid_live_chat_conversation"></span>`invalid_live_chat_conversation` | The conversation ID is not in `ehconv_…` format. |
| `400` | <span id="invalid_live_chat_conversation_request"></span>`invalid_live_chat_conversation_request` | `kind`, `from` or `members` are invalid (a `direct` chat has exactly one other member). |
| `400` | <span id="invalid_live_chat_identity"></span>`invalid_live_chat_identity` | `widget_id` or `external_user_id` is missing or malformed. |
| `401` | <span id="invalid_live_chat_identity_token"></span>`invalid_live_chat_identity_token` | The `identity_token` is invalid or expired (it lasts 5 minutes). |
| `401` | <span id="invalid_live_chat_key"></span>`invalid_live_chat_key` | The public key does not match an active widget. |
| `400` | <span id="invalid_live_chat_message"></span>`invalid_live_chat_message` | `client_message_id` is missing, the text is empty or the file is invalid. |
| `401` | <span id="invalid_live_chat_refresh"></span>`invalid_live_chat_refresh` | The `refresh_token` is invalid, used or expired. Create a new session. |
| `401` | <span id="invalid_live_chat_session"></span>`invalid_live_chat_session` | The session token is missing, expired or replaced. [Refresh the session](/reference/live-chat#refresh-session). |
| `403` | <span id="live_chat_app_forbidden"></span>`live_chat_app_forbidden` | The session user is not a member of that conversation. |
| `404` | <span id="live_chat_app_message_not_found"></span>`live_chat_app_message_not_found` | The message does not exist in that conversation. |
| `404` | <span id="live_chat_message_not_found"></span>`live_chat_message_not_found` | The message does not exist in the visitor's conversation. |
| `403` | <span id="live_chat_origin_not_allowed"></span>`live_chat_origin_not_allowed` | The `Origin` is not in the widget list or does not match the session. |
| `429` | <span id="live_chat_rate_limit_exceeded"></span>`live_chat_rate_limit_exceeded` | Too many requests. Wait `Retry-After` seconds. |
| `404` | <span id="live_chat_widget_not_found"></span>`live_chat_widget_not_found` | No active widget with that `widget_id` exists in your organization. |
| `400` | <span id="turnstile_failed"></span>`turnstile_failed` | Cloudflare Turnstile rejected the token. Get a new one in the browser. |

### Telephony {#telephony}

| HTTP | Code | Description |
| --- | --- | --- |
| `409` | <span id="action_managed_by_provider_webrtc_sdk"></span>`action_managed_by_provider_webrtc_sdk` | For phone calls, accepting happens in the WebRTC SDK, not via API. |
| `409` | <span id="call_already_claimed"></span>`call_already_claimed` | Another endpoint already claimed the call. |
| `409` | <span id="call_endpoint_has_no_webrtc_credential"></span>`call_endpoint_has_no_webrtc_credential` | That endpoint does not use WebRTC (for example, `sip`). |
| `404` | <span id="call_endpoint_not_found"></span>`call_endpoint_not_found` | No answering endpoint with that ID exists in your organization. |
| `409` | <span id="call_not_claimed_by_endpoint"></span>`call_not_claimed_by_endpoint` | First [claim the call](/reference/telephony#claim-call) with that `endpoint_id`. |
| `404` | <span id="call_not_found"></span>`call_not_found` | No call with that ID exists in your organization. |
| `404` | <span id="call_or_endpoint_not_found"></span>`call_or_endpoint_not_found` | The call or the endpoint does not exist in your organization. |
| `404` | <span id="call_routing_number_not_found"></span>`call_routing_number_not_found` | That Telephony number does not belong to your organization. |
| `409` | <span id="call_signaling_not_available"></span>`call_signaling_not_available` | Only outbound WhatsApp calls have signaling. |
| `400` | <span id="idempotency_key_required"></span>`idempotency_key_required` | This route requires the `Idempotency-Key` header. |
| `401` | <span id="invalid_api_key_or_scope"></span>`invalid_api_key_or_scope` | The key is missing or has neither `telephony:*` nor `messages:*`; `required_any` lists what works. |
| `400` | <span id="invalid_call_endpoint"></span>`invalid_call_endpoint` | Send exactly one of `user_id` or `external_agent_id`. |
| `400` | <span id="invalid_call_permission_query"></span>`invalid_call_permission_query` | `to` is missing. |
| `400` | <span id="invalid_call_permission_request"></span>`invalid_call_permission_request` | `to` or `body` is missing, or `body` exceeds 1,024 characters. |
| `400` | <span id="invalid_call_routing_strategy"></span>`invalid_call_routing_strategy` | `strategy` must be `assigned_then_round_robin`, `round_robin` or `api_only`. |
| `400` | <span id="invalid_country_code"></span>`invalid_country_code` | `country_code` must be `US`, `CA` or `MX` (`allowed_values`). |
| `400` | <span id="invalid_external_phone_strategy"></span>`invalid_external_phone_strategy` | `external_phone_strategy` must be `round_robin` or `random`. |
| `400` | <span id="invalid_inbound_call_destinations"></span>`invalid_inbound_call_destinations` | `destinations` is missing, has more than 22 entries, or one is invalid. |
| `400` | <span id="invalid_number_order_fields"></span>`invalid_number_order_fields` | Order fields are missing or malformed. |
| `400` | <span id="invalid_number_type"></span>`invalid_number_type` | `number_type` is invalid. |
| `400` | <span id="invalid_or_missing_call_fields"></span>`invalid_or_missing_call_fields` | `from`, `to` or `max_duration_seconds` are missing or invalid. |
| `400` | <span id="invalid_or_missing_telecom_message_fields"></span>`invalid_or_missing_telecom_message_fields` | `from`, `to` or `body` are missing or not in E.164 (`+13125550100`). |
| `400` | <span id="invalid_provider_address"></span>`invalid_provider_address` | `provider_address` must be `sip:user@host`. |
| `400` | <span id="invalid_whatsapp_calling_settings"></span>`invalid_whatsapp_calling_settings` | A `status`, `call_icon_visibility` or `callback_permission_status` value is invalid. |
| `400` | <span id="max_duration_seconds_required"></span>`max_duration_seconds_required` | `max_duration_seconds` is missing (30 to 14,400). |
| `400` | <span id="missing_call_id"></span>`missing_call_id` | The call ID is missing from the path. |
| `400` | <span id="provider_address_required"></span>`provider_address_required` | A `sip` endpoint needs `provider_address`. |
| `400` | <span id="sdp_answer_required"></span>`sdp_answer_required` | `sdp` is missing. |
| `400` | <span id="sdp_offer_required"></span>`sdp_offer_required` | A WhatsApp call needs `session.sdp` with the WebRTC offer. |
| `409` | <span id="telecom_capability_not_available"></span>`telecom_capability_not_available` | The number lacks the capability in `required_capability` (for example, `mms`). |
| `400` | <span id="telecom_message_limits_exceeded"></span>`telecom_message_limits_exceeded` | The text exceeds 1,600 characters or there are more than 10 files. |
| `409` | <span id="telecom_messaging_profile_required"></span>`telecom_messaging_profile_required` | An SMS number needs an active messaging profile for that country. |
| `409` | <span id="telecom_number_no_longer_available"></span>`telecom_number_no_longer_available` | Someone else bought the number. Search again. |
| `404` | <span id="telecom_number_not_found"></span>`telecom_number_not_found` | That Telephony number does not belong to your organization. |
| `409` | <span id="telecom_number_pricing_unavailable"></span>`telecom_number_pricing_unavailable` | There is no price for that number right now. Search again. |
| `409` | <span id="telecom_order_already_finalized"></span>`telecom_order_already_finalized` | That order already finished with the same `Idempotency-Key`. |
| `409` | <span id="telecom_price_changed"></span>`telecom_price_changed` | The price changed since the search. The response has current prices; nothing was charged. |
| `503` | <span id="telecom_provider_not_configured"></span>`telecom_provider_not_configured` | Telephony is not available right now. |
| `409` | <span id="telecom_regulatory_requirements_required"></span>`telecom_regulatory_requirements_required` | The country requires regulatory documents before buying. Complete them in the portal. |
| `409` | <span id="telecom_request_already_finalized"></span>`telecom_request_already_finalized` | That operation already closed with the same `Idempotency-Key`. |
| `400` | <span id="unsupported_call_handler"></span>`unsupported_call_handler` | `handler` must be `human` or `ai`, and `ai` only works with `channel: "phone"`. |
| `409` | <span id="voice_ai_consent_required"></span>`voice_ai_consent_required` | There is no voice opt-in for that number and destination. Record it with `POST /v1/consent` and `channel: "voice"`. |
| `409` | <span id="voice_ai_contact_opted_out"></span>`voice_ai_contact_opted_out` | The contact opted out of AI calls. |
| `409` | <span id="voice_ai_endpoint_unavailable"></span>`voice_ai_endpoint_unavailable` | The voice agent is not available right now. |
| `409` | <span id="voice_ai_not_configured_for_number"></span>`voice_ai_not_configured_for_number` | The number has no voice agent set up. |
| `409` | <span id="voice_ai_outbound_agent_not_configured"></span>`voice_ai_outbound_agent_not_configured` | The number has no outbound voice agent. Set one up in the portal. |
| `429` | <span id="voice_ai_outreach_daily_limit"></span>`voice_ai_outreach_daily_limit` | There were already three AI calls to that contact in 24 hours. |
| `429` | <span id="voice_ai_outreach_too_soon"></span>`voice_ai_outreach_too_soon` | There was already an AI call to that contact in the last hour. |
| `409` | <span id="voice_ai_phone_channel_required"></span>`voice_ai_phone_channel_required` | AI calls only go out by phone, not WhatsApp. |
| `400` | <span id="webrtc_endpoint_required"></span>`webrtc_endpoint_required` | A human phone call needs `endpoint_id` of a WebRTC endpoint. |
| `422` | <span id="whatsapp_call_create_failed"></span>`whatsapp_call_create_failed` | Meta rejected the call; `meta` has the details (for example, no contact permission). |
| `422` | <span id="whatsapp_call_permission_lookup_failed"></span>`whatsapp_call_permission_lookup_failed` | Meta did not return the permission; `meta` has the details. |
| `422` | <span id="whatsapp_call_permission_request_failed"></span>`whatsapp_call_permission_request_failed` | Meta rejected the request (for example, a sending limit); `meta` has the details. Not charged. |
| `400` | <span id="whatsapp_call_routing_external_phone_unsupported"></span>`whatsapp_call_routing_external_phone_unsupported` | WhatsApp calls cannot be forwarded to an external phone. |
| `409` | <span id="whatsapp_call_sdp_answer_mismatch"></span>`whatsapp_call_sdp_answer_mismatch` | `accept` must reuse the SDP sent in `pre-accept`. |
| `502` | <span id="whatsapp_calling_settings_failed"></span>`whatsapp_calling_settings_failed` | Meta rejected the change; `meta` has the details. |
| `404` | <span id="whatsapp_phone_not_found"></span>`whatsapp_phone_not_found` | That WhatsApp number does not belong to your organization. |

### Temporary failures {#temporary}

| HTTP | Code | Description |
| --- | --- | --- |
| `503` | <span id="call_lifecycle_scheduler_not_configured"></span>`call_lifecycle_scheduler_not_configured` | That service is not available right now and nothing ran. Retry later. |
| `502` | <span id="call_routing_update_failed"></span>`call_routing_update_failed` | Easyhook or the provider could not finish the operation. Retry with backoff; if it repeats, share the `request_id` with support. |
| `502` | <span id="channel_oauth_start_failed"></span>`channel_oauth_start_failed` | Easyhook or the provider could not finish the operation. Retry with backoff; if it repeats, share the `request_id` with support. |
| `502` | <span id="channel_onboarding_failed"></span>`channel_onboarding_failed` | Easyhook or the provider could not finish the operation. Retry with backoff; if it repeats, share the `request_id` with support. |
| `502` | <span id="channel_onboarding_missing_channel"></span>`channel_onboarding_missing_channel` | Easyhook or the provider could not finish the operation. Retry with backoff; if it repeats, share the `request_id` with support. |
| `503` | <span id="channel_onboarding_not_configured"></span>`channel_onboarding_not_configured` | That service is not available right now and nothing ran. Retry later. |
| `502` | <span id="consent_config_get_failed"></span>`consent_config_get_failed` | Easyhook or the provider could not finish the operation. Retry with backoff; if it repeats, share the `request_id` with support. |
| `502` | <span id="consent_config_update_failed"></span>`consent_config_update_failed` | Easyhook or the provider could not finish the operation. Retry with backoff; if it repeats, share the `request_id` with support. |
| `502` | <span id="consent_record_failed"></span>`consent_record_failed` | Easyhook or the provider could not finish the operation. Retry with backoff; if it repeats, share the `request_id` with support. |
| `502` | <span id="consent_status_get_failed"></span>`consent_status_get_failed` | Easyhook or the provider could not finish the operation. Retry with backoff; if it repeats, share the `request_id` with support. |
| `503` | <span id="consent_status_not_configured"></span>`consent_status_not_configured` | That service is not available right now and nothing ran. Retry later. |
| `502` | <span id="contact_upsert_failed"></span>`contact_upsert_failed` | Easyhook or the provider could not finish the operation. Retry with backoff; if it repeats, share the `request_id` with support. |
| `502` | <span id="conversation_list_failed"></span>`conversation_list_failed` | Easyhook or the provider could not finish the operation. Retry with backoff; if it repeats, share the `request_id` with support. |
| `502` | <span id="conversation_messages_list_failed"></span>`conversation_messages_list_failed` | Easyhook or the provider could not finish the operation. Retry with backoff; if it repeats, share the `request_id` with support. |
| `502` | <span id="conversation_wait_failed"></span>`conversation_wait_failed` | Easyhook or the provider could not finish the operation. Retry with backoff; if it repeats, share the `request_id` with support. |
| `503` | <span id="customer_hook_store_not_configured"></span>`customer_hook_store_not_configured` | That service is not available right now and nothing ran. Retry later. |
| `502` | <span id="flow_list_failed"></span>`flow_list_failed` | Easyhook or the provider could not finish the operation. Retry with backoff; if it repeats, share the `request_id` with support. |
| `502` | <span id="flow_submission_list_failed"></span>`flow_submission_list_failed` | Easyhook or the provider could not finish the operation. Retry with backoff; if it repeats, share the `request_id` with support. |
| `503` | <span id="gmail_oauth_not_configured"></span>`gmail_oauth_not_configured` | That service is not available right now and nothing ran. Retry later. |
| `502` | <span id="gmail_send_failed"></span>`gmail_send_failed` | Easyhook or the provider could not finish the operation. Retry with backoff; if it repeats, share the `request_id` with support. |
| `502` | <span id="history_replay_create_failed"></span>`history_replay_create_failed` | Easyhook or the provider could not finish the operation. Retry with backoff; if it repeats, share the `request_id` with support. |
| `503` | <span id="history_replay_not_configured"></span>`history_replay_not_configured` | That service is not available right now and nothing ran. Retry later. |
| `503` | <span id="live_chat_app_unavailable"></span>`live_chat_app_unavailable` | That service is not available right now and nothing ran. Retry later. |
| `503` | <span id="live_chat_identity_signing_not_configured"></span>`live_chat_identity_signing_not_configured` | That service is not available right now and nothing ran. Retry later. |
| `503` | <span id="live_chat_media_unavailable"></span>`live_chat_media_unavailable` | That service is not available right now and nothing ran. Retry later. |
| `503` | <span id="live_chat_security_not_configured"></span>`live_chat_security_not_configured` | That service is not available right now and nothing ran. Retry later. |
| `503` | <span id="live_chat_unavailable"></span>`live_chat_unavailable` | That service is not available right now and nothing ran. Retry later. |
| `502` | <span id="media_asset_delete_failed"></span>`media_asset_delete_failed` | Easyhook or the provider could not finish the operation. Retry with backoff; if it repeats, share the `request_id` with support. |
| `502` | <span id="media_asset_download_failed"></span>`media_asset_download_failed` | Easyhook or the provider could not finish the operation. Retry with backoff; if it repeats, share the `request_id` with support. |
| `502` | <span id="media_asset_list_failed"></span>`media_asset_list_failed` | Easyhook or the provider could not finish the operation. Retry with backoff; if it repeats, share the `request_id` with support. |
| `503` | <span id="media_asset_signing_not_available"></span>`media_asset_signing_not_available` | That service is not available right now and nothing ran. Retry later. |
| `502` | <span id="media_asset_upload_failed"></span>`media_asset_upload_failed` | Easyhook or the provider could not finish the operation. Retry with backoff; if it repeats, share the `request_id` with support. |
| `503` | <span id="media_library_not_configured"></span>`media_library_not_configured` | That service is not available right now and nothing ran. Retry later. |
| `503` | <span id="meta_app_not_configured"></span>`meta_app_not_configured` | That service is not available right now and nothing ran. Retry later. |
| `502` | <span id="onboarding_session_send_failed"></span>`onboarding_session_send_failed` | Easyhook or the provider could not finish the operation. Retry with backoff; if it repeats, share the `request_id` with support. |
| `503` | <span id="outlook_oauth_not_configured"></span>`outlook_oauth_not_configured` | That service is not available right now and nothing ran. Retry later. |
| `502` | <span id="outlook_send_failed"></span>`outlook_send_failed` | Easyhook or the provider could not finish the operation. Retry with backoff; if it repeats, share the `request_id` with support. |
| `503` | <span id="phone_credential_store_not_configured"></span>`phone_credential_store_not_configured` | That service is not available right now and nothing ran. Retry later. |
| `502` | <span id="scheduled_message_cancel_failed"></span>`scheduled_message_cancel_failed` | Easyhook or the provider could not finish the operation. Retry with backoff; if it repeats, share the `request_id` with support. |
| `502` | <span id="scheduled_message_get_failed"></span>`scheduled_message_get_failed` | Easyhook or the provider could not finish the operation. Retry with backoff; if it repeats, share the `request_id` with support. |
| `503` | <span id="secret_read_not_configured"></span>`secret_read_not_configured` | That service is not available right now and nothing ran. Retry later. |
| `502` | <span id="sender_health_failed"></span>`sender_health_failed` | Easyhook or the provider could not finish the operation. Retry with backoff; if it repeats, share the `request_id` with support. |
| `502` | <span id="sender_list_failed"></span>`sender_list_failed` | Easyhook or the provider could not finish the operation. Retry with backoff; if it repeats, share the `request_id` with support. |
| `502` | <span id="telecom_number_list_failed"></span>`telecom_number_list_failed` | Easyhook or the provider could not finish the operation. Retry with backoff; if it repeats, share the `request_id` with support. |
| `503` | <span id="telecom_pricing_temporarily_unavailable"></span>`telecom_pricing_temporarily_unavailable` | That service is not available right now and nothing ran. Retry later. |
| `503` | <span id="telnyx_webrtc_authorization_not_configured"></span>`telnyx_webrtc_authorization_not_configured` | That service is not available right now and nothing ran. Retry later. |
| `503` | <span id="template_delete_not_configured"></span>`template_delete_not_configured` | That service is not available right now and nothing ran. Retry later. |
| `503` | <span id="template_idempotency_not_configured"></span>`template_idempotency_not_configured` | That service is not available right now and nothing ran. Retry later. |
| `503` | <span id="template_idempotency_unavailable"></span>`template_idempotency_unavailable` | That service is not available right now and nothing ran. Retry later. |
| `502` | <span id="template_list_failed"></span>`template_list_failed` | Easyhook or the provider could not finish the operation. Retry with backoff; if it repeats, share the `request_id` with support. |
| `502` | <span id="voice_consent_record_failed"></span>`voice_consent_record_failed` | Easyhook or the provider could not finish the operation. Retry with backoff; if it repeats, share the `request_id` with support. |
| `503` | <span id="voice_provider_not_configured"></span>`voice_provider_not_configured` | That service is not available right now and nothing ran. Retry later. |
| `502` | <span id="wallet_settlement_failed"></span>`wallet_settlement_failed` | Easyhook or the provider could not finish the operation. Retry with backoff; if it repeats, share the `request_id` with support. |
| `502` | <span id="webhook_create_failed"></span>`webhook_create_failed` | Easyhook or the provider could not finish the operation. Retry with backoff; if it repeats, share the `request_id` with support. |
| `502` | <span id="webhook_delete_failed"></span>`webhook_delete_failed` | Easyhook or the provider could not finish the operation. Retry with backoff; if it repeats, share the `request_id` with support. |
| `502` | <span id="webhook_get_failed"></span>`webhook_get_failed` | Easyhook or the provider could not finish the operation. Retry with backoff; if it repeats, share the `request_id` with support. |
| `502` | <span id="webhook_list_failed"></span>`webhook_list_failed` | Easyhook or the provider could not finish the operation. Retry with backoff; if it repeats, share the `request_id` with support. |
| `502` | <span id="webhook_options_failed"></span>`webhook_options_failed` | Easyhook or the provider could not finish the operation. Retry with backoff; if it repeats, share the `request_id` with support. |
| `502` | <span id="webhook_pause_failed"></span>`webhook_pause_failed` | Easyhook or the provider could not finish the operation. Retry with backoff; if it repeats, share the `request_id` with support. |
| `502` | <span id="webhook_replay_failed"></span>`webhook_replay_failed` | Easyhook or the provider could not finish the operation. Retry with backoff; if it repeats, share the `request_id` with support. |
| `503` | <span id="webhook_replay_not_configured"></span>`webhook_replay_not_configured` | That service is not available right now and nothing ran. Retry later. |
| `502` | <span id="webhook_resume_failed"></span>`webhook_resume_failed` | Easyhook or the provider could not finish the operation. Retry with backoff; if it repeats, share the `request_id` with support. |
| `502` | <span id="webhook_update_failed"></span>`webhook_update_failed` | Easyhook or the provider could not finish the operation. Retry with backoff; if it repeats, share the `request_id` with support. |
| `502` | <span id="whatsapp_call_control_failed"></span>`whatsapp_call_control_failed` | Easyhook or the provider could not finish the operation. Retry with backoff; if it repeats, share the `request_id` with support. |
| `503` | <span id="whatsapp_calling_not_configured"></span>`whatsapp_calling_not_configured` | That service is not available right now and nothing ran. Retry later. |
| `503` | <span id="whatsapp_disconnect_not_configured"></span>`whatsapp_disconnect_not_configured` | That service is not available right now and nothing ran. Retry later. |
| `503` | <span id="whatsapp_store_not_configured"></span>`whatsapp_store_not_configured` | That service is not available right now and nothing ran. Retry later. |

# Errores {#errors}

Cuando algo falla, la API responde un código HTTP `4xx` o `5xx` y un JSON con `error`. El código de `error` no cambia entre versiones: úsalo en tu código, no el texto de `message`. Esta página lista todos los códigos que devuelven las rutas públicas.

## Formato {#format}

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

Los campos que pueden venir, además de `error`:

| Campo | Descripción |
| --- | --- |
| `message` | Explicación para personas. Puede cambiar. |
| `retryable` | `true` si reintentar puede funcionar. Si es `false`, corrige antes. |
| `delivery_state` | `not_sent`: no salió nada. `unknown`: pudo salir; revisa antes de reenviar. |
| `fallback_allowed` | En programados: `true` si es seguro mandar una plantilla en su lugar. |
| `hint` | Qué hacer para corregirlo. |
| `required_scopes` | Permisos que le faltan a la llave. |
| `meta_code` | Código numérico de Meta cuando Meta rechazó la operación. |
| `request_id` | ID de la petición en errores `5xx`. Compártelo con soporte. |

## Cuándo reintentar {#retry}

Reintenta `429` y `5xx` con espera creciente y el mismo `Idempotency-Key`; si viene `retry_after_seconds` o `Retry-After`, espera eso. No reintentes `400`, `401`, `403`, `404`, `409` ni `422` sin cambiar algo: van a fallar igual.

## Errores comunes {#common}

Cualquier ruta con llave puede responder estos.

| HTTP | Código | Descripción |
| --- | --- | --- |
| `401` | <span id="invalid_api_key"></span>`invalid_api_key` | Falta la llave, está revocada o no tiene el permiso de la ruta. Revisa el encabezado `Authorization: Bearer ...`. |
| `403` | <span id="missing_required_scope"></span>`missing_required_scope` | La llave es válida pero no tiene el permiso que indica `required_scopes`. Edita la llave en el portal. |
| `403` | <span id="insufficient_api_scope"></span>`insufficient_api_scope` | La llave no tiene el permiso de esta ruta. |
| `403` | <span id="sender_not_allowed"></span>`sender_not_allowed` | La llave no permite ese número o canal. No se envió nada ni se cobró. Revisa `GET /v1/senders` o pide que editen la llave. |
| `400` | <span id="invalid_json"></span>`invalid_json` | El cuerpo no es JSON válido. Manda `Content-Type: application/json`. |
| `400` | <span id="missing_required_fields"></span>`missing_required_fields` | Falta un campo obligatorio. Algunas rutas lo indican en `required`. |
| `400` | <span id="tenant_id_not_allowed"></span>`tenant_id_not_allowed` | Mandaste `tenant_id`. La organización sale de la llave; quita ese campo. |
| `402` | <span id="insufficient_balance"></span>`insufficient_balance` | El saldo no alcanza para la operación. Recarga en el portal y reintenta. |
| `502` | <span id="wallet_charge_failed"></span>`wallet_charge_failed` | No se pudo cobrar la operación y no se ejecutó. Reintenta con el mismo `Idempotency-Key`. |
| `500` | <span id="internal_error"></span>`internal_error` | Error de Easyhook. `delivery_state: "unknown"`: revisa antes de reenviar. Comparte el `request_id` con soporte. |

## Códigos de Meta {#meta}

Si Meta rechaza un envío, la API responde `meta_send_failed` (o `meta_flow_send_failed`, `meta_reaction_failed`) con el código de Meta en `meta_code`. `422` es un rechazo definitivo, `429` un límite de velocidad que sí se reintenta y `502` un fallo temporal de Meta. Los mismos códigos llegan en el evento `status.failed` cuando el mensaje falla después de enviarse. Estos son los más comunes; la lista completa está en la [documentación de Meta](https://developers.facebook.com/docs/whatsapp/cloud-api/support/error-codes).

| `meta_code` | Descripción | Reintentar |
| --- | --- | --- |
| <span id="meta-130429"></span>`130429` | Pasaste el límite de envíos por segundo del número. Reintenta con espera. | sí, con espera |
| <span id="meta-131048"></span>`131048` | Meta limitó el número por reportes de spam. Baja el volumen y revisa la calidad. | sí, con espera |
| <span id="meta-131056"></span>`131056` | Demasiados mensajes seguidos al mismo contacto. Espera antes de seguir. | sí, con espera |
| <span id="meta-131026"></span>`131026` | No se pudo entregar: el número no tiene WhatsApp, no aceptó los términos o usa una versión vieja. | no |
| <span id="meta-131047"></span>`131047` | Pasaron más de 24 horas desde el último mensaje del cliente. Usa una plantilla. | no |
| <span id="meta-131049"></span>`131049` | Meta no entregó el marketing para cuidar la experiencia del usuario. No reintentes de inmediato. | no |
| <span id="meta-131050"></span>`131050` | El usuario dejó de recibir marketing de tu negocio. | no |
| <span id="meta-131051"></span>`131051` | Tipo de mensaje no admitido. | no |
| <span id="meta-131052"></span>`131052` | Meta no pudo descargar el archivo que mandó el cliente. | no |
| <span id="meta-131053"></span>`131053` | Meta no pudo descargar tu archivo. Revisa que el enlace sea público y el formato válido. | no |
| <span id="meta-131037"></span>`131037` | El número no tiene nombre visible aprobado. | no |
| <span id="meta-131042"></span>`131042` | Problema de pago en la cuenta de Meta. Agrega un método de pago en WhatsApp Manager. | no |
| <span id="meta-131031"></span>`131031` | Meta bloqueó la cuenta por incumplir políticas. | no |
| <span id="meta-131008"></span>`131008` | Falta un parámetro obligatorio. | no |
| <span id="meta-131009"></span>`131009` | Un parámetro tiene un valor inválido. | no |
| <span id="meta-132000"></span>`132000` | El número de variables no coincide con la plantilla. | no |
| <span id="meta-132001"></span>`132001` | La plantilla no existe en ese idioma. | no |
| <span id="meta-132005"></span>`132005` | Una variable hace que el texto pase del límite. | no |
| <span id="meta-132007"></span>`132007` | El contenido viola las políticas de formato de Meta. | no |
| <span id="meta-132012"></span>`132012` | Una variable no tiene el formato esperado (por ejemplo, texto donde va imagen). | no |
| <span id="meta-132015"></span>`132015` | Meta pausó la plantilla por baja calidad. | no |
| <span id="meta-132016"></span>`132016` | Meta desactivó la plantilla. | no |
| <span id="meta-133010"></span>`133010` | El número no está registrado en Cloud API. Termina el registro en el portal. | no |
| <span id="meta-368"></span>`368` | Meta bloqueó temporalmente la cuenta por incumplir políticas. | no |
| <span id="meta-190"></span>`190` | El acceso a Meta venció o se revocó. Reconecta el número. | no |
| <span id="meta-10"></span>`10` | Falta un permiso en la conexión con Meta. Reconecta el número. | no |

## Todos los códigos {#catalog}

### Remitente y destinatario {#sender}

| HTTP | Código | Descripción |
| --- | --- | --- |
| `409` | <span id="ambiguous_sender"></span>`ambiguous_sender` | El mismo `from` existe en varios canales. Repite con `channel` usando uno de `available_channels`. |
| `502` | <span id="channel_disconnect_failed"></span>`channel_disconnect_failed` | No se pudo desconectar el canal. Reintenta. |
| `404` | <span id="channel_not_found"></span>`channel_not_found` | El canal de `from` no existe en tu organización o está desconectado. |
| `404` | <span id="channel_or_phone_not_found"></span>`channel_or_phone_not_found` | `from` no coincide con ningún número ni canal de tu organización. |
| `503` | <span id="channel_token_not_available"></span>`channel_token_not_available` | Falta la credencial del canal. Reconéctalo en el portal. |
| `503` | <span id="instagram_page_not_available"></span>`instagram_page_not_available` | La cuenta de Instagram no tiene una página de Facebook utilizable. Reconéctala. |
| `400` | <span id="invalid_from"></span>`invalid_from` | `from` no tiene un formato de remitente válido. |
| `400` | <span id="invalid_whatsapp_recipient"></span>`invalid_whatsapp_recipient` | `to` no es un teléfono internacional ni un BSUID de WhatsApp. Incluye el código de país. |
| `422` | <span id="operation_not_supported"></span>`operation_not_supported` | Ese canal no tiene esta operación (por ejemplo, reacciones en Messenger). No se cobra. |
| `404` | <span id="phone_not_found"></span>`phone_not_found` | Ese número no está conectado a tu organización. Lista los tuyos con `GET /v1/senders`. |
| `409` | <span id="sender_identifier_mismatch"></span>`sender_identifier_mismatch` | `phone_id` es de WhatsApp pero `channel` pide otro canal. |
| `404` | <span id="sender_not_found"></span>`sender_not_found` | No hay un remitente con ese `account_id` en tu organización. |
| `409` | <span id="sender_phone_mismatch"></span>`sender_phone_mismatch` | `from` y `phone_id` son números distintos. Manda solo uno. |
| `409` | <span id="sender_waba_mismatch"></span>`sender_waba_mismatch` | El remitente no pertenece al `waba_id` indicado. |
| `400` | <span id="unsupported_channel"></span>`unsupported_channel` | El valor de `channel` no existe o la ruta no lo admite. |
| `404` | <span id="waba_not_found"></span>`waba_not_found` | Esa cuenta de WhatsApp Business no es de tu organización. |
| `503` | <span id="whatsapp_phone_token_not_available"></span>`whatsapp_phone_token_not_available` | Falta la credencial del número de WhatsApp. Reconéctalo en el portal. |

### Ventana de 24 horas {#window}

| HTTP | Código | Descripción |
| --- | --- | --- |
| `503` | <span id="conversation_policy_temporarily_unavailable"></span>`conversation_policy_temporarily_unavailable` | Easyhook no pudo revisar la ventana de 24 horas. No se envió nada. Reintenta con el mismo `Idempotency-Key`. |
| `409` | <span id="customer_service_window_closed"></span>`customer_service_window_closed` | Pasaron más de 24 horas desde el último mensaje del cliente, o no hay mensaje suyo. Manda una plantilla aprobada. |
| `404` | <span id="latest_inbound_message_not_found"></span>`latest_inbound_message_not_found` | No hay un mensaje reciente de ese contacto. Manda `message_id` o espera a que escriba. |
| `409` | <span id="scheduled_customer_service_window_closed"></span>`scheduled_customer_service_window_closed` | A la hora de `at` la ventana de 24 horas estará cerrada. Programa una plantilla. |

### Validación de campos {#validation}

| HTTP | Código | Descripción |
| --- | --- | --- |
| `400` | <span id="after_id_contact_mismatch"></span>`after_id_contact_mismatch` | El mensaje de `after_id` es de otro contacto. |
| `400` | <span id="after_id_not_found"></span>`after_id_not_found` | El mensaje de `after_id` no existe para ese remitente. |
| `400` | <span id="ambiguous_cursor"></span>`ambiguous_cursor` | Mandaste `after_id` y `after`. Usa solo uno. |
| `400` | <span id="contact_name_too_long"></span>`contact_name_too_long` | El nombre pasa de 200 caracteres. |
| `400` | <span id="invalid_after"></span>`invalid_after` | `after` no es una fecha ISO 8601. |
| `400` | <span id="invalid_after_id"></span>`invalid_after_id` | `after_id` no es un ID de mensaje válido. |
| `400` | <span id="invalid_before"></span>`invalid_before` | `before` no es una fecha ISO 8601. Copia `pagination.next_cursor` sin cambiarlo. |
| `400` | <span id="invalid_limit"></span>`invalid_limit` | `limit` está fuera del rango permitido (`range`). |
| `400` | <span id="invalid_target"></span>`invalid_target` | `target` debe ser `easyhook` o `provider`. |
| `400` | <span id="invalid_timeout_seconds"></span>`invalid_timeout_seconds` | `timeout_seconds` debe estar entre 1 y 300. |
| `422` | <span id="provider_contact_write_unsupported"></span>`provider_contact_write_unsupported` | Meta no permite escribir en la agenda de la app de WhatsApp Business. Usa `target: "easyhook"`. |
| `429` | <span id="too_many_active_waits"></span>`too_many_active_waits` | Esta llave ya tiene dos esperas abiertas. Espera `Retry-After` segundos. |

### Contenido y archivos {#media}

| HTTP | Código | Descripción |
| --- | --- | --- |
| `400` | <span id="ambiguous_media_reference"></span>`ambiguous_media_reference` | Mandaste más de una fuente de archivo. Usa solo una de `media_name`, `link` o `id`. |
| `422` | <span id="interactive_buttons_not_compatible"></span>`interactive_buttons_not_compatible` | WhatsApp no mezcla botones `reply` y `url` en el mismo mensaje. |
| `400` | <span id="invalid_file_base64"></span>`invalid_file_base64` | `file_base64` no es base64 válido. |
| `400` | <span id="invalid_media_url"></span>`invalid_media_url` | `link` debe ser una URL HTTPS pública y sin credenciales. |
| `400` | <span id="invalid_reaction_emoji"></span>`invalid_reaction_emoji` | `emoji` debe ser un solo emoji o vacío. |
| `404` | <span id="media_asset_not_found"></span>`media_asset_not_found` | No existe un archivo con ese nombre o ID en tu biblioteca. |
| `409` | <span id="media_name_already_exists"></span>`media_name_already_exists` | Ya hay un archivo con ese `name`. Usa otro nombre o borra el anterior. |
| `409` | <span id="media_type_mismatch"></span>`media_type_mismatch` | El archivo de la biblioteca no coincide con `type` (por ejemplo, un PDF como `image`). |
| `400` | <span id="sms_media_link_required"></span>`sms_media_link_required` | Un MMS solo acepta archivos por `link`. |
| `400` | <span id="unsupported_media_type"></span>`unsupported_media_type` | `type` debe ser `image`, `video`, `audio`, `document` o `sticker`. |
| `400` | <span id="unsupported_message_type"></span>`unsupported_message_type` | La ruta no acepta ese `type`. |
| `400` | <span id="unsupported_or_too_large_media"></span>`unsupported_or_too_large_media` | El tipo de archivo no se admite o pesa más de lo permitido. |

### Plantillas y Flows {#template}

| HTTP | Código | Descripción |
| --- | --- | --- |
| `409` | <span id="flow_delete_only_draft"></span>`flow_delete_only_draft` | Meta solo deja borrar Flows en borrador. |
| `404` | <span id="flow_not_found"></span>`flow_not_found` | No hay un Flow con ese ID en la cuenta de `from`. |
| `409` | <span id="flow_not_published"></span>`flow_not_published` | El Flow existe pero no está publicado en Meta. |
| `400` | <span id="invalid_template_category"></span>`invalid_template_category` | `category` debe ser `UTILITY`, `MARKETING` o `AUTHENTICATION`. |
| `400` | <span id="invalid_template_media_reference"></span>`invalid_template_media_reference` | `media` debe tener exactamente uno de `name`, `link` o `id`, y `link` debe ser HTTPS público. |
| `404` | <span id="phone_or_flow_not_found"></span>`phone_or_flow_not_found` | No hay un Flow con esa referencia en la cuenta de `from`. |
| `404` | <span id="phone_or_template_not_found"></span>`phone_or_template_not_found` | No hay una plantilla con esa referencia en la cuenta de `from`. Sincroniza con `POST /v1/templates/sync`. |
| `409` | <span id="template_not_approved"></span>`template_not_approved` | La plantilla existe pero Meta no la ha aprobado. |

### Consentimiento {#consent}

| HTTP | Código | Descripción |
| --- | --- | --- |
| `400` | <span id="consent_evidence_required"></span>`consent_evidence_required` | Un `opt_in` necesita `evidence` con lo que la persona aceptó y cuándo. |
| `409` | <span id="consent_not_enabled"></span>`consent_not_enabled` | El consentimiento no está activo en esta cuenta. Actívalo con `POST /v1/consent/enable`. |
| `400` | <span id="invalid_voice_consent_evidence"></span>`invalid_voice_consent_evidence` | `source` pasa de 80 caracteres o `captured_at` está en el futuro. |
| `400` | <span id="invalid_voice_consent_fields"></span>`invalid_voice_consent_fields` | En consentimiento de voz faltan `to`, `status`, `source` o `captured_at`, o no son válidos. |
| `409` | <span id="opt_in_required"></span>`opt_in_required` | El número exige opt-in y este contacto no lo tiene. Regístralo con `POST /v1/consent`. |
| `409` | <span id="recipient_opted_out"></span>`recipient_opted_out` | El contacto pidió no recibir mensajes. No se envían plantillas. |
| `404` | <span id="voice_sender_not_found"></span>`voice_sender_not_found` | El número de `from` no es un número de Telefonía de tu organización. |

### Idempotencia {#idempotency}

| HTTP | Código | Descripción |
| --- | --- | --- |
| `409` | <span id="idempotency_key_expired"></span>`idempotency_key_expired` | El recibo de esa llave expiró (25 horas) y la llave queda usada. Revisa la entrega antes de crear otra operación. |
| `409` | <span id="idempotency_key_reused_with_different_request"></span>`idempotency_key_reused_with_different_request` | Usaste la llave con un cuerpo distinto. Usa una llave nueva para cada operación. |
| `409` | <span id="idempotency_request_in_progress"></span>`idempotency_request_in_progress` | Otra petición con la misma llave sigue en curso. Reintenta más tarde con la misma llave. |
| `409` | <span id="idempotency_result_unknown"></span>`idempotency_result_unknown` | No se sabe si el intento anterior llegó a Meta. Revisa la entrega antes de hacer otra cosa; no mandes otro mensaje automáticamente. |
| `400` | <span id="invalid_idempotency_key"></span>`invalid_idempotency_key` | `Idempotency-Key` debe tener de 1 a 255 caracteres. |

### Envíos programados {#schedule}

| HTTP | Código | Descripción |
| --- | --- | --- |
| `400` | <span id="invalid_scheduled_at"></span>`invalid_scheduled_at` | Usa una fecha y hora ISO 8601 en `at`. |
| `400` | <span id="invalid_scheduled_expires_at"></span>`invalid_scheduled_expires_at` | Indica en `expires_at` una fecha y hora ISO 8601 posterior a `at`, con zona horaria explícita. |
| `400` | <span id="scheduled_at_required_for_expiry"></span>`scheduled_at_required_for_expiry` | Si incluyes `expires_at`, indica también `at`. |
| `400` | <span id="scheduled_at_too_soon"></span>`scheduled_at_too_soon` | Elige una hora al menos 30 segundos posterior al momento en que la API recibe la solicitud. |
| `409` | <span id="scheduled_message_not_cancellable"></span>`scheduled_message_not_cancellable` | El envío ya empezó, se envió, falló o se canceló. |
| `404` | <span id="scheduled_message_not_found"></span>`scheduled_message_not_found` | No hay un envío programado con ese ID en tu organización. |
| `422` | <span id="scheduled_mms_not_supported"></span>`scheduled_mms_not_supported` | Los MMS no se pueden programar todavía. |
| `422` | <span id="scheduled_sms_not_supported"></span>`scheduled_sms_not_supported` | Los SMS no se pueden programar todavía. |

### Rechazos de Meta {#meta}

| HTTP | Código | Descripción |
| --- | --- | --- |
| `502` | <span id="meta_flow_create_failed"></span>`meta_flow_create_failed` | Meta rechazó la creación del Flow; `meta` trae el detalle. |
| `502` | <span id="meta_flow_delete_failed"></span>`meta_flow_delete_failed` | Meta rechazó el borrado; `meta` trae el detalle. |
| `502` | <span id="meta_flow_publish_failed"></span>`meta_flow_publish_failed` | Meta rechazó la publicación; `meta` trae el detalle (por ejemplo, errores del JSON). |
| `422` | <span id="meta_flow_send_failed"></span>`meta_flow_send_failed` | Meta rechazó el Flow. Igual que `meta_send_failed`: revisa `meta_code`. |
| `422` | <span id="meta_humanized_send_failed"></span>`meta_humanized_send_failed` | Meta rechazó el texto con pausa humana. Igual que `meta_send_failed`. |
| `422` | <span id="meta_reaction_failed"></span>`meta_reaction_failed` | Meta rechazó la reacción. Igual que `meta_send_failed`. |
| `422` | <span id="meta_send_failed"></span>`meta_send_failed` | Meta rechazó el envío. `meta_code` trae el código de Meta. `422` no se reintenta, `429` sí (respeta `retry_after_seconds`) y `502` es un fallo temporal. Ver [códigos de Meta](/errors#meta). |

### Otros canales {#channel}

| HTTP | Código | Descripción |
| --- | --- | --- |
| `502` | <span id="channel_media_send_failed"></span>`channel_media_send_failed` | El proveedor del canal rechazó el archivo o no respondió. |
| `502` | <span id="channel_media_upload_send_failed"></span>`channel_media_upload_send_failed` | El archivo se guardó pero el proveedor no lo aceptó. |
| `502` | <span id="channel_send_failed"></span>`channel_send_failed` | El proveedor del canal rechazó el texto o no respondió. |

### Correo {#email}

| HTTP | Código | Descripción |
| --- | --- | --- |
| `502` | <span id="email_action_failed"></span>`email_action_failed` | El proveedor de correo rechazó la acción. |
| `404` | <span id="email_channel_not_found"></span>`email_channel_not_found` | `from` no es un buzón conectado a tu organización. |
| `502` | <span id="email_send_failed"></span>`email_send_failed` | El proveedor de correo rechazó el envío o no respondió. Revisa `GET /v1/senders/{id}/health`. |
| `400` | <span id="invalid_email_action"></span>`invalid_email_action` | `action` debe ser `mark_read`, `mark_unread` o `archive`, con `message_id`. |
| `400` | <span id="invalid_email_attachments"></span>`invalid_email_attachments` | Algún adjunto no tiene `filename`, `content_type` o `content_base64`, su formato no se admite o pasan de 10 archivos o 20 MB. |

### Webhooks {#webhook}

| HTTP | Código | Descripción |
| --- | --- | --- |
| `400` | <span id="all_events_must_be_selected_alone"></span>`all_events_must_be_selected_alone` | `*` en `events` va solo, sin otros eventos. |
| `400` | <span id="all_providers_must_be_selected_alone"></span>`all_providers_must_be_selected_alone` | `*` en `providers` va solo, sin otros canales. |
| `404` | <span id="history_replay_not_found"></span>`history_replay_not_found` | No hay un reenvío con ese ID para esta suscripción. |
| `400` | <span id="invalid_auth_header_name"></span>`invalid_auth_header_name` | `auth_header_name` no es válido o está reservado (`Authorization`, `X-Easyhook-*`). |
| `400` | <span id="invalid_hook_url"></span>`invalid_hook_url` | `url` debe ser HTTPS y pública. |
| `400` | <span id="invalid_max_events"></span>`invalid_max_events` | `max_events` debe estar entre 1 y 100,000. |
| `400` | <span id="invalid_provider"></span>`invalid_provider` | `provider` no es un canal conocido. |
| `400` | <span id="invalid_replay_type"></span>`invalid_replay_type` | `replay_type` debe ser `history` o `contacts`. |
| `400` | <span id="invalid_scope_type"></span>`invalid_scope_type` | `scope_type` debe ser `organization`, `waba`, `phone` o `channel`. |
| `400` | <span id="invalid_webhook_events"></span>`invalid_webhook_events` | Algún evento no existe o no es compatible con los canales; `invalid` los lista. |
| `400` | <span id="invalid_webhook_scope"></span>`invalid_webhook_scope` | El alcance no existe o no se pudo resolver. Usa un valor de `GET /v1/webhooks/options`. |
| `400` | <span id="sync_replay_scope_mismatch"></span>`sync_replay_scope_mismatch` | La suscripción no cubre ese número o no recibe ese tipo de evento. |
| `400` | <span id="webhook_events_required"></span>`webhook_events_required` | `events` no puede ir vacío. |
| `404` | <span id="webhook_not_found"></span>`webhook_not_found` | No hay una suscripción con ese ID que esta llave pueda ver. |
| `400` | <span id="webhook_providers_required"></span>`webhook_providers_required` | `providers` no puede ir vacío. |

### Onboarding {#onboarding}

| HTTP | Código | Descripción |
| --- | --- | --- |
| `503` | <span id="channel_oauth_not_configured"></span>`channel_oauth_not_configured` | La autorización de ese proveedor no está disponible. |
| `400` | <span id="custom_onboarding_message_not_supported"></span>`custom_onboarding_message_not_supported` | No se acepta `body`: Easyhook manda siempre su texto con el enlace. |
| `400` | <span id="invalid_expires_in_seconds"></span>`invalid_expires_in_seconds` | `expires_in_seconds` debe estar entre 300 y 3600. |
| `400` | <span id="invalid_language"></span>`invalid_language` | `language` debe ser `es`, `en` o `pt-BR`. |
| `400` | <span id="invalid_onboarding_completion"></span>`invalid_onboarding_completion` | Los datos de Meta para completar el registro no son válidos. |
| `400` | <span id="invalid_onboarding_provider"></span>`invalid_onboarding_provider` | `provider` no se puede conectar con una sesión. |
| `400` | <span id="invalid_return_url"></span>`invalid_return_url` | `return_url` debe ser HTTPS. |
| `400` | <span id="invalid_signup_mode"></span>`invalid_signup_mode` | `signup_mode` debe ser `cloud_api` o `coexistence`. |
| `409` | <span id="onboarding_session_already_consumed"></span>`onboarding_session_already_consumed` | Otra petición completó la sesión al mismo tiempo. |
| `409` | <span id="onboarding_session_consumed"></span>`onboarding_session_consumed` | La sesión ya se completó. Cada sesión sirve una vez. |
| `410` | <span id="onboarding_session_expired"></span>`onboarding_session_expired` | La sesión venció. Crea otra. |
| `410` | <span id="onboarding_session_failed"></span>`onboarding_session_failed` | La conexión falló; `detail` dice por qué. Crea una sesión nueva. |
| `404` | <span id="onboarding_session_not_found"></span>`onboarding_session_not_found` | El token no corresponde a ninguna sesión. |
| `409` | <span id="onboarding_session_not_pending"></span>`onboarding_session_not_pending` | La sesión ya no está pendiente; `status` dice en qué quedó. |
| `400` | <span id="provider_requires_oauth_or_embedded_signup"></span>`provider_requires_oauth_or_embedded_signup` | Ese canal no se conecta con `connect`: usa `oauth/start` o `complete`. |

### Live Chat {#livechat}

| HTTP | Código | Descripción |
| --- | --- | --- |
| `400` | <span id="invalid_live_chat_action"></span>`invalid_live_chat_action` | `action`, `client_action_id`, `message_id` o `emoji` no son válidos para esa acción. |
| `400` | <span id="invalid_live_chat_app_action"></span>`invalid_live_chat_app_action` | La acción para la conversación de la app no es válida. |
| `400` | <span id="invalid_live_chat_app_message"></span>`invalid_live_chat_app_message` | El mensaje para la conversación de la app no es válido. |
| `400` | <span id="invalid_live_chat_bootstrap"></span>`invalid_live_chat_bootstrap` | Falta `Origin` o `public_key`, o la llave pública no es válida. |
| `400` | <span id="invalid_live_chat_conversation"></span>`invalid_live_chat_conversation` | El ID de conversación no tiene el formato `ehconv_…`. |
| `400` | <span id="invalid_live_chat_conversation_request"></span>`invalid_live_chat_conversation_request` | `kind`, `from` o `members` no son válidos (un `direct` lleva un solo miembro más). |
| `400` | <span id="invalid_live_chat_identity"></span>`invalid_live_chat_identity` | Faltan `widget_id` o `external_user_id`, o tienen un formato inválido. |
| `401` | <span id="invalid_live_chat_identity_token"></span>`invalid_live_chat_identity_token` | El `identity_token` no es válido o venció (dura 5 minutos). |
| `401` | <span id="invalid_live_chat_key"></span>`invalid_live_chat_key` | La llave pública no corresponde a un widget activo. |
| `400` | <span id="invalid_live_chat_message"></span>`invalid_live_chat_message` | Falta `client_message_id`, el texto está vacío o el archivo no es válido. |
| `401` | <span id="invalid_live_chat_refresh"></span>`invalid_live_chat_refresh` | El `refresh_token` no es válido, ya se usó o venció. Crea una sesión nueva. |
| `401` | <span id="invalid_live_chat_session"></span>`invalid_live_chat_session` | El token de sesión falta, venció o se reemplazó. [Renueva la sesión](/reference/live-chat#refresh-session). |
| `403` | <span id="live_chat_app_forbidden"></span>`live_chat_app_forbidden` | El usuario de la sesión no es miembro de esa conversación. |
| `404` | <span id="live_chat_app_message_not_found"></span>`live_chat_app_message_not_found` | El mensaje no existe en esa conversación. |
| `404` | <span id="live_chat_message_not_found"></span>`live_chat_message_not_found` | El mensaje no existe en la conversación del visitante. |
| `403` | <span id="live_chat_origin_not_allowed"></span>`live_chat_origin_not_allowed` | El `Origin` no está en la lista del widget o no es el de la sesión. |
| `429` | <span id="live_chat_rate_limit_exceeded"></span>`live_chat_rate_limit_exceeded` | Demasiadas peticiones. Espera `Retry-After` segundos. |
| `404` | <span id="live_chat_widget_not_found"></span>`live_chat_widget_not_found` | No hay un widget activo con ese `widget_id` en tu organización. |
| `400` | <span id="turnstile_failed"></span>`turnstile_failed` | Cloudflare Turnstile rechazó el token. Pide uno nuevo en el navegador. |

### Telefonía {#telephony}

| HTTP | Código | Descripción |
| --- | --- | --- |
| `409` | <span id="action_managed_by_provider_webrtc_sdk"></span>`action_managed_by_provider_webrtc_sdk` | En llamadas telefónicas, aceptar se hace en el SDK WebRTC, no por API. |
| `409` | <span id="call_already_claimed"></span>`call_already_claimed` | Otro punto de atención ya tomó la llamada. |
| `409` | <span id="call_endpoint_has_no_webrtc_credential"></span>`call_endpoint_has_no_webrtc_credential` | Ese punto de atención no usa WebRTC (por ejemplo, `sip`). |
| `404` | <span id="call_endpoint_not_found"></span>`call_endpoint_not_found` | No hay un punto de atención con ese ID en tu organización. |
| `409` | <span id="call_not_claimed_by_endpoint"></span>`call_not_claimed_by_endpoint` | Primero [toma la llamada](/reference/telephony#claim-call) con ese `endpoint_id`. |
| `404` | <span id="call_not_found"></span>`call_not_found` | No hay una llamada con ese ID en tu organización. |
| `404` | <span id="call_or_endpoint_not_found"></span>`call_or_endpoint_not_found` | La llamada o el punto de atención no existen en tu organización. |
| `404` | <span id="call_routing_number_not_found"></span>`call_routing_number_not_found` | Ese número de Telefonía no es de tu organización. |
| `409` | <span id="call_signaling_not_available"></span>`call_signaling_not_available` | Solo las llamadas salientes de WhatsApp tienen señalización. |
| `400` | <span id="idempotency_key_required"></span>`idempotency_key_required` | Esta ruta exige el encabezado `Idempotency-Key`. |
| `401` | <span id="invalid_api_key_or_scope"></span>`invalid_api_key_or_scope` | La llave falta o no tiene `telephony:*` ni `messages:*`; `required_any` dice cuáles sirven. |
| `400` | <span id="invalid_call_endpoint"></span>`invalid_call_endpoint` | Manda exactamente uno de `user_id` o `external_agent_id`. |
| `400` | <span id="invalid_call_permission_query"></span>`invalid_call_permission_query` | Falta `to`. |
| `400` | <span id="invalid_call_permission_request"></span>`invalid_call_permission_request` | Falta `to` o `body`, o `body` pasa de 1,024 caracteres. |
| `400` | <span id="invalid_call_routing_strategy"></span>`invalid_call_routing_strategy` | `strategy` debe ser `assigned_then_round_robin`, `round_robin` o `api_only`. |
| `400` | <span id="invalid_country_code"></span>`invalid_country_code` | `country_code` debe ser `US`, `CA` o `MX` (`allowed_values`). |
| `400` | <span id="invalid_external_phone_strategy"></span>`invalid_external_phone_strategy` | `external_phone_strategy` debe ser `round_robin` o `random`. |
| `400` | <span id="invalid_inbound_call_destinations"></span>`invalid_inbound_call_destinations` | `destinations` falta, tiene más de 22 o algún destino no es válido. |
| `400` | <span id="invalid_number_order_fields"></span>`invalid_number_order_fields` | Faltan campos de la orden o no tienen el formato esperado. |
| `400` | <span id="invalid_number_type"></span>`invalid_number_type` | `number_type` no es válido. |
| `400` | <span id="invalid_or_missing_call_fields"></span>`invalid_or_missing_call_fields` | Faltan `from`, `to` o `max_duration_seconds`, o no son válidos. |
| `400` | <span id="invalid_or_missing_telecom_message_fields"></span>`invalid_or_missing_telecom_message_fields` | Faltan `from`, `to` o `body`, o no están en formato E.164 (`+13125550100`). |
| `400` | <span id="invalid_provider_address"></span>`invalid_provider_address` | `provider_address` debe ser `sip:usuario@host`. |
| `400` | <span id="invalid_whatsapp_calling_settings"></span>`invalid_whatsapp_calling_settings` | Algún valor de `status`, `call_icon_visibility` o `callback_permission_status` no es válido. |
| `400` | <span id="max_duration_seconds_required"></span>`max_duration_seconds_required` | Falta `max_duration_seconds` (30 a 14,400). |
| `400` | <span id="missing_call_id"></span>`missing_call_id` | Falta el ID de la llamada en la ruta. |
| `400` | <span id="provider_address_required"></span>`provider_address_required` | Un punto `sip` necesita `provider_address`. |
| `400` | <span id="sdp_answer_required"></span>`sdp_answer_required` | Falta `sdp`. |
| `400` | <span id="sdp_offer_required"></span>`sdp_offer_required` | Una llamada de WhatsApp necesita `session.sdp` con la oferta WebRTC. |
| `409` | <span id="telecom_capability_not_available"></span>`telecom_capability_not_available` | El número no tiene la capacidad indicada en `required_capability` (por ejemplo, `mms`). |
| `400` | <span id="telecom_message_limits_exceeded"></span>`telecom_message_limits_exceeded` | El texto pasa de 1,600 caracteres o hay más de 10 archivos. |
| `409` | <span id="telecom_messaging_profile_required"></span>`telecom_messaging_profile_required` | Un número con SMS necesita un perfil de mensajería activo para ese país. |
| `409` | <span id="telecom_number_no_longer_available"></span>`telecom_number_no_longer_available` | Alguien más compró el número. Busca otro. |
| `404` | <span id="telecom_number_not_found"></span>`telecom_number_not_found` | Ese número de Telefonía no es de tu organización. |
| `409` | <span id="telecom_number_pricing_unavailable"></span>`telecom_number_pricing_unavailable` | No hay precio para ese número ahora. Busca de nuevo. |
| `409` | <span id="telecom_order_already_finalized"></span>`telecom_order_already_finalized` | Esa orden ya terminó con la misma `Idempotency-Key`. |
| `409` | <span id="telecom_price_changed"></span>`telecom_price_changed` | El precio cambió desde la búsqueda. La respuesta trae los precios actuales; no se cobró nada. |
| `503` | <span id="telecom_provider_not_configured"></span>`telecom_provider_not_configured` | La telefonía no está disponible en este momento. |
| `409` | <span id="telecom_regulatory_requirements_required"></span>`telecom_regulatory_requirements_required` | El país pide documentos regulatorios antes de comprar. Complétalos en el portal. |
| `409` | <span id="telecom_request_already_finalized"></span>`telecom_request_already_finalized` | Esa operación ya se cerró con la misma `Idempotency-Key`. |
| `400` | <span id="unsupported_call_handler"></span>`unsupported_call_handler` | `handler` debe ser `human` o `ai`, y `ai` solo funciona con `channel: "phone"`. |
| `409` | <span id="voice_ai_consent_required"></span>`voice_ai_consent_required` | No hay opt-in de voz para ese número y destino. Regístralo con `POST /v1/consent` y `channel: "voice"`. |
| `409` | <span id="voice_ai_contact_opted_out"></span>`voice_ai_contact_opted_out` | El contacto pidió no recibir llamadas con IA. |
| `409` | <span id="voice_ai_endpoint_unavailable"></span>`voice_ai_endpoint_unavailable` | El agente de voz no está disponible ahora. |
| `409` | <span id="voice_ai_not_configured_for_number"></span>`voice_ai_not_configured_for_number` | El número no tiene agente de voz configurado. |
| `409` | <span id="voice_ai_outbound_agent_not_configured"></span>`voice_ai_outbound_agent_not_configured` | El número no tiene agente de voz de salida. Configúralo en el portal. |
| `429` | <span id="voice_ai_outreach_daily_limit"></span>`voice_ai_outreach_daily_limit` | Ya hubo tres llamadas con IA a ese contacto en 24 horas. |
| `429` | <span id="voice_ai_outreach_too_soon"></span>`voice_ai_outreach_too_soon` | Ya hubo una llamada con IA a ese contacto en la última hora. |
| `409` | <span id="voice_ai_phone_channel_required"></span>`voice_ai_phone_channel_required` | Las llamadas con IA solo salen por teléfono, no por WhatsApp. |
| `400` | <span id="webrtc_endpoint_required"></span>`webrtc_endpoint_required` | Una llamada telefónica humana necesita `endpoint_id` de un punto WebRTC. |
| `422` | <span id="whatsapp_call_create_failed"></span>`whatsapp_call_create_failed` | Meta rechazó la llamada; `meta` trae el detalle (por ejemplo, falta de permiso del contacto). |
| `422` | <span id="whatsapp_call_permission_lookup_failed"></span>`whatsapp_call_permission_lookup_failed` | Meta no devolvió el permiso; `meta` trae el detalle. |
| `422` | <span id="whatsapp_call_permission_request_failed"></span>`whatsapp_call_permission_request_failed` | Meta rechazó la solicitud (por ejemplo, por límite de envíos); `meta` trae el detalle. No se cobra. |
| `400` | <span id="whatsapp_call_routing_external_phone_unsupported"></span>`whatsapp_call_routing_external_phone_unsupported` | En WhatsApp no se puede desviar a un teléfono externo. |
| `409` | <span id="whatsapp_call_sdp_answer_mismatch"></span>`whatsapp_call_sdp_answer_mismatch` | `accept` debe usar el mismo SDP que `pre-accept`. |
| `502` | <span id="whatsapp_calling_settings_failed"></span>`whatsapp_calling_settings_failed` | Meta rechazó el cambio; `meta` trae el detalle. |
| `404` | <span id="whatsapp_phone_not_found"></span>`whatsapp_phone_not_found` | Ese número de WhatsApp no es de tu organización. |

### Fallos temporales {#temporary}

| HTTP | Código | Descripción |
| --- | --- | --- |
| `503` | <span id="call_lifecycle_scheduler_not_configured"></span>`call_lifecycle_scheduler_not_configured` | Ese servicio no está disponible en este momento y no se ejecutó nada. Reintenta más tarde. |
| `502` | <span id="call_routing_update_failed"></span>`call_routing_update_failed` | Easyhook o el proveedor no pudo completar la operación. Reintenta con espera; si se repite, comparte el `request_id` con soporte. |
| `502` | <span id="channel_oauth_start_failed"></span>`channel_oauth_start_failed` | Easyhook o el proveedor no pudo completar la operación. Reintenta con espera; si se repite, comparte el `request_id` con soporte. |
| `502` | <span id="channel_onboarding_failed"></span>`channel_onboarding_failed` | Easyhook o el proveedor no pudo completar la operación. Reintenta con espera; si se repite, comparte el `request_id` con soporte. |
| `502` | <span id="channel_onboarding_missing_channel"></span>`channel_onboarding_missing_channel` | Easyhook o el proveedor no pudo completar la operación. Reintenta con espera; si se repite, comparte el `request_id` con soporte. |
| `503` | <span id="channel_onboarding_not_configured"></span>`channel_onboarding_not_configured` | Ese servicio no está disponible en este momento y no se ejecutó nada. Reintenta más tarde. |
| `502` | <span id="consent_config_get_failed"></span>`consent_config_get_failed` | Easyhook o el proveedor no pudo completar la operación. Reintenta con espera; si se repite, comparte el `request_id` con soporte. |
| `502` | <span id="consent_config_update_failed"></span>`consent_config_update_failed` | Easyhook o el proveedor no pudo completar la operación. Reintenta con espera; si se repite, comparte el `request_id` con soporte. |
| `502` | <span id="consent_record_failed"></span>`consent_record_failed` | Easyhook o el proveedor no pudo completar la operación. Reintenta con espera; si se repite, comparte el `request_id` con soporte. |
| `502` | <span id="consent_status_get_failed"></span>`consent_status_get_failed` | Easyhook o el proveedor no pudo completar la operación. Reintenta con espera; si se repite, comparte el `request_id` con soporte. |
| `503` | <span id="consent_status_not_configured"></span>`consent_status_not_configured` | Ese servicio no está disponible en este momento y no se ejecutó nada. Reintenta más tarde. |
| `502` | <span id="contact_upsert_failed"></span>`contact_upsert_failed` | Easyhook o el proveedor no pudo completar la operación. Reintenta con espera; si se repite, comparte el `request_id` con soporte. |
| `502` | <span id="conversation_list_failed"></span>`conversation_list_failed` | Easyhook o el proveedor no pudo completar la operación. Reintenta con espera; si se repite, comparte el `request_id` con soporte. |
| `502` | <span id="conversation_messages_list_failed"></span>`conversation_messages_list_failed` | Easyhook o el proveedor no pudo completar la operación. Reintenta con espera; si se repite, comparte el `request_id` con soporte. |
| `502` | <span id="conversation_wait_failed"></span>`conversation_wait_failed` | Easyhook o el proveedor no pudo completar la operación. Reintenta con espera; si se repite, comparte el `request_id` con soporte. |
| `503` | <span id="customer_hook_store_not_configured"></span>`customer_hook_store_not_configured` | Ese servicio no está disponible en este momento y no se ejecutó nada. Reintenta más tarde. |
| `502` | <span id="flow_list_failed"></span>`flow_list_failed` | Easyhook o el proveedor no pudo completar la operación. Reintenta con espera; si se repite, comparte el `request_id` con soporte. |
| `502` | <span id="flow_submission_list_failed"></span>`flow_submission_list_failed` | Easyhook o el proveedor no pudo completar la operación. Reintenta con espera; si se repite, comparte el `request_id` con soporte. |
| `503` | <span id="gmail_oauth_not_configured"></span>`gmail_oauth_not_configured` | Ese servicio no está disponible en este momento y no se ejecutó nada. Reintenta más tarde. |
| `502` | <span id="gmail_send_failed"></span>`gmail_send_failed` | Easyhook o el proveedor no pudo completar la operación. Reintenta con espera; si se repite, comparte el `request_id` con soporte. |
| `502` | <span id="history_replay_create_failed"></span>`history_replay_create_failed` | Easyhook o el proveedor no pudo completar la operación. Reintenta con espera; si se repite, comparte el `request_id` con soporte. |
| `503` | <span id="history_replay_not_configured"></span>`history_replay_not_configured` | Ese servicio no está disponible en este momento y no se ejecutó nada. Reintenta más tarde. |
| `503` | <span id="live_chat_app_unavailable"></span>`live_chat_app_unavailable` | Ese servicio no está disponible en este momento y no se ejecutó nada. Reintenta más tarde. |
| `503` | <span id="live_chat_identity_signing_not_configured"></span>`live_chat_identity_signing_not_configured` | Ese servicio no está disponible en este momento y no se ejecutó nada. Reintenta más tarde. |
| `503` | <span id="live_chat_media_unavailable"></span>`live_chat_media_unavailable` | Ese servicio no está disponible en este momento y no se ejecutó nada. Reintenta más tarde. |
| `503` | <span id="live_chat_security_not_configured"></span>`live_chat_security_not_configured` | Ese servicio no está disponible en este momento y no se ejecutó nada. Reintenta más tarde. |
| `503` | <span id="live_chat_unavailable"></span>`live_chat_unavailable` | Ese servicio no está disponible en este momento y no se ejecutó nada. Reintenta más tarde. |
| `502` | <span id="media_asset_delete_failed"></span>`media_asset_delete_failed` | Easyhook o el proveedor no pudo completar la operación. Reintenta con espera; si se repite, comparte el `request_id` con soporte. |
| `502` | <span id="media_asset_download_failed"></span>`media_asset_download_failed` | Easyhook o el proveedor no pudo completar la operación. Reintenta con espera; si se repite, comparte el `request_id` con soporte. |
| `502` | <span id="media_asset_list_failed"></span>`media_asset_list_failed` | Easyhook o el proveedor no pudo completar la operación. Reintenta con espera; si se repite, comparte el `request_id` con soporte. |
| `503` | <span id="media_asset_signing_not_available"></span>`media_asset_signing_not_available` | Ese servicio no está disponible en este momento y no se ejecutó nada. Reintenta más tarde. |
| `502` | <span id="media_asset_upload_failed"></span>`media_asset_upload_failed` | Easyhook o el proveedor no pudo completar la operación. Reintenta con espera; si se repite, comparte el `request_id` con soporte. |
| `503` | <span id="media_library_not_configured"></span>`media_library_not_configured` | Ese servicio no está disponible en este momento y no se ejecutó nada. Reintenta más tarde. |
| `503` | <span id="meta_app_not_configured"></span>`meta_app_not_configured` | Ese servicio no está disponible en este momento y no se ejecutó nada. Reintenta más tarde. |
| `502` | <span id="onboarding_session_send_failed"></span>`onboarding_session_send_failed` | Easyhook o el proveedor no pudo completar la operación. Reintenta con espera; si se repite, comparte el `request_id` con soporte. |
| `503` | <span id="outlook_oauth_not_configured"></span>`outlook_oauth_not_configured` | Ese servicio no está disponible en este momento y no se ejecutó nada. Reintenta más tarde. |
| `502` | <span id="outlook_send_failed"></span>`outlook_send_failed` | Easyhook o el proveedor no pudo completar la operación. Reintenta con espera; si se repite, comparte el `request_id` con soporte. |
| `503` | <span id="phone_credential_store_not_configured"></span>`phone_credential_store_not_configured` | Ese servicio no está disponible en este momento y no se ejecutó nada. Reintenta más tarde. |
| `502` | <span id="scheduled_message_cancel_failed"></span>`scheduled_message_cancel_failed` | Easyhook o el proveedor no pudo completar la operación. Reintenta con espera; si se repite, comparte el `request_id` con soporte. |
| `502` | <span id="scheduled_message_get_failed"></span>`scheduled_message_get_failed` | Easyhook o el proveedor no pudo completar la operación. Reintenta con espera; si se repite, comparte el `request_id` con soporte. |
| `503` | <span id="secret_read_not_configured"></span>`secret_read_not_configured` | Ese servicio no está disponible en este momento y no se ejecutó nada. Reintenta más tarde. |
| `502` | <span id="sender_health_failed"></span>`sender_health_failed` | Easyhook o el proveedor no pudo completar la operación. Reintenta con espera; si se repite, comparte el `request_id` con soporte. |
| `502` | <span id="sender_list_failed"></span>`sender_list_failed` | Easyhook o el proveedor no pudo completar la operación. Reintenta con espera; si se repite, comparte el `request_id` con soporte. |
| `502` | <span id="telecom_number_list_failed"></span>`telecom_number_list_failed` | Easyhook o el proveedor no pudo completar la operación. Reintenta con espera; si se repite, comparte el `request_id` con soporte. |
| `503` | <span id="telecom_pricing_temporarily_unavailable"></span>`telecom_pricing_temporarily_unavailable` | Ese servicio no está disponible en este momento y no se ejecutó nada. Reintenta más tarde. |
| `503` | <span id="telnyx_webrtc_authorization_not_configured"></span>`telnyx_webrtc_authorization_not_configured` | Ese servicio no está disponible en este momento y no se ejecutó nada. Reintenta más tarde. |
| `503` | <span id="template_delete_not_configured"></span>`template_delete_not_configured` | Ese servicio no está disponible en este momento y no se ejecutó nada. Reintenta más tarde. |
| `503` | <span id="template_idempotency_not_configured"></span>`template_idempotency_not_configured` | Ese servicio no está disponible en este momento y no se ejecutó nada. Reintenta más tarde. |
| `503` | <span id="template_idempotency_unavailable"></span>`template_idempotency_unavailable` | Ese servicio no está disponible en este momento y no se ejecutó nada. Reintenta más tarde. |
| `502` | <span id="template_list_failed"></span>`template_list_failed` | Easyhook o el proveedor no pudo completar la operación. Reintenta con espera; si se repite, comparte el `request_id` con soporte. |
| `502` | <span id="voice_consent_record_failed"></span>`voice_consent_record_failed` | Easyhook o el proveedor no pudo completar la operación. Reintenta con espera; si se repite, comparte el `request_id` con soporte. |
| `503` | <span id="voice_provider_not_configured"></span>`voice_provider_not_configured` | Ese servicio no está disponible en este momento y no se ejecutó nada. Reintenta más tarde. |
| `502` | <span id="wallet_settlement_failed"></span>`wallet_settlement_failed` | Easyhook o el proveedor no pudo completar la operación. Reintenta con espera; si se repite, comparte el `request_id` con soporte. |
| `502` | <span id="webhook_create_failed"></span>`webhook_create_failed` | Easyhook o el proveedor no pudo completar la operación. Reintenta con espera; si se repite, comparte el `request_id` con soporte. |
| `502` | <span id="webhook_delete_failed"></span>`webhook_delete_failed` | Easyhook o el proveedor no pudo completar la operación. Reintenta con espera; si se repite, comparte el `request_id` con soporte. |
| `502` | <span id="webhook_get_failed"></span>`webhook_get_failed` | Easyhook o el proveedor no pudo completar la operación. Reintenta con espera; si se repite, comparte el `request_id` con soporte. |
| `502` | <span id="webhook_list_failed"></span>`webhook_list_failed` | Easyhook o el proveedor no pudo completar la operación. Reintenta con espera; si se repite, comparte el `request_id` con soporte. |
| `502` | <span id="webhook_options_failed"></span>`webhook_options_failed` | Easyhook o el proveedor no pudo completar la operación. Reintenta con espera; si se repite, comparte el `request_id` con soporte. |
| `502` | <span id="webhook_pause_failed"></span>`webhook_pause_failed` | Easyhook o el proveedor no pudo completar la operación. Reintenta con espera; si se repite, comparte el `request_id` con soporte. |
| `502` | <span id="webhook_replay_failed"></span>`webhook_replay_failed` | Easyhook o el proveedor no pudo completar la operación. Reintenta con espera; si se repite, comparte el `request_id` con soporte. |
| `503` | <span id="webhook_replay_not_configured"></span>`webhook_replay_not_configured` | Ese servicio no está disponible en este momento y no se ejecutó nada. Reintenta más tarde. |
| `502` | <span id="webhook_resume_failed"></span>`webhook_resume_failed` | Easyhook o el proveedor no pudo completar la operación. Reintenta con espera; si se repite, comparte el `request_id` con soporte. |
| `502` | <span id="webhook_update_failed"></span>`webhook_update_failed` | Easyhook o el proveedor no pudo completar la operación. Reintenta con espera; si se repite, comparte el `request_id` con soporte. |
| `502` | <span id="whatsapp_call_control_failed"></span>`whatsapp_call_control_failed` | Easyhook o el proveedor no pudo completar la operación. Reintenta con espera; si se repite, comparte el `request_id` con soporte. |
| `503` | <span id="whatsapp_calling_not_configured"></span>`whatsapp_calling_not_configured` | Ese servicio no está disponible en este momento y no se ejecutó nada. Reintenta más tarde. |
| `503` | <span id="whatsapp_disconnect_not_configured"></span>`whatsapp_disconnect_not_configured` | Ese servicio no está disponible en este momento y no se ejecutó nada. Reintenta más tarde. |
| `503` | <span id="whatsapp_store_not_configured"></span>`whatsapp_store_not_configured` | Ese servicio no está disponible en este momento y no se ejecutó nada. Reintenta más tarde. |

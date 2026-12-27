# Erros {#errors}

Quando algo falha, a API responde um HTTP `4xx` ou `5xx` e um JSON com `error`. O código de `error` não muda entre versões: use-o no seu código, não o texto de `message`. Esta página lista todos os códigos que as rotas públicas devolvem.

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

Campos que podem vir além de `error`:

| Campo | Descrição |
| --- | --- |
| `message` | Explicação para pessoas. Pode mudar. |
| `retryable` | `true` se repetir pode funcionar. Se `false`, corrija antes. |
| `delivery_state` | `not_sent`: nada saiu. `unknown`: pode ter saído; confira antes de reenviar. |
| `fallback_allowed` | Em agendados: `true` se é seguro mandar um modelo no lugar. |
| `hint` | O que fazer para corrigir. |
| `required_scopes` | Permissões que faltam na chave. |
| `meta_code` | Código numérico da Meta quando ela recusou a operação. |
| `request_id` | ID da requisição em erros `5xx`. Compartilhe com o suporte. |

## Quando repetir {#retry}

Repita `429` e `5xx` com espera crescente e o mesmo `Idempotency-Key`; se vier `retry_after_seconds` ou `Retry-After`, espere isso. Não repita `400`, `401`, `403`, `404`, `409` nem `422` sem mudar algo: vão falhar de novo.

## Erros comuns {#common}

Qualquer rota com chave pode responder estes.

| HTTP | Código | Descrição |
| --- | --- | --- |
| `401` | <span id="invalid_api_key"></span>`invalid_api_key` | A chave falta, foi revogada ou não tem a permissão da rota. Confira o cabeçalho `Authorization: Bearer ...`. |
| `403` | <span id="missing_required_scope"></span>`missing_required_scope` | A chave é válida, mas não tem a permissão indicada em `required_scopes`. Edite a chave no portal. |
| `403` | <span id="insufficient_api_scope"></span>`insufficient_api_scope` | A chave não tem a permissão desta rota. |
| `403` | <span id="sender_not_allowed"></span>`sender_not_allowed` | A chave não permite esse número ou canal. Nada foi enviado nem cobrado. Confira `GET /v1/senders` ou peça para editarem a chave. |
| `400` | <span id="invalid_json"></span>`invalid_json` | O corpo não é um JSON válido. Envie `Content-Type: application/json`. |
| `400` | <span id="missing_required_fields"></span>`missing_required_fields` | Falta um campo obrigatório. Algumas rotas indicam em `required`. |
| `400` | <span id="tenant_id_not_allowed"></span>`tenant_id_not_allowed` | Você enviou `tenant_id`. A organização vem da chave; remova o campo. |
| `402` | <span id="insufficient_balance"></span>`insufficient_balance` | O saldo não cobre a operação. Recarregue no portal e tente de novo. |
| `502` | <span id="wallet_charge_failed"></span>`wallet_charge_failed` | A operação não pôde ser cobrada e não foi executada. Tente de novo com o mesmo `Idempotency-Key`. |
| `500` | <span id="internal_error"></span>`internal_error` | Erro do Easyhook. `delivery_state: "unknown"`: verifique antes de reenviar. Compartilhe o `request_id` com o suporte. |

## Códigos da Meta {#meta}

Se a Meta recusar um envio, a API responde `meta_send_failed` (ou `meta_flow_send_failed`, `meta_reaction_failed`) com o código da Meta em `meta_code`. `422` é uma recusa definitiva, `429` um limite de velocidade que pode ser repetido e `502` uma falha temporária da Meta. Os mesmos códigos chegam no evento `status.failed` quando a mensagem falha depois de enviada. Estes são os mais comuns; a lista completa está na [documentação da Meta](https://developers.facebook.com/docs/whatsapp/cloud-api/support/error-codes).

| `meta_code` | Descrição | Repetir |
| --- | --- | --- |
| <span id="meta-130429"></span>`130429` | Você passou o limite de envios por segundo do número. Tente de novo com espera. | sim, com espera |
| <span id="meta-131048"></span>`131048` | A Meta limitou o número por denúncias de spam. Reduza o volume e veja a qualidade. | sim, com espera |
| <span id="meta-131056"></span>`131056` | Mensagens demais seguidas para o mesmo contato. Espere antes de continuar. | sim, com espera |
| <span id="meta-131026"></span>`131026` | Não entregue: o número não tem WhatsApp, não aceitou os termos ou usa uma versão antiga. | não |
| <span id="meta-131047"></span>`131047` | Passaram mais de 24 horas desde a última mensagem do cliente. Use um modelo. | não |
| <span id="meta-131049"></span>`131049` | A Meta não entregou o marketing para proteger a experiência do usuário. Não repita de imediato. | não |
| <span id="meta-131050"></span>`131050` | O usuário deixou de receber marketing do seu negócio. | não |
| <span id="meta-131051"></span>`131051` | Tipo de mensagem não aceito. | não |
| <span id="meta-131052"></span>`131052` | A Meta não conseguiu baixar o arquivo que o cliente enviou. | não |
| <span id="meta-131053"></span>`131053` | A Meta não conseguiu baixar seu arquivo. Confira se o link é público e o formato válido. | não |
| <span id="meta-131037"></span>`131037` | O número não tem nome de exibição aprovado. | não |
| <span id="meta-131042"></span>`131042` | Problema de pagamento na conta da Meta. Adicione um meio de pagamento no WhatsApp Manager. | não |
| <span id="meta-131031"></span>`131031` | A Meta bloqueou a conta por violar políticas. | não |
| <span id="meta-131008"></span>`131008` | Falta um parâmetro obrigatório. | não |
| <span id="meta-131009"></span>`131009` | Um parâmetro tem um valor inválido. | não |
| <span id="meta-132000"></span>`132000` | O número de variáveis não corresponde ao modelo. | não |
| <span id="meta-132001"></span>`132001` | O modelo não existe nesse idioma. | não |
| <span id="meta-132005"></span>`132005` | Uma variável faz o texto passar do limite. | não |
| <span id="meta-132007"></span>`132007` | O conteúdo viola a política de formato da Meta. | não |
| <span id="meta-132012"></span>`132012` | Uma variável está no formato errado (por exemplo, texto onde vai imagem). | não |
| <span id="meta-132015"></span>`132015` | A Meta pausou o modelo por baixa qualidade. | não |
| <span id="meta-132016"></span>`132016` | A Meta desativou o modelo. | não |
| <span id="meta-133010"></span>`133010` | O número não está registrado na Cloud API. Conclua o registro no portal. | não |
| <span id="meta-368"></span>`368` | A Meta bloqueou temporariamente a conta por violar políticas. | não |
| <span id="meta-190"></span>`190` | O acesso à Meta venceu ou foi revogado. Reconecte o número. | não |
| <span id="meta-10"></span>`10` | Falta uma permissão na conexão com a Meta. Reconecte o número. | não |

## Todos os códigos {#catalog}

### Remetente e destinatário {#sender}

| HTTP | Código | Descrição |
| --- | --- | --- |
| `409` | <span id="ambiguous_sender"></span>`ambiguous_sender` | O mesmo `from` existe em vários canais. Repita com `channel` usando um de `available_channels`. |
| `502` | <span id="channel_disconnect_failed"></span>`channel_disconnect_failed` | Não foi possível desconectar o canal. Tente de novo. |
| `404` | <span id="channel_not_found"></span>`channel_not_found` | O canal de `from` não existe na sua organização ou está desconectado. |
| `404` | <span id="channel_or_phone_not_found"></span>`channel_or_phone_not_found` | `from` não corresponde a nenhum número ou canal da sua organização. |
| `503` | <span id="channel_token_not_available"></span>`channel_token_not_available` | Falta a credencial do canal. Reconecte no portal. |
| `503` | <span id="instagram_page_not_available"></span>`instagram_page_not_available` | A conta do Instagram não tem uma página do Facebook utilizável. Reconecte. |
| `400` | <span id="invalid_from"></span>`invalid_from` | `from` não é um identificador de remetente válido. |
| `400` | <span id="invalid_whatsapp_recipient"></span>`invalid_whatsapp_recipient` | `to` não é um telefone internacional nem um BSUID do WhatsApp. Inclua o código do país. |
| `422` | <span id="operation_not_supported"></span>`operation_not_supported` | Esse canal não tem esta operação (por exemplo, reações no Messenger). Não é cobrado. |
| `404` | <span id="phone_not_found"></span>`phone_not_found` | Esse número não está conectado à sua organização. Liste os seus com `GET /v1/senders`. |
| `409` | <span id="sender_identifier_mismatch"></span>`sender_identifier_mismatch` | `phone_id` é do WhatsApp, mas `channel` pede outro canal. |
| `404` | <span id="sender_not_found"></span>`sender_not_found` | Não há remetente com esse `account_id` na sua organização. |
| `409` | <span id="sender_phone_mismatch"></span>`sender_phone_mismatch` | `from` e `phone_id` são números diferentes. Envie só um. |
| `409` | <span id="sender_waba_mismatch"></span>`sender_waba_mismatch` | O remetente não pertence ao `waba_id` indicado. |
| `400` | <span id="unsupported_channel"></span>`unsupported_channel` | O valor de `channel` não existe ou a rota não o aceita. |
| `404` | <span id="waba_not_found"></span>`waba_not_found` | Essa conta do WhatsApp Business não é da sua organização. |
| `503` | <span id="whatsapp_phone_token_not_available"></span>`whatsapp_phone_token_not_available` | Falta a credencial do número de WhatsApp. Reconecte no portal. |

### Janela de 24 horas {#window}

| HTTP | Código | Descrição |
| --- | --- | --- |
| `503` | <span id="conversation_policy_temporarily_unavailable"></span>`conversation_policy_temporarily_unavailable` | O Easyhook não conseguiu verificar a janela de 24 horas. Nada foi enviado. Tente de novo com o mesmo `Idempotency-Key`. |
| `409` | <span id="customer_service_window_closed"></span>`customer_service_window_closed` | Passaram mais de 24 horas desde a última mensagem do cliente, ou não há nenhuma. Envie um modelo aprovado. |
| `404` | <span id="latest_inbound_message_not_found"></span>`latest_inbound_message_not_found` | Não há mensagem recente desse contato. Envie `message_id` ou espere ele escrever. |
| `409` | <span id="scheduled_customer_service_window_closed"></span>`scheduled_customer_service_window_closed` | No horário de `at` a janela de 24 horas estará fechada. Agende um modelo. |

### Validação de campos {#validation}

| HTTP | Código | Descrição |
| --- | --- | --- |
| `400` | <span id="after_id_contact_mismatch"></span>`after_id_contact_mismatch` | A mensagem de `after_id` é de outro contato. |
| `400` | <span id="after_id_not_found"></span>`after_id_not_found` | A mensagem de `after_id` não existe para esse remetente. |
| `400` | <span id="ambiguous_cursor"></span>`ambiguous_cursor` | Você enviou `after_id` e `after`. Use só um. |
| `400` | <span id="contact_name_too_long"></span>`contact_name_too_long` | O nome passa de 200 caracteres. |
| `400` | <span id="invalid_after"></span>`invalid_after` | `after` não é uma data ISO 8601. |
| `400` | <span id="invalid_after_id"></span>`invalid_after_id` | `after_id` não é um ID de mensagem válido. |
| `400` | <span id="invalid_before"></span>`invalid_before` | `before` não é uma data ISO 8601. Copie `pagination.next_cursor` sem alterar. |
| `400` | <span id="invalid_limit"></span>`invalid_limit` | `limit` está fora do intervalo permitido (`range`). |
| `400` | <span id="invalid_target"></span>`invalid_target` | `target` deve ser `easyhook` ou `provider`. |
| `400` | <span id="invalid_timeout_seconds"></span>`invalid_timeout_seconds` | `timeout_seconds` deve estar entre 1 e 300. |
| `422` | <span id="provider_contact_write_unsupported"></span>`provider_contact_write_unsupported` | A Meta não permite escrever na agenda do app WhatsApp Business. Use `target: "easyhook"`. |
| `429` | <span id="too_many_active_waits"></span>`too_many_active_waits` | Esta chave já tem duas esperas abertas. Espere `Retry-After` segundos. |

### Conteúdo e arquivos {#media}

| HTTP | Código | Descrição |
| --- | --- | --- |
| `400` | <span id="ambiguous_media_reference"></span>`ambiguous_media_reference` | Você enviou mais de uma fonte de arquivo. Use só uma de `media_name`, `link` ou `id`. |
| `422` | <span id="interactive_buttons_not_compatible"></span>`interactive_buttons_not_compatible` | O WhatsApp não mistura botões `reply` e `url` na mesma mensagem. |
| `400` | <span id="invalid_file_base64"></span>`invalid_file_base64` | `file_base64` não é base64 válido. |
| `400` | <span id="invalid_media_url"></span>`invalid_media_url` | `link` deve ser uma URL HTTPS pública e sem credenciais. |
| `400` | <span id="invalid_reaction_emoji"></span>`invalid_reaction_emoji` | `emoji` deve ser um único emoji ou vazio. |
| `404` | <span id="media_asset_not_found"></span>`media_asset_not_found` | Não existe arquivo com esse nome ou ID na sua biblioteca. |
| `409` | <span id="media_name_already_exists"></span>`media_name_already_exists` | Já existe um arquivo com esse `name`. Use outro nome ou apague o anterior. |
| `409` | <span id="media_type_mismatch"></span>`media_type_mismatch` | O arquivo da biblioteca não corresponde a `type` (por exemplo, um PDF como `image`). |
| `400` | <span id="sms_media_link_required"></span>`sms_media_link_required` | Um MMS aceita arquivos só por `link`. |
| `400` | <span id="unsupported_media_type"></span>`unsupported_media_type` | `type` deve ser `image`, `video`, `audio`, `document` ou `sticker`. |
| `400` | <span id="unsupported_message_type"></span>`unsupported_message_type` | A rota não aceita esse `type`. |
| `400` | <span id="unsupported_or_too_large_media"></span>`unsupported_or_too_large_media` | O tipo de arquivo não é aceito ou o arquivo é grande demais. |

### Modelos e Flows {#template}

| HTTP | Código | Descrição |
| --- | --- | --- |
| `409` | <span id="flow_delete_only_draft"></span>`flow_delete_only_draft` | A Meta só permite apagar Flows em rascunho. |
| `404` | <span id="flow_not_found"></span>`flow_not_found` | Não há Flow com esse ID na conta de `from`. |
| `409` | <span id="flow_not_published"></span>`flow_not_published` | O Flow existe, mas não está publicado na Meta. |
| `400` | <span id="invalid_template_category"></span>`invalid_template_category` | `category` deve ser `UTILITY`, `MARKETING` ou `AUTHENTICATION`. |
| `400` | <span id="invalid_template_media_reference"></span>`invalid_template_media_reference` | `media` deve ter exatamente um de `name`, `link` ou `id`, e `link` deve ser HTTPS público. |
| `404` | <span id="phone_or_flow_not_found"></span>`phone_or_flow_not_found` | Não há Flow com essa referência na conta de `from`. |
| `404` | <span id="phone_or_template_not_found"></span>`phone_or_template_not_found` | Não há modelo com essa referência na conta de `from`. Sincronize com `POST /v1/templates/sync`. |
| `409` | <span id="template_not_approved"></span>`template_not_approved` | O modelo existe, mas a Meta não o aprovou. |

### Consentimento {#consent}

| HTTP | Código | Descrição |
| --- | --- | --- |
| `400` | <span id="consent_evidence_required"></span>`consent_evidence_required` | Um `opt_in` precisa de `evidence` com o que a pessoa aceitou e quando. |
| `409` | <span id="consent_not_enabled"></span>`consent_not_enabled` | O consentimento não está ativo nesta conta. Ative com `POST /v1/consent/enable`. |
| `400` | <span id="invalid_voice_consent_evidence"></span>`invalid_voice_consent_evidence` | `source` passa de 80 caracteres ou `captured_at` está no futuro. |
| `400` | <span id="invalid_voice_consent_fields"></span>`invalid_voice_consent_fields` | No consentimento de voz faltam `to`, `status`, `source` ou `captured_at`, ou são inválidos. |
| `409` | <span id="opt_in_required"></span>`opt_in_required` | O número exige opt-in e este contato não tem. Registre com `POST /v1/consent`. |
| `409` | <span id="recipient_opted_out"></span>`recipient_opted_out` | O contato pediu para não receber mensagens. Modelos não são enviados. |
| `404` | <span id="voice_sender_not_found"></span>`voice_sender_not_found` | O número de `from` não é um número de Telefonia da sua organização. |

### Idempotência {#idempotency}

| HTTP | Código | Descrição |
| --- | --- | --- |
| `409` | <span id="idempotency_key_expired"></span>`idempotency_key_expired` | O recibo dessa chave expirou (25 horas) e a chave continua usada. Verifique a entrega antes de criar outra operação. |
| `409` | <span id="idempotency_key_reused_with_different_request"></span>`idempotency_key_reused_with_different_request` | A chave foi usada com um corpo diferente. Use uma chave nova para cada operação. |
| `409` | <span id="idempotency_request_in_progress"></span>`idempotency_request_in_progress` | Outra requisição com a mesma chave ainda está em andamento. Tente mais tarde com a mesma chave. |
| `409` | <span id="idempotency_result_unknown"></span>`idempotency_result_unknown` | Não se sabe se a tentativa anterior chegou à Meta. Verifique a entrega antes; não envie outra mensagem automaticamente. |
| `400` | <span id="invalid_idempotency_key"></span>`invalid_idempotency_key` | `Idempotency-Key` deve ter de 1 a 255 caracteres. |

### Envios agendados {#schedule}

| HTTP | Código | Descrição |
| --- | --- | --- |
| `400` | <span id="invalid_scheduled_at"></span>`invalid_scheduled_at` | Use data e hora em ISO 8601 em `at`. |
| `400` | <span id="invalid_scheduled_expires_at"></span>`invalid_scheduled_expires_at` | Informe em `expires_at` uma data e hora em ISO 8601 posterior a `at`, com fuso horário explícito. |
| `400` | <span id="scheduled_at_required_for_expiry"></span>`scheduled_at_required_for_expiry` | Se incluir `expires_at`, informe também `at`. |
| `400` | <span id="scheduled_at_too_soon"></span>`scheduled_at_too_soon` | Escolha um horário pelo menos 30 segundos após o recebimento da solicitação pela API. |
| `409` | <span id="scheduled_message_not_cancellable"></span>`scheduled_message_not_cancellable` | O envio já começou, foi enviado, falhou ou foi cancelado. |
| `404` | <span id="scheduled_message_not_found"></span>`scheduled_message_not_found` | Não há envio agendado com esse ID na sua organização. |
| `422` | <span id="scheduled_mms_not_supported"></span>`scheduled_mms_not_supported` | MMS ainda não pode ser agendado. |
| `422` | <span id="scheduled_sms_not_supported"></span>`scheduled_sms_not_supported` | SMS ainda não pode ser agendado. |

### Recusas da Meta {#meta}

| HTTP | Código | Descrição |
| --- | --- | --- |
| `502` | <span id="meta_flow_create_failed"></span>`meta_flow_create_failed` | A Meta recusou a criação do Flow; `meta` traz o detalhe. |
| `502` | <span id="meta_flow_delete_failed"></span>`meta_flow_delete_failed` | A Meta recusou a exclusão; `meta` traz o detalhe. |
| `502` | <span id="meta_flow_publish_failed"></span>`meta_flow_publish_failed` | A Meta recusou a publicação; `meta` traz o detalhe (por exemplo, erros do JSON). |
| `422` | <span id="meta_flow_send_failed"></span>`meta_flow_send_failed` | A Meta recusou o Flow. Igual a `meta_send_failed`: confira `meta_code`. |
| `422` | <span id="meta_humanized_send_failed"></span>`meta_humanized_send_failed` | A Meta recusou o texto com pausa humana. Igual a `meta_send_failed`. |
| `422` | <span id="meta_reaction_failed"></span>`meta_reaction_failed` | A Meta recusou a reação. Igual a `meta_send_failed`. |
| `422` | <span id="meta_send_failed"></span>`meta_send_failed` | A Meta rejeitou o envio. `meta_code` traz o código da Meta. Não repita um `422`; repita um `429` (respeite `retry_after_seconds`); `502` é temporário. Veja [códigos da Meta](/errors#meta). |

### Outros canais {#channel}

| HTTP | Código | Descrição |
| --- | --- | --- |
| `502` | <span id="channel_media_send_failed"></span>`channel_media_send_failed` | O provedor do canal rejeitou o arquivo ou não respondeu. |
| `502` | <span id="channel_media_upload_send_failed"></span>`channel_media_upload_send_failed` | O arquivo foi guardado, mas o provedor não o aceitou. |
| `502` | <span id="channel_send_failed"></span>`channel_send_failed` | O provedor do canal rejeitou o texto ou não respondeu. |

### E-mail {#email}

| HTTP | Código | Descrição |
| --- | --- | --- |
| `502` | <span id="email_action_failed"></span>`email_action_failed` | O provedor de e-mail recusou a ação. |
| `404` | <span id="email_channel_not_found"></span>`email_channel_not_found` | `from` não é uma caixa conectada à sua organização. |
| `502` | <span id="email_send_failed"></span>`email_send_failed` | O provedor de e-mail recusou o envio ou não respondeu. Confira `GET /v1/senders/{id}/health`. |
| `400` | <span id="invalid_email_action"></span>`invalid_email_action` | `action` deve ser `mark_read`, `mark_unread` ou `archive`, com `message_id`. |
| `400` | <span id="invalid_email_attachments"></span>`invalid_email_attachments` | Algum anexo não tem `filename`, `content_type` ou `content_base64`, o formato não é aceito, ou passam de 10 arquivos ou 20 MB. |

### Webhooks {#webhook}

| HTTP | Código | Descrição |
| --- | --- | --- |
| `400` | <span id="all_events_must_be_selected_alone"></span>`all_events_must_be_selected_alone` | `*` em `events` vai sozinho, sem outros eventos. |
| `400` | <span id="all_providers_must_be_selected_alone"></span>`all_providers_must_be_selected_alone` | `*` em `providers` vai sozinho, sem outros canais. |
| `404` | <span id="history_replay_not_found"></span>`history_replay_not_found` | Não há reenvio com esse ID para esta assinatura. |
| `400` | <span id="invalid_auth_header_name"></span>`invalid_auth_header_name` | `auth_header_name` é inválido ou reservado (`Authorization`, `X-Easyhook-*`). |
| `400` | <span id="invalid_hook_url"></span>`invalid_hook_url` | `url` deve ser HTTPS e pública. |
| `400` | <span id="invalid_max_events"></span>`invalid_max_events` | `max_events` deve estar entre 1 e 100.000. |
| `400` | <span id="invalid_provider"></span>`invalid_provider` | `provider` não é um canal conhecido. |
| `400` | <span id="invalid_replay_type"></span>`invalid_replay_type` | `replay_type` deve ser `history` ou `contacts`. |
| `400` | <span id="invalid_scope_type"></span>`invalid_scope_type` | `scope_type` deve ser `organization`, `waba`, `phone` ou `channel`. |
| `400` | <span id="invalid_webhook_events"></span>`invalid_webhook_events` | Algum evento não existe ou não é compatível com os canais; `invalid` os lista. |
| `400` | <span id="invalid_webhook_scope"></span>`invalid_webhook_scope` | O escopo não existe ou não pôde ser resolvido. Use um valor de `GET /v1/webhooks/options`. |
| `400` | <span id="sync_replay_scope_mismatch"></span>`sync_replay_scope_mismatch` | A assinatura não cobre esse número ou esse tipo de evento. |
| `400` | <span id="webhook_events_required"></span>`webhook_events_required` | `events` não pode ser vazio. |
| `404` | <span id="webhook_not_found"></span>`webhook_not_found` | Não há assinatura com esse ID visível para esta chave. |
| `400` | <span id="webhook_providers_required"></span>`webhook_providers_required` | `providers` não pode ser vazio. |

### Onboarding {#onboarding}

| HTTP | Código | Descrição |
| --- | --- | --- |
| `503` | <span id="channel_oauth_not_configured"></span>`channel_oauth_not_configured` | A autorização desse provedor não está disponível. |
| `400` | <span id="custom_onboarding_message_not_supported"></span>`custom_onboarding_message_not_supported` | `body` não é aceito: o Easyhook sempre envia o próprio texto com o link. |
| `400` | <span id="invalid_expires_in_seconds"></span>`invalid_expires_in_seconds` | `expires_in_seconds` deve estar entre 300 e 3600. |
| `400` | <span id="invalid_language"></span>`invalid_language` | `language` deve ser `es`, `en` ou `pt-BR`. |
| `400` | <span id="invalid_onboarding_completion"></span>`invalid_onboarding_completion` | Os dados da Meta para concluir o cadastro são inválidos. |
| `400` | <span id="invalid_onboarding_provider"></span>`invalid_onboarding_provider` | `provider` não pode ser conectado por uma sessão. |
| `400` | <span id="invalid_return_url"></span>`invalid_return_url` | `return_url` deve ser HTTPS. |
| `400` | <span id="invalid_signup_mode"></span>`invalid_signup_mode` | `signup_mode` deve ser `cloud_api` ou `coexistence`. |
| `409` | <span id="onboarding_session_already_consumed"></span>`onboarding_session_already_consumed` | Outra requisição concluiu a sessão ao mesmo tempo. |
| `409` | <span id="onboarding_session_consumed"></span>`onboarding_session_consumed` | A sessão já foi concluída. Cada sessão funciona uma vez. |
| `410` | <span id="onboarding_session_expired"></span>`onboarding_session_expired` | A sessão venceu. Crie outra. |
| `410` | <span id="onboarding_session_failed"></span>`onboarding_session_failed` | A conexão falhou; `detail` diz por quê. Crie uma sessão nova. |
| `404` | <span id="onboarding_session_not_found"></span>`onboarding_session_not_found` | O token não corresponde a nenhuma sessão. |
| `409` | <span id="onboarding_session_not_pending"></span>`onboarding_session_not_pending` | A sessão não está mais pendente; `status` diz o estado. |
| `400` | <span id="provider_requires_oauth_or_embedded_signup"></span>`provider_requires_oauth_or_embedded_signup` | Esse canal não conecta com `connect`: use `oauth/start` ou `complete`. |

### Live Chat {#livechat}

| HTTP | Código | Descrição |
| --- | --- | --- |
| `400` | <span id="invalid_live_chat_action"></span>`invalid_live_chat_action` | `action`, `client_action_id`, `message_id` ou `emoji` são inválidos para essa ação. |
| `400` | <span id="invalid_live_chat_app_action"></span>`invalid_live_chat_app_action` | A ação para a conversa do app é inválida. |
| `400` | <span id="invalid_live_chat_app_message"></span>`invalid_live_chat_app_message` | A mensagem para a conversa do app é inválida. |
| `400` | <span id="invalid_live_chat_bootstrap"></span>`invalid_live_chat_bootstrap` | Falta `Origin` ou `public_key`, ou a chave pública é inválida. |
| `400` | <span id="invalid_live_chat_conversation"></span>`invalid_live_chat_conversation` | O ID da conversa não está no formato `ehconv_…`. |
| `400` | <span id="invalid_live_chat_conversation_request"></span>`invalid_live_chat_conversation_request` | `kind`, `from` ou `members` são inválidos (um `direct` tem só mais um membro). |
| `400` | <span id="invalid_live_chat_identity"></span>`invalid_live_chat_identity` | `widget_id` ou `external_user_id` faltam ou estão mal formatados. |
| `401` | <span id="invalid_live_chat_identity_token"></span>`invalid_live_chat_identity_token` | O `identity_token` é inválido ou venceu (dura 5 minutos). |
| `401` | <span id="invalid_live_chat_key"></span>`invalid_live_chat_key` | A chave pública não corresponde a um widget ativo. |
| `400` | <span id="invalid_live_chat_message"></span>`invalid_live_chat_message` | Falta `client_message_id`, o texto está vazio ou o arquivo é inválido. |
| `401` | <span id="invalid_live_chat_refresh"></span>`invalid_live_chat_refresh` | O `refresh_token` é inválido, já usado ou vencido. Crie uma sessão nova. |
| `401` | <span id="invalid_live_chat_session"></span>`invalid_live_chat_session` | O token de sessão falta, venceu ou foi substituído. [Renove a sessão](/reference/live-chat#refresh-session). |
| `403` | <span id="live_chat_app_forbidden"></span>`live_chat_app_forbidden` | O usuário da sessão não é membro dessa conversa. |
| `404` | <span id="live_chat_app_message_not_found"></span>`live_chat_app_message_not_found` | A mensagem não existe nessa conversa. |
| `404` | <span id="live_chat_message_not_found"></span>`live_chat_message_not_found` | A mensagem não existe na conversa do visitante. |
| `403` | <span id="live_chat_origin_not_allowed"></span>`live_chat_origin_not_allowed` | O `Origin` não está na lista do widget ou não é o da sessão. |
| `429` | <span id="live_chat_rate_limit_exceeded"></span>`live_chat_rate_limit_exceeded` | Requisições demais. Espere `Retry-After` segundos. |
| `404` | <span id="live_chat_widget_not_found"></span>`live_chat_widget_not_found` | Não há widget ativo com esse `widget_id` na sua organização. |
| `400` | <span id="turnstile_failed"></span>`turnstile_failed` | O Cloudflare Turnstile recusou o token. Peça um novo no navegador. |

### Telefonia {#telephony}

| HTTP | Código | Descrição |
| --- | --- | --- |
| `409` | <span id="action_managed_by_provider_webrtc_sdk"></span>`action_managed_by_provider_webrtc_sdk` | Em chamadas telefônicas, aceitar é feito no SDK WebRTC, não pela API. |
| `409` | <span id="call_already_claimed"></span>`call_already_claimed` | Outro ponto de atendimento já assumiu a chamada. |
| `409` | <span id="call_endpoint_has_no_webrtc_credential"></span>`call_endpoint_has_no_webrtc_credential` | Esse ponto de atendimento não usa WebRTC (por exemplo, `sip`). |
| `404` | <span id="call_endpoint_not_found"></span>`call_endpoint_not_found` | Não há ponto de atendimento com esse ID na sua organização. |
| `409` | <span id="call_not_claimed_by_endpoint"></span>`call_not_claimed_by_endpoint` | Primeiro [assuma a chamada](/reference/telephony#claim-call) com esse `endpoint_id`. |
| `404` | <span id="call_not_found"></span>`call_not_found` | Não há chamada com esse ID na sua organização. |
| `404` | <span id="call_or_endpoint_not_found"></span>`call_or_endpoint_not_found` | A chamada ou o ponto de atendimento não existem na sua organização. |
| `404` | <span id="call_routing_number_not_found"></span>`call_routing_number_not_found` | Esse número de Telefonia não é da sua organização. |
| `409` | <span id="call_signaling_not_available"></span>`call_signaling_not_available` | Só chamadas de saída do WhatsApp têm sinalização. |
| `400` | <span id="idempotency_key_required"></span>`idempotency_key_required` | Esta rota exige o cabeçalho `Idempotency-Key`. |
| `401` | <span id="invalid_api_key_or_scope"></span>`invalid_api_key_or_scope` | A chave falta ou não tem `telephony:*` nem `messages:*`; `required_any` diz quais servem. |
| `400` | <span id="invalid_call_endpoint"></span>`invalid_call_endpoint` | Envie exatamente um de `user_id` ou `external_agent_id`. |
| `400` | <span id="invalid_call_permission_query"></span>`invalid_call_permission_query` | Falta `to`. |
| `400` | <span id="invalid_call_permission_request"></span>`invalid_call_permission_request` | Falta `to` ou `body`, ou `body` passa de 1.024 caracteres. |
| `400` | <span id="invalid_call_routing_strategy"></span>`invalid_call_routing_strategy` | `strategy` deve ser `assigned_then_round_robin`, `round_robin` ou `api_only`. |
| `400` | <span id="invalid_country_code"></span>`invalid_country_code` | `country_code` deve ser `US`, `CA` ou `MX` (`allowed_values`). |
| `400` | <span id="invalid_external_phone_strategy"></span>`invalid_external_phone_strategy` | `external_phone_strategy` deve ser `round_robin` ou `random`. |
| `400` | <span id="invalid_inbound_call_destinations"></span>`invalid_inbound_call_destinations` | `destinations` falta, tem mais de 22 ou algum destino é inválido. |
| `400` | <span id="invalid_number_order_fields"></span>`invalid_number_order_fields` | Faltam campos do pedido ou estão mal formatados. |
| `400` | <span id="invalid_number_type"></span>`invalid_number_type` | `number_type` é inválido. |
| `400` | <span id="invalid_or_missing_call_fields"></span>`invalid_or_missing_call_fields` | `from`, `to` ou `max_duration_seconds` faltam ou são inválidos. |
| `400` | <span id="invalid_or_missing_telecom_message_fields"></span>`invalid_or_missing_telecom_message_fields` | `from`, `to` ou `body` faltam ou não estão em E.164 (`+13125550100`). |
| `400` | <span id="invalid_provider_address"></span>`invalid_provider_address` | `provider_address` deve ser `sip:usuario@host`. |
| `400` | <span id="invalid_whatsapp_calling_settings"></span>`invalid_whatsapp_calling_settings` | Algum valor de `status`, `call_icon_visibility` ou `callback_permission_status` é inválido. |
| `400` | <span id="max_duration_seconds_required"></span>`max_duration_seconds_required` | Falta `max_duration_seconds` (30 a 14.400). |
| `400` | <span id="missing_call_id"></span>`missing_call_id` | Falta o ID da chamada na rota. |
| `400` | <span id="provider_address_required"></span>`provider_address_required` | Um ponto `sip` precisa de `provider_address`. |
| `400` | <span id="sdp_answer_required"></span>`sdp_answer_required` | Falta `sdp`. |
| `400` | <span id="sdp_offer_required"></span>`sdp_offer_required` | Uma chamada do WhatsApp precisa de `session.sdp` com a oferta WebRTC. |
| `409` | <span id="telecom_capability_not_available"></span>`telecom_capability_not_available` | O número não tem a capacidade indicada em `required_capability` (por exemplo, `mms`). |
| `400` | <span id="telecom_message_limits_exceeded"></span>`telecom_message_limits_exceeded` | O texto passa de 1.600 caracteres ou há mais de 10 arquivos. |
| `409` | <span id="telecom_messaging_profile_required"></span>`telecom_messaging_profile_required` | Um número com SMS precisa de um perfil de mensagens ativo para esse país. |
| `409` | <span id="telecom_number_no_longer_available"></span>`telecom_number_no_longer_available` | Outra pessoa comprou o número. Busque outro. |
| `404` | <span id="telecom_number_not_found"></span>`telecom_number_not_found` | Esse número de Telefonia não é da sua organização. |
| `409` | <span id="telecom_number_pricing_unavailable"></span>`telecom_number_pricing_unavailable` | Não há preço para esse número agora. Busque de novo. |
| `409` | <span id="telecom_order_already_finalized"></span>`telecom_order_already_finalized` | Esse pedido já terminou com a mesma `Idempotency-Key`. |
| `409` | <span id="telecom_price_changed"></span>`telecom_price_changed` | O preço mudou desde a busca. A resposta traz os preços atuais; nada foi cobrado. |
| `503` | <span id="telecom_provider_not_configured"></span>`telecom_provider_not_configured` | A telefonia não está disponível no momento. |
| `409` | <span id="telecom_regulatory_requirements_required"></span>`telecom_regulatory_requirements_required` | O país exige documentos regulatórios antes da compra. Complete no portal. |
| `409` | <span id="telecom_request_already_finalized"></span>`telecom_request_already_finalized` | Essa operação já foi encerrada com a mesma `Idempotency-Key`. |
| `400` | <span id="unsupported_call_handler"></span>`unsupported_call_handler` | `handler` deve ser `human` ou `ai`, e `ai` só funciona com `channel: "phone"`. |
| `409` | <span id="voice_ai_consent_required"></span>`voice_ai_consent_required` | Não há opt-in de voz para esse número e destino. Registre com `POST /v1/consent` e `channel: "voice"`. |
| `409` | <span id="voice_ai_contact_opted_out"></span>`voice_ai_contact_opted_out` | O contato pediu para não receber chamadas com IA. |
| `409` | <span id="voice_ai_endpoint_unavailable"></span>`voice_ai_endpoint_unavailable` | O agente de voz não está disponível agora. |
| `409` | <span id="voice_ai_not_configured_for_number"></span>`voice_ai_not_configured_for_number` | O número não tem agente de voz configurado. |
| `409` | <span id="voice_ai_outbound_agent_not_configured"></span>`voice_ai_outbound_agent_not_configured` | O número não tem agente de voz de saída. Configure no portal. |
| `429` | <span id="voice_ai_outreach_daily_limit"></span>`voice_ai_outreach_daily_limit` | Já houve três chamadas com IA para esse contato em 24 horas. |
| `429` | <span id="voice_ai_outreach_too_soon"></span>`voice_ai_outreach_too_soon` | Já houve uma chamada com IA para esse contato na última hora. |
| `409` | <span id="voice_ai_phone_channel_required"></span>`voice_ai_phone_channel_required` | Chamadas com IA só saem por telefone, não pelo WhatsApp. |
| `400` | <span id="webrtc_endpoint_required"></span>`webrtc_endpoint_required` | Uma chamada telefônica humana precisa de `endpoint_id` de um ponto WebRTC. |
| `422` | <span id="whatsapp_call_create_failed"></span>`whatsapp_call_create_failed` | A Meta recusou a chamada; `meta` traz o detalhe (por exemplo, falta de permissão do contato). |
| `422` | <span id="whatsapp_call_permission_lookup_failed"></span>`whatsapp_call_permission_lookup_failed` | A Meta não devolveu a permissão; `meta` traz o detalhe. |
| `422` | <span id="whatsapp_call_permission_request_failed"></span>`whatsapp_call_permission_request_failed` | A Meta recusou o pedido (por exemplo, limite de envios); `meta` traz o detalhe. Não é cobrado. |
| `400` | <span id="whatsapp_call_routing_external_phone_unsupported"></span>`whatsapp_call_routing_external_phone_unsupported` | Chamadas do WhatsApp não podem ser desviadas para um telefone externo. |
| `409` | <span id="whatsapp_call_sdp_answer_mismatch"></span>`whatsapp_call_sdp_answer_mismatch` | `accept` deve usar o mesmo SDP do `pre-accept`. |
| `502` | <span id="whatsapp_calling_settings_failed"></span>`whatsapp_calling_settings_failed` | A Meta recusou a mudança; `meta` traz o detalhe. |
| `404` | <span id="whatsapp_phone_not_found"></span>`whatsapp_phone_not_found` | Esse número de WhatsApp não é da sua organização. |

### Falhas temporárias {#temporary}

| HTTP | Código | Descrição |
| --- | --- | --- |
| `503` | <span id="call_lifecycle_scheduler_not_configured"></span>`call_lifecycle_scheduler_not_configured` | Esse serviço não está disponível agora e nada foi executado. Tente mais tarde. |
| `502` | <span id="call_routing_update_failed"></span>`call_routing_update_failed` | O Easyhook ou o provedor não conseguiu concluir a operação. Tente de novo com espera; se repetir, compartilhe o `request_id` com o suporte. |
| `502` | <span id="channel_oauth_start_failed"></span>`channel_oauth_start_failed` | O Easyhook ou o provedor não conseguiu concluir a operação. Tente de novo com espera; se repetir, compartilhe o `request_id` com o suporte. |
| `502` | <span id="channel_onboarding_failed"></span>`channel_onboarding_failed` | O Easyhook ou o provedor não conseguiu concluir a operação. Tente de novo com espera; se repetir, compartilhe o `request_id` com o suporte. |
| `502` | <span id="channel_onboarding_missing_channel"></span>`channel_onboarding_missing_channel` | O Easyhook ou o provedor não conseguiu concluir a operação. Tente de novo com espera; se repetir, compartilhe o `request_id` com o suporte. |
| `503` | <span id="channel_onboarding_not_configured"></span>`channel_onboarding_not_configured` | Esse serviço não está disponível agora e nada foi executado. Tente mais tarde. |
| `502` | <span id="consent_config_get_failed"></span>`consent_config_get_failed` | O Easyhook ou o provedor não conseguiu concluir a operação. Tente de novo com espera; se repetir, compartilhe o `request_id` com o suporte. |
| `502` | <span id="consent_config_update_failed"></span>`consent_config_update_failed` | O Easyhook ou o provedor não conseguiu concluir a operação. Tente de novo com espera; se repetir, compartilhe o `request_id` com o suporte. |
| `502` | <span id="consent_record_failed"></span>`consent_record_failed` | O Easyhook ou o provedor não conseguiu concluir a operação. Tente de novo com espera; se repetir, compartilhe o `request_id` com o suporte. |
| `502` | <span id="consent_status_get_failed"></span>`consent_status_get_failed` | O Easyhook ou o provedor não conseguiu concluir a operação. Tente de novo com espera; se repetir, compartilhe o `request_id` com o suporte. |
| `503` | <span id="consent_status_not_configured"></span>`consent_status_not_configured` | Esse serviço não está disponível agora e nada foi executado. Tente mais tarde. |
| `502` | <span id="contact_upsert_failed"></span>`contact_upsert_failed` | O Easyhook ou o provedor não conseguiu concluir a operação. Tente de novo com espera; se repetir, compartilhe o `request_id` com o suporte. |
| `502` | <span id="conversation_list_failed"></span>`conversation_list_failed` | O Easyhook ou o provedor não conseguiu concluir a operação. Tente de novo com espera; se repetir, compartilhe o `request_id` com o suporte. |
| `502` | <span id="conversation_messages_list_failed"></span>`conversation_messages_list_failed` | O Easyhook ou o provedor não conseguiu concluir a operação. Tente de novo com espera; se repetir, compartilhe o `request_id` com o suporte. |
| `502` | <span id="conversation_wait_failed"></span>`conversation_wait_failed` | O Easyhook ou o provedor não conseguiu concluir a operação. Tente de novo com espera; se repetir, compartilhe o `request_id` com o suporte. |
| `503` | <span id="customer_hook_store_not_configured"></span>`customer_hook_store_not_configured` | Esse serviço não está disponível agora e nada foi executado. Tente mais tarde. |
| `502` | <span id="flow_list_failed"></span>`flow_list_failed` | O Easyhook ou o provedor não conseguiu concluir a operação. Tente de novo com espera; se repetir, compartilhe o `request_id` com o suporte. |
| `502` | <span id="flow_submission_list_failed"></span>`flow_submission_list_failed` | O Easyhook ou o provedor não conseguiu concluir a operação. Tente de novo com espera; se repetir, compartilhe o `request_id` com o suporte. |
| `503` | <span id="gmail_oauth_not_configured"></span>`gmail_oauth_not_configured` | Esse serviço não está disponível agora e nada foi executado. Tente mais tarde. |
| `502` | <span id="gmail_send_failed"></span>`gmail_send_failed` | O Easyhook ou o provedor não conseguiu concluir a operação. Tente de novo com espera; se repetir, compartilhe o `request_id` com o suporte. |
| `502` | <span id="history_replay_create_failed"></span>`history_replay_create_failed` | O Easyhook ou o provedor não conseguiu concluir a operação. Tente de novo com espera; se repetir, compartilhe o `request_id` com o suporte. |
| `503` | <span id="history_replay_not_configured"></span>`history_replay_not_configured` | Esse serviço não está disponível agora e nada foi executado. Tente mais tarde. |
| `503` | <span id="live_chat_app_unavailable"></span>`live_chat_app_unavailable` | Esse serviço não está disponível agora e nada foi executado. Tente mais tarde. |
| `503` | <span id="live_chat_identity_signing_not_configured"></span>`live_chat_identity_signing_not_configured` | Esse serviço não está disponível agora e nada foi executado. Tente mais tarde. |
| `503` | <span id="live_chat_media_unavailable"></span>`live_chat_media_unavailable` | Esse serviço não está disponível agora e nada foi executado. Tente mais tarde. |
| `503` | <span id="live_chat_security_not_configured"></span>`live_chat_security_not_configured` | Esse serviço não está disponível agora e nada foi executado. Tente mais tarde. |
| `503` | <span id="live_chat_unavailable"></span>`live_chat_unavailable` | Esse serviço não está disponível agora e nada foi executado. Tente mais tarde. |
| `502` | <span id="media_asset_delete_failed"></span>`media_asset_delete_failed` | O Easyhook ou o provedor não conseguiu concluir a operação. Tente de novo com espera; se repetir, compartilhe o `request_id` com o suporte. |
| `502` | <span id="media_asset_download_failed"></span>`media_asset_download_failed` | O Easyhook ou o provedor não conseguiu concluir a operação. Tente de novo com espera; se repetir, compartilhe o `request_id` com o suporte. |
| `502` | <span id="media_asset_list_failed"></span>`media_asset_list_failed` | O Easyhook ou o provedor não conseguiu concluir a operação. Tente de novo com espera; se repetir, compartilhe o `request_id` com o suporte. |
| `503` | <span id="media_asset_signing_not_available"></span>`media_asset_signing_not_available` | Esse serviço não está disponível agora e nada foi executado. Tente mais tarde. |
| `502` | <span id="media_asset_upload_failed"></span>`media_asset_upload_failed` | O Easyhook ou o provedor não conseguiu concluir a operação. Tente de novo com espera; se repetir, compartilhe o `request_id` com o suporte. |
| `503` | <span id="media_library_not_configured"></span>`media_library_not_configured` | Esse serviço não está disponível agora e nada foi executado. Tente mais tarde. |
| `503` | <span id="meta_app_not_configured"></span>`meta_app_not_configured` | Esse serviço não está disponível agora e nada foi executado. Tente mais tarde. |
| `502` | <span id="onboarding_session_send_failed"></span>`onboarding_session_send_failed` | O Easyhook ou o provedor não conseguiu concluir a operação. Tente de novo com espera; se repetir, compartilhe o `request_id` com o suporte. |
| `503` | <span id="outlook_oauth_not_configured"></span>`outlook_oauth_not_configured` | Esse serviço não está disponível agora e nada foi executado. Tente mais tarde. |
| `502` | <span id="outlook_send_failed"></span>`outlook_send_failed` | O Easyhook ou o provedor não conseguiu concluir a operação. Tente de novo com espera; se repetir, compartilhe o `request_id` com o suporte. |
| `503` | <span id="phone_credential_store_not_configured"></span>`phone_credential_store_not_configured` | Esse serviço não está disponível agora e nada foi executado. Tente mais tarde. |
| `502` | <span id="scheduled_message_cancel_failed"></span>`scheduled_message_cancel_failed` | O Easyhook ou o provedor não conseguiu concluir a operação. Tente de novo com espera; se repetir, compartilhe o `request_id` com o suporte. |
| `502` | <span id="scheduled_message_get_failed"></span>`scheduled_message_get_failed` | O Easyhook ou o provedor não conseguiu concluir a operação. Tente de novo com espera; se repetir, compartilhe o `request_id` com o suporte. |
| `503` | <span id="secret_read_not_configured"></span>`secret_read_not_configured` | Esse serviço não está disponível agora e nada foi executado. Tente mais tarde. |
| `502` | <span id="sender_health_failed"></span>`sender_health_failed` | O Easyhook ou o provedor não conseguiu concluir a operação. Tente de novo com espera; se repetir, compartilhe o `request_id` com o suporte. |
| `502` | <span id="sender_list_failed"></span>`sender_list_failed` | O Easyhook ou o provedor não conseguiu concluir a operação. Tente de novo com espera; se repetir, compartilhe o `request_id` com o suporte. |
| `502` | <span id="telecom_number_list_failed"></span>`telecom_number_list_failed` | O Easyhook ou o provedor não conseguiu concluir a operação. Tente de novo com espera; se repetir, compartilhe o `request_id` com o suporte. |
| `503` | <span id="telecom_pricing_temporarily_unavailable"></span>`telecom_pricing_temporarily_unavailable` | Esse serviço não está disponível agora e nada foi executado. Tente mais tarde. |
| `503` | <span id="telnyx_webrtc_authorization_not_configured"></span>`telnyx_webrtc_authorization_not_configured` | Esse serviço não está disponível agora e nada foi executado. Tente mais tarde. |
| `503` | <span id="template_delete_not_configured"></span>`template_delete_not_configured` | Esse serviço não está disponível agora e nada foi executado. Tente mais tarde. |
| `503` | <span id="template_idempotency_not_configured"></span>`template_idempotency_not_configured` | Esse serviço não está disponível agora e nada foi executado. Tente mais tarde. |
| `503` | <span id="template_idempotency_unavailable"></span>`template_idempotency_unavailable` | Esse serviço não está disponível agora e nada foi executado. Tente mais tarde. |
| `502` | <span id="template_list_failed"></span>`template_list_failed` | O Easyhook ou o provedor não conseguiu concluir a operação. Tente de novo com espera; se repetir, compartilhe o `request_id` com o suporte. |
| `502` | <span id="voice_consent_record_failed"></span>`voice_consent_record_failed` | O Easyhook ou o provedor não conseguiu concluir a operação. Tente de novo com espera; se repetir, compartilhe o `request_id` com o suporte. |
| `503` | <span id="voice_provider_not_configured"></span>`voice_provider_not_configured` | Esse serviço não está disponível agora e nada foi executado. Tente mais tarde. |
| `502` | <span id="wallet_settlement_failed"></span>`wallet_settlement_failed` | O Easyhook ou o provedor não conseguiu concluir a operação. Tente de novo com espera; se repetir, compartilhe o `request_id` com o suporte. |
| `502` | <span id="webhook_create_failed"></span>`webhook_create_failed` | O Easyhook ou o provedor não conseguiu concluir a operação. Tente de novo com espera; se repetir, compartilhe o `request_id` com o suporte. |
| `502` | <span id="webhook_delete_failed"></span>`webhook_delete_failed` | O Easyhook ou o provedor não conseguiu concluir a operação. Tente de novo com espera; se repetir, compartilhe o `request_id` com o suporte. |
| `502` | <span id="webhook_get_failed"></span>`webhook_get_failed` | O Easyhook ou o provedor não conseguiu concluir a operação. Tente de novo com espera; se repetir, compartilhe o `request_id` com o suporte. |
| `502` | <span id="webhook_list_failed"></span>`webhook_list_failed` | O Easyhook ou o provedor não conseguiu concluir a operação. Tente de novo com espera; se repetir, compartilhe o `request_id` com o suporte. |
| `502` | <span id="webhook_options_failed"></span>`webhook_options_failed` | O Easyhook ou o provedor não conseguiu concluir a operação. Tente de novo com espera; se repetir, compartilhe o `request_id` com o suporte. |
| `502` | <span id="webhook_pause_failed"></span>`webhook_pause_failed` | O Easyhook ou o provedor não conseguiu concluir a operação. Tente de novo com espera; se repetir, compartilhe o `request_id` com o suporte. |
| `502` | <span id="webhook_replay_failed"></span>`webhook_replay_failed` | O Easyhook ou o provedor não conseguiu concluir a operação. Tente de novo com espera; se repetir, compartilhe o `request_id` com o suporte. |
| `503` | <span id="webhook_replay_not_configured"></span>`webhook_replay_not_configured` | Esse serviço não está disponível agora e nada foi executado. Tente mais tarde. |
| `502` | <span id="webhook_resume_failed"></span>`webhook_resume_failed` | O Easyhook ou o provedor não conseguiu concluir a operação. Tente de novo com espera; se repetir, compartilhe o `request_id` com o suporte. |
| `502` | <span id="webhook_update_failed"></span>`webhook_update_failed` | O Easyhook ou o provedor não conseguiu concluir a operação. Tente de novo com espera; se repetir, compartilhe o `request_id` com o suporte. |
| `502` | <span id="whatsapp_call_control_failed"></span>`whatsapp_call_control_failed` | O Easyhook ou o provedor não conseguiu concluir a operação. Tente de novo com espera; se repetir, compartilhe o `request_id` com o suporte. |
| `503` | <span id="whatsapp_calling_not_configured"></span>`whatsapp_calling_not_configured` | Esse serviço não está disponível agora e nada foi executado. Tente mais tarde. |
| `503` | <span id="whatsapp_disconnect_not_configured"></span>`whatsapp_disconnect_not_configured` | Esse serviço não está disponível agora e nada foi executado. Tente mais tarde. |
| `503` | <span id="whatsapp_store_not_configured"></span>`whatsapp_store_not_configured` | Esse serviço não está disponível agora e nada foi executado. Tente mais tarde. |

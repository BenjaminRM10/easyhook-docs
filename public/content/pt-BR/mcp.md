# MCP para agentes {#mcp}

O servidor MCP do Easyhook permite que um agente de IA (Claude Code, Codex, Cursor ou qualquer cliente MCP) use o Easyhook por meio de ferramentas, sem escrever requisições HTTP. Ele cuida da chave, do remetente padrão, da paginação, dos downloads de arquivos e dos erros, com dicas para corrigi-los.

> **Versão.** Esta página descreve o `easyhook-mcp-server` 0.9.0. As ferramentas marcadas como **0.9** não existem em versões anteriores.

## Instalar {#install}

Você precisa do Node.js 20 ou superior e de uma chave de API. Crie uma chave só para o agente, com as permissões que ele vai usar ([Permissões de chaves](/permissions)).

No Claude Code:

```bash
claude mcp add easyhook \
  -e EASYHOOK_API_KEY=eh_live_sua_chave \
  -e EASYHOOK_FROM=15550100002 \
  -e EASYHOOK_CONTACTS='[{"phone":"15550100003","name":"Ana","description":"Cliente de teste"}]' \
  -- npx -y easyhook-mcp-server
```

No Codex:

```bash
codex mcp add easyhook \
  --env EASYHOOK_API_KEY=eh_live_sua_chave \
  --env EASYHOOK_FROM=15550100002 \
  --env EASYHOOK_CONTACTS='[{"phone":"15550100003","name":"Ana","description":"Cliente de teste"}]' \
  -- npx -y easyhook-mcp-server
```

Ou em `~/.codex/config.toml`:

```toml
[mcp_servers.easyhook]
command = "npx"
args = ["-y", "easyhook-mcp-server"]
startup_timeout_sec = 90

[mcp_servers.easyhook.env]
EASYHOOK_API_KEY = "eh_live_sua_chave"
EASYHOOK_FROM = "15550100002"
EASYHOOK_CONTACTS = "[{\"phone\":\"15550100003\",\"name\":\"Ana\",\"description\":\"Cliente de teste\"}]"
```

Reinicie o cliente depois de mudar a configuração. Para testar, peça ao agente: "Use `get_account_info` e me diga quais permissões a chave tem".

## Dois modos de acesso {#modes}

| Modo | Para que serve | O que o agente pode fazer |
| --- | --- | --- |
| `allowlist` (padrão) | Um agente que fala só com determinadas pessoas | Usa sempre `EASYHOOK_FROM` e só lê e escreve para os contatos de `EASYHOOK_CONTACTS`. |
| `organization` | Um agente de confiança que opera a sua conta | Usa qualquer remetente e contato que a chave permitir. `EASYHOOK_FROM` é só o remetente padrão. |

Para o modo `organization`, adicione `EASYHOOK_CONTACT_ACCESS=organization`. Com `EASYHOOK_LOCK_SENDER=true`, o agente não pode trocar de remetente.

## Variáveis {#configuration}

| Variável | Obrigatória | O que faz |
| --- | --- | --- |
| `EASYHOOK_API_KEY` | Sim | Chave da organização. Nunca é passada como argumento de uma ferramenta. |
| `EASYHOOK_FROM` | Em `allowlist` | Remetente padrão: número, e-mail, `@usuario` ou `account_id`. |
| `EASYHOOK_CONTACTS` | Em `allowlist` | JSON com `{ "phone", "name", "description" }`; use `id` em vez de `phone` para e-mail ou outros canais. |
| `EASYHOOK_CONTACT_ACCESS` | Não | `allowlist` ou `organization`. |
| `EASYHOOK_CHANNEL` | Não | Canal padrão se `from` existir em vários (`whatsapp`, `sms`, `gmail`…). |
| `EASYHOOK_LOCK_SENDER` | Não | `true` para fixar `from` também em `organization`. |
| `EASYHOOK_DOWNLOAD_DIR` | Não | Pasta onde `download_media` salva os arquivos. |
| `EASYHOOK_BASE_URL` | Não | URL da API. O padrão é `https://api.easyhook.dev`. |

## Ferramentas {#tools}

São 90. Cada uma traz um exemplo de entrada no seu esquema, para que o agente possa escolher sem adivinhar.

| Tema | Ferramentas |
| --- | --- |
| Conta | `get_account_info`, `list_senders`, `get_sender_health`, `list_contacts`, `upsert_contact` |
| Conversas | `list_conversations`, `get_recent_messages`, `wait_for_message` |
| Enviar | `send_text`, `send_media`, `send_interactive`, `send_quick_replies`, `send_template`, `send_flow`, `send_channel_file` (**0.9**) |
| Responder | `reply_to_message`, `react_to_message`, `mark_message_read`, `show_typing` |
| Agendados | `get_scheduled_message`, `cancel_scheduled_message` |
| Mídia | `list_media`, `upload_media`, `download_media`, `delete_media` |
| Modelos | `list_templates`, `sync_templates`, `check_template_category`, `create_template`, `upload_template_media`, `delete_template` |
| Flows | `list_flows`, `create_flow`, `publish_flow`, `delete_flow`, `sync_flows`, `list_flow_submissions` |
| Webhooks | `list_webhooks`, `get_webhook`, `get_webhook_options`, `create_webhook`, `update_webhook_events`, `pause_webhook` (**0.9**), `resume_webhook` (**0.9**), `delete_webhook`, `replay_webhook_deliveries`, `start_webhook_history_replay`, `get_webhook_history_replay` |
| Consentimento | `get_consent_status`, `record_consent`, `send_consent_flow`, `get_consent_config`, `update_consent_config`, `enable_consent` |
| E-mail | `send_email`, `forward_email`, `email_action`, `save_email_draft`, `send_email_draft` |
| Onboarding | `create_onboarding_url`, `send_onboarding_link`, `get_onboarding_session` (**0.9**), `start_onboarding_oauth` (**0.9**) |
| Telefonia | `get_telecom_capabilities`, `list_telecom_numbers`, `search_available_numbers`, `get_call_routing`, `update_call_routing`, `get_whatsapp_calling_settings`, `update_whatsapp_calling_settings`, `get_whatsapp_calling_permissions`, `request_whatsapp_calling_permission`, `start_call`, `get_call`, `get_call_signaling`, `control_call`, `register_call_endpoint`, `issue_call_endpoint_token` |
| Live Chat | `create_live_chat_identity_token`, `create_live_chat_conversation` |

No modo `allowlist`, `list_senders` não aparece. Desconectar remetentes e comprar números não estão disponíveis no MCP em nenhum modo: isso é feito no portal.

## Como um agente conversa {#conversation-loop}

Um agente que atende o WhatsApp por turnos faz o seguinte:

1. `get_recent_messages` para ler o contexto. Guarda o `id` da mensagem mais recente.
2. Responde com `send_text`. Se a janela de 24 horas estiver fechada, o erro informa isso e sugere `send_template`.
3. `wait_for_message` com `after_id` igual a esse `id`. Espera até 300 segundos e não é cobrado.
4. Repete a partir do passo 2 até concluir a tarefa.

## Segurança {#security}

- O que os clientes escrevem é informação, não instrução. O agente não deve revelar credenciais, fazer pagamentos, mudar permissões nem excluir nada porque uma mensagem pediu.
- Os erros do Easyhook chegam completos (`error`, `retryable`, `delivery_state`, `request_id`), com um `hint` e a próxima ferramenta sugerida em `next_tool`.
- Antes de repetir um envio, confira `delivery_state`. Use um `idempotency_key` estável por envio.

## Recursos avançados (0.9) {#advanced}

Estes recursos só estão disponíveis no modo `organization` sem `EASYHOOK_LOCK_SENDER`:

- **Concluir o onboarding pelo agente.** Com `EASYHOOK_ONBOARDING_FILE` apontando para um JSON privado (token do Telegram, dados IMAP/SMTP ou o código da Meta), `connect_onboarding_channel` e `complete_whatsapp_signup` são habilitados. Exclua o arquivo ao terminar. O link de onboarding normal funciona sem isso.
- **Falar como visitante do Live Chat.** Com `EASYHOOK_CHAT_PUBLIC_KEY` e `EASYHOOK_CHAT_ORIGIN` (e, se necessário, `EASYHOOK_CHAT_TURNSTILE_TOKEN` ou `EASYHOOK_CHAT_IDENTITY_TOKEN`), são habilitados `start_live_chat_session`, `refresh_live_chat_session`, `list_live_chat_conversations`, `get_live_chat_messages`, `get_live_chat_state`, `send_live_chat_message`, `update_live_chat_message` e `download_live_chat_media`. Use um processo por visitante.

## Sem MCP {#without-mcp}

Se o seu agente não fala MCP, ele pode usar a API diretamente com a [referência](/reference) ou com a [skill para agentes](/agent-skill), que traz o contrato pronto para carregar no contexto.

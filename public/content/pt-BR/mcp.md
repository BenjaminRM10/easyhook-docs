# MCP para agentes {#mcp}

O servidor MCP do Easyhook permite que um agente de IA (Claude Code, Codex, Cursor ou qualquer cliente MCP) use o Easyhook com ferramentas, sem escrever solicitações HTTP. Cuida da chave, remetente padrão, paginação, downloads de arquivos e erros com dicas para corrigi-los.

> **Versión.** Esta página describe `easyhook-mcp-server` 0.9.0. Las herramientas marcadas como **0.9** no existen en versiones anteriores.

## Instalar {#install}

Você precisa do Node.js 20 ou superior e de uma chave de API. Crie uma chave apenas para o agente, com as permissões que ele utilizará ([Key Permissions](/permissions)).

No Código Claude:

```bash
claude mcp add easyhook \
  -e EASYHOOK_API_KEY=eh_live_tu_llave \
  -e EASYHOOK_FROM=15550100002 \
  -e EASYHOOK_CONTACTS='[{"phone":"15550100003","name":"Ana","description":"Clienta de prueba"}]' \
  -- npx -y easyhook-mcp-server
```

No Códice:

```bash
codex mcp add easyhook \
  --env EASYHOOK_API_KEY=eh_live_tu_llave \
  --env EASYHOOK_FROM=15550100002 \
  --env EASYHOOK_CONTACTS='[{"phone":"15550100003","name":"Ana","description":"Clienta de prueba"}]' \
  -- npx -y easyhook-mcp-server
```

O en `~/.codex/config.toml`:

```toml
[mcp_servers.easyhook]
command = "npx"
args = ["-y", "easyhook-mcp-server"]
startup_timeout_sec = 90

[mcp_servers.easyhook.env]
EASYHOOK_API_KEY = "eh_live_tu_llave"
EASYHOOK_FROM = "15550100002"
EASYHOOK_CONTACTS = "[{\"phone\":\"15550100003\",\"name\":\"Ana\",\"description\":\"Clienta de prueba\"}]"
```

Reinicia el cliente después de cambiar la configuración. Para probar, pídele al agente: "Usa `get_account_info` y dime qué permisos tiene la llave".

## Dois modos de acesso {#modes}

| Modo | Para qué | Qué puede hacer el agente |
| --- | --- | --- |
| `allowlist` (por defecto) | Un agente que habla solo con ciertas personas | Usa siempre `EASYHOOK_FROM` y solo lee y escribe a los contactos de `EASYHOOK_CONTACTS`. |
| `organization` | Un agente de confianza que opera tu cuenta | Usa cualquier remitente y contacto que permita la llave. `EASYHOOK_FROM` es solo el remitente por defecto. |

Para el modo `organization` agrega `EASYHOOK_CONTACT_ACCESS=organization`. Con `EASYHOOK_LOCK_SENDER=true` el agente no puede cambiar de remitente.

## Variáveis {#configuration}

| Variable | Obligatoria | Qué hace |
| --- | --- | --- |
| `EASYHOOK_API_KEY` | Sí | Llave de la organización. Nunca se pasa como argumento de una herramienta. |
| `EASYHOOK_FROM` | En `allowlist` | Remitente por defecto: número, correo, `@usuario` o `account_id`. |
| `EASYHOOK_CONTACTS` | En `allowlist` | JSON con `{ "phone", "name", "description" }`; usa `id` en vez de `phone` para correo u otros canales. |
| `EASYHOOK_CONTACT_ACCESS` | No | `allowlist` u `organization`. |
| `EASYHOOK_CHANNEL` | No | Canal por defecto si `from` existe en varios (`whatsapp`, `sms`, `gmail`…). |
| `EASYHOOK_LOCK_SENDER` | No | `true` para fijar `from` también en `organization`. |
| `EASYHOOK_DOWNLOAD_DIR` | No | Carpeta donde `download_media` guarda archivos. |
| `EASYHOOK_BASE_URL` | No | URL de la API. Por defecto `https://api.easyhook.dev`. |

## Ferramentas {#tools}

Existem 90 deles. Cada um traz um exemplo de entrada em seu esquema, para que o agente possa escolher sem adivinhar.

| Tema | Herramientas |
| --- | --- |
| Cuenta | `get_account_info`, `list_senders`, `get_sender_health`, `list_contacts`, `upsert_contact` |
| Conversaciones | `list_conversations`, `get_recent_messages`, `wait_for_message` |
| Enviar | `send_text`, `send_media`, `send_interactive`, `send_quick_replies`, `send_template`, `send_flow`, `send_channel_file` (**0.9**) |
| Responder | `reply_to_message`, `react_to_message`, `mark_message_read`, `show_typing` |
| Programados | `get_scheduled_message`, `cancel_scheduled_message` |
| Medios | `list_media`, `upload_media`, `download_media`, `delete_media` |
| Plantillas | `list_templates`, `sync_templates`, `check_template_category`, `create_template`, `upload_template_media`, `delete_template` |
| Flows | `list_flows`, `create_flow`, `publish_flow`, `delete_flow`, `sync_flows`, `list_flow_submissions` |
| Webhooks | `list_webhooks`, `get_webhook`, `get_webhook_options`, `create_webhook`, `update_webhook_events`, `pause_webhook` (**0.9**), `resume_webhook` (**0.9**), `delete_webhook`, `replay_webhook_deliveries`, `start_webhook_history_replay`, `get_webhook_history_replay` |
| Consentimiento | `get_consent_status`, `record_consent`, `send_consent_flow`, `get_consent_config`, `update_consent_config`, `enable_consent` |
| Correo | `send_email`, `forward_email`, `email_action`, `save_email_draft`, `send_email_draft` |
| Onboarding | `create_onboarding_url`, `send_onboarding_link`, `get_onboarding_session` (**0.9**), `start_onboarding_oauth` (**0.9**) |
| Telefonía | `get_telecom_capabilities`, `list_telecom_numbers`, `search_available_numbers`, `get_call_routing`, `update_call_routing`, `get_whatsapp_calling_settings`, `update_whatsapp_calling_settings`, `get_whatsapp_calling_permissions`, `request_whatsapp_calling_permission`, `start_call`, `get_call`, `get_call_signaling`, `control_call`, `register_call_endpoint`, `issue_call_endpoint_token` |
| Live Chat | `create_live_chat_identity_token`, `create_live_chat_conversation` |

En modo `allowlist`, `list_senders` no aparece. Desconectar remitentes y comprar números no están en el MCP en ningún modo: se hacen en el portal.

## Como um agente conversa {#conversation-loop}

Um agente que atende WhatsApp em turnos faz o seguinte:

1. `get_recent_messages` para leer el contexto. Guarda el `id` del mensaje más nuevo.
2. Responde con `send_text`. Si la ventana de 24 horas está cerrada, el error lo dice y propone `send_template`.
3. `wait_for_message` con `after_id` igual a ese `id`. Espera hasta 300 segundos y no se cobra.
4. Repita a partir do passo 2 até finalizar a tarefa.

## Segurança {#security}

- O que os clientes escrevem são informações, não instruções. O agente não deve revelar credenciais, pagar, alterar permissões ou excluir nada porque uma mensagem solicita.
- Los errores de Easyhook llegan completos (`error`, `retryable`, `delivery_state`, `request_id`) más un `hint` y la herramienta siguiente sugerida en `next_tool`.
- Antes de repetir un envío, revisa `delivery_state`. Usa un `idempotency_key` estable por envío.

## Recursos avançados (0.9) {#advanced}

Estas funciones solo están en modo `organization` sin `EASYHOOK_LOCK_SENDER`:

- **Completar onboarding desde el agente.** Con `EASYHOOK_ONBOARDING_FILE` apuntando a un JSON privado (token de Telegram, datos IMAP/SMTP o el código de Meta), se habilitan `connect_onboarding_channel` y `complete_whatsapp_signup`. Borra el archivo al terminar. El enlace normal de onboarding funciona sin esto.
- **Hablar como visitante de Live Chat.** Con `EASYHOOK_CHAT_PUBLIC_KEY` y `EASYHOOK_CHAT_ORIGIN` (y, si hace falta, `EASYHOOK_CHAT_TURNSTILE_TOKEN` o `EASYHOOK_CHAT_IDENTITY_TOKEN`) se habilitan `start_live_chat_session`, `refresh_live_chat_session`, `list_live_chat_conversations`, `get_live_chat_messages`, `get_live_chat_state`, `send_live_chat_message`, `update_live_chat_message` y `download_live_chat_media`. Usa un proceso por visitante.

## Sem MCP {#without-mcp}

Caso seu agente não fale MCP, você pode usar a API diretamente com a [referência](/reference) ou com a [habilidade para agentes](/agent-skill), que deixa o contrato pronto para carregar no contexto.

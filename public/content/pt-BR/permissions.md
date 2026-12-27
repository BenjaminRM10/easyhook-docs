# Permissões de chaves {#permissions}

Cada chave tem permissões por área e pode ser limitada a alguns remetentes. Configure no portal, em **API**, ao criar ou editar a chave; editar não muda o segredo. Dê a cada integração só o que ela usa: uma chave que lê conversas não precisa de `messages:write`.

## Permissões {#scopes}

| Permissão | Permite |
| --- | --- |
| `messages:read` | Ler conversas, envios agendados e consentimento. |
| `messages:write` | Enviar mensagens, modelos, Flows e e-mail. Agendar e cancelar envios. Registrar consentimento e contatos. |
| `templates:read` | Listar modelos. |
| `templates:write` | Criar, sincronizar, revisar e apagar modelos. |
| `media:read` | Listar e baixar arquivos, incluindo os que seus clientes enviam. |
| `media:write` | Enviar e apagar arquivos da biblioteca. |
| `flows:read` | Listar Flows e respostas; ler a configuração de consentimento. |
| `flows:write` | Criar, publicar e apagar Flows; ativar e configurar o consentimento. |
| `webhooks:read` | Listar assinaturas e opções. |
| `webhooks:write` | Criar, alterar, pausar, apagar e reenviar assinaturas. |
| `onboarding:write` | Criar sessões de onboarding e desconectar remetentes. |
| `telephony:read` | Consultar números, chamadas e configuração de chamadas. |
| `telephony:write` | Comprar números, ligar, enviar SMS e configurar chamadas. |

Chaves criadas antes de uma permissão existir mantêm o acesso anterior até alguém editá-las. Por exemplo, uma chave antiga com `messages:write` pode ler conversas do WhatsApp. Ao editar, marque todas as permissões necessárias.

## Limitar uma chave a alguns remetentes {#senders}

Ao criar ou editar a chave em **API**, em **Remetentes** clique em **Escolher** e marque números de WhatsApp ou canais. Uma chave limitada:

- Só envia, lê e recebe webhooks desses remetentes. Qualquer outro responde `403 sender_not_allowed` antes de cobrar.
- Não pode criar sessões de onboarding.
- Pode usar modelos e Flows compartilhados da conta do WhatsApp Business, mas para alterá-los precisa de todos os números ativos dessa conta.

`GET /v1/me` mostra a restrição em `allowed_numbers` e `allowed_channel_ids`. Se as duas listas estiverem vazias ou ausentes, a chave pode usar todos os remetentes, incluindo os que você conectar depois.

## Quando falta uma permissão {#missing}

A maioria das rotas responde `403 missing_required_scope` com `required_scopes`. As de Telefonia respondem `401 invalid_api_key_or_scope`, e onboarding e desconectar remetentes respondem `401 missing_required_scope`.

## Permissão por rota {#by-route}

| Permissão | Rota | Operação |
| --- | --- | --- |
| `messages:write` | `POST /v1/messages/text` | [Enviar um texto](/reference/messages#send-text) |
| `messages:write` | `POST /v1/messages/media` | [Enviar mídia](/reference/messages#send-media) |
| `messages:write` | `POST /v1/messages/template` | [Enviar um modelo](/reference/messages#send-template) |
| `messages:write` | `POST /v1/messages/interactive` | [Enviar botões](/reference/messages#send-interactive) |
| `messages:write` | `POST /v1/messages/quick-replies` | [Enviar respostas rápidas](/reference/messages#send-quick-replies) |
| `messages:write` | `POST /v1/messages/flow` | [Enviar um Flow](/reference/messages#send-flow) |
| `messages:write` | `POST /v1/messages/reply` | [Responder citando uma mensagem](/reference/messages#reply) |
| `messages:write` | `POST /v1/messages/reaction` | [Reagir a uma mensagem](/reference/messages#react) |
| `messages:write` | `POST /v1/messages/read` | [Marcar como lida](/reference/messages#mark-read) |
| `messages:write` | `POST /v1/messages/typing` | [Mostrar «digitando…»](/reference/messages#typing) |
| `messages:write` | `POST /v1/messages/humanized-text` | [Enviar um texto com pausa humana](/reference/messages#humanized-text) |
| `messages:write` | `POST /v1/messages/channel/media/upload` | [Enviar um arquivo (Messenger, Instagram)](/reference/messages#send-channel-file) |
| `messages:write` | `POST /v1/messages/channel/media` | [Enviar um arquivo por link (Messenger, Instagram)](/reference/messages#send-channel-media) |
| `messages:write` | `POST /v1/messages/channel/text` | [Enviar texto por canal](/reference/messages#send-channel-text) |
| `messages:write` | `POST /v1/messages/send` | [Enviar (rota antiga)](/reference/messages#send-legacy) |
| `telephony:write` ou `messages:write` | `POST /v1/messages/sms` | [Enviar um SMS](/reference/messages#send-sms) |
| `messages:read` | `GET /v1/conversations` | [Listar conversas](/reference/conversations#list-conversations) |
| `messages:read` | `GET /v1/conversations/{contact}/messages` | [Ler as mensagens com um contato](/reference/conversations#list-messages) |
| `messages:read` | `GET /v1/conversations/{contact}/messages/wait` | [Esperar a próxima mensagem](/reference/conversations#wait-for-message) |
| `media:write` | `POST /v1/media` | [Enviar um arquivo para a biblioteca](/reference/media#upload-media) |
| `media:read` | `GET /v1/media` | [Listar a biblioteca](/reference/media#list-media) |
| `media:read` | `GET /v1/media/{mediaAssetId}/download` | [Baixar um arquivo](/reference/media#download-media) |
| `media:write` | `DELETE /v1/media/{mediaAssetId}` | [Apagar um arquivo](/reference/media#delete-media) |
| `templates:read` | `GET /v1/templates` | [Listar modelos](/reference/templates#list-templates) |
| `templates:write` | `POST /v1/templates/sync` | [Sincronizar com a Meta](/reference/templates#sync-templates) |
| `templates:write` | `POST /v1/templates/classify` | [Verificar a categoria](/reference/templates#classify-template) |
| `templates:write` | `POST /v1/templates` | [Criar um modelo](/reference/templates#create-template) |
| `templates:write` | `POST /v1/templates/media` | [Enviar a mídia do cabeçalho](/reference/templates#upload-template-media) |
| `templates:write` | `POST /v1/templates/delete` | [Apagar um modelo](/reference/templates#delete-template) |
| `flows:read` | `GET /v1/flows` | [Listar Flows](/reference/flows#list-flows) |
| `flows:write` | `POST /v1/flows/sync` | [Sincronizar com a Meta](/reference/flows#sync-flows) |
| `flows:write` | `POST /v1/flows` | [Criar um Flow](/reference/flows#create-flow) |
| `flows:write` | `POST /v1/flows/{flowId}/publish` | [Publicar um Flow](/reference/flows#publish-flow) |
| `flows:write` | `DELETE /v1/flows/{flowId}` | [Apagar um Flow](/reference/flows#delete-flow) |
| `flows:read` | `GET /v1/flows/{flowId}/submissions` | [Listar respostas](/reference/flows#list-flow-submissions) |
| `messages:read` | `GET /v1/scheduled-messages/{scheduledMessageId}` | [Consultar um envio agendado](/reference/scheduled-messages#get-scheduled-message) |
| `messages:write` | `DELETE /v1/scheduled-messages/{scheduledMessageId}` | [Cancelar um envio agendado](/reference/scheduled-messages#cancel-scheduled-message) |
| `webhooks:read` | `GET /v1/webhooks/options` | [Consultar opções](/reference/webhooks#webhook-options) |
| `webhooks:write` | `POST /v1/webhooks` | [Criar uma assinatura](/reference/webhooks#create-webhook) |
| `webhooks:read` | `GET /v1/webhooks` | [Listar assinaturas](/reference/webhooks#list-webhooks) |
| `webhooks:read` | `GET /v1/webhooks/{hookId}` | [Consultar uma assinatura](/reference/webhooks#get-webhook) |
| `webhooks:write` | `PATCH /v1/webhooks/{hookId}` | [Alterar os eventos](/reference/webhooks#update-webhook) |
| `webhooks:write` | `POST /v1/webhooks/{hookId}/pause` | [Pausar uma assinatura](/reference/webhooks#pause-webhook) |
| `webhooks:write` | `POST /v1/webhooks/{hookId}/resume` | [Retomar uma assinatura](/reference/webhooks#resume-webhook) |
| `webhooks:write` | `DELETE /v1/webhooks/{hookId}` | [Apagar uma assinatura](/reference/webhooks#delete-webhook) |
| `webhooks:write` | `POST /v1/webhooks/{hookId}/replay` | [Reenviar entregas com falha](/reference/webhooks#replay-webhook) |
| `webhooks:write` | `POST /v1/webhooks/{hookId}/history-replays` | [Reenviar o histórico](/reference/webhooks#start-history-replay) |
| `webhooks:read` | `GET /v1/webhooks/{hookId}/history-replays/{replayId}` | [Consultar um reenvio de histórico](/reference/webhooks#get-history-replay) |
| `messages:write` ou `telephony:write` | `POST /v1/consent` | [Registrar consentimento](/reference/consent#record-consent) |
| `messages:write` | `POST /v1/consent` | [Pedir consentimento pelo WhatsApp](/reference/consent#send-consent-flow) |
| `messages:read` | `GET /v1/consent/status` | [Consultar o consentimento de um contato](/reference/consent#get-consent-status) |
| `flows:write` | `POST /v1/consent/enable` | [Ativar os Flows de consentimento](/reference/consent#enable-consent) |
| `flows:read` | `GET /v1/consent/config` | [Consultar a configuração](/reference/consent#get-consent-config) |
| `flows:write` | `PATCH /v1/consent/config` | [Alterar a configuração](/reference/consent#update-consent-config) |
| qualquer chave válida | `GET /v1/me` | [Testar a chave](/reference/account#get-me) |
| qualquer chave válida | `GET /v1/senders` | [Listar remetentes](/reference/account#list-senders) |
| qualquer chave válida | `GET /v1/senders/{accountId}/health` | [Consultar a saúde de um remetente](/reference/account#sender-health) |
| `onboarding:write` | `DELETE /v1/senders/{accountId}` | [Desconectar um remetente](/reference/account#disconnect-sender) |
| `messages:write` | `PUT /v1/contacts` | [Salvar o nome de um contato](/reference/account#upsert-contact) |
| `messages:write` | `POST /v1/messages/email` | [Enviar ou responder um e-mail](/reference/email#send-email) |
| `messages:write` | `POST /v1/messages/email/forward` | [Encaminhar um e-mail](/reference/email#forward-email) |
| `messages:write` | `POST /v1/email/actions` | [Marcar ou arquivar um e-mail](/reference/email#email-action) |
| `messages:write` | `POST /v1/email/drafts` | [Criar um rascunho](/reference/email#create-draft) |
| `messages:write` | `PUT /v1/email/drafts/{draftId}` | [Substituir um rascunho](/reference/email#update-draft) |
| `messages:write` | `POST /v1/email/drafts/{draftId}/send` | [Enviar um rascunho](/reference/email#send-draft) |
| `onboarding:write` | `POST /v1/onboarding/sessions` | [Criar uma sessão](/reference/onboarding#create-onboarding-session) |
| `onboarding:write` | `POST /v1/onboarding/sessions/send` | [Criar uma sessão e mandar pelo WhatsApp](/reference/onboarding#send-onboarding-link) |
| token da sessão na URL | `GET /v1/onboarding/sessions/{token}` | [Abrir uma sessão](/reference/onboarding#get-onboarding-session) |
| token da sessão na URL | `POST /v1/onboarding/sessions/{token}/complete` | [Concluir o cadastro do WhatsApp](/reference/onboarding#complete-onboarding) |
| token da sessão na URL | `POST /v1/onboarding/sessions/{token}/connect` | [Conectar um canal direto](/reference/onboarding#connect-onboarding) |
| token da sessão na URL | `POST /v1/onboarding/sessions/{token}/oauth/start` | [Iniciar a autorização](/reference/onboarding#start-onboarding-oauth) |
| `messages:write` | `POST /v1/live-chat/identity-tokens` | [Criar um token de identidade](/reference/live-chat#create-identity-token) |
| `messages:write` | `POST /v1/live-chat/app/conversations` | [Criar uma conversa do app](/reference/live-chat#create-app-conversation) |
| chave pública do widget e `Origin` | `POST /v1/live-chat/sessions` | [Criar uma sessão](/reference/live-chat#create-session) |
| chave pública do widget e `Origin` | `POST /v1/live-chat/sessions/refresh` | [Renovar a sessão](/reference/live-chat#refresh-session) |
| sessão do visitante | `POST /v1/live-chat/sessions/current/messages` | [Enviar uma mensagem (visitante)](/reference/live-chat#session-send-message) |
| sessão do visitante | `GET /v1/live-chat/sessions/current/messages` | [Ler mensagens (visitante)](/reference/live-chat#session-list-messages) |
| sessão do visitante | `POST /v1/live-chat/sessions/current/actions` | [Editar, apagar, reagir, ler ou digitar (visitante)](/reference/live-chat#session-action) |
| sessão do visitante | `GET /v1/live-chat/sessions/current/state` | [Ler o estado (visitante)](/reference/live-chat#session-state) |
| sessão do visitante | `GET /v1/live-chat/sessions/current/media/{mediaAssetId}` | [Baixar um arquivo (visitante)](/reference/live-chat#session-media) |
| sessão do visitante | `GET /v1/live-chat/sessions/current/conversations` | [Listar conversas (usuário do app)](/reference/live-chat#session-list-conversations) |
| sessão do visitante | `GET /v1/live-chat/sessions/current/conversations/{conversationId}/messages` | [Ler mensagens de uma conversa (usuário do app)](/reference/live-chat#session-conversation-messages) |
| sessão do visitante | `POST /v1/live-chat/sessions/current/conversations/{conversationId}/messages` | [Enviar para uma conversa (usuário do app)](/reference/live-chat#session-conversation-send) |
| sessão do visitante | `POST /v1/live-chat/sessions/current/conversations/{conversationId}/actions` | [Ações em uma conversa (usuário do app)](/reference/live-chat#session-conversation-action) |
| sessão do visitante | `GET /v1/live-chat/sessions/current/conversations/{conversationId}/state` | [Estado de uma conversa (usuário do app)](/reference/live-chat#session-conversation-state) |
| `telephony:read` | `GET /v1/telecom/capabilities` | [Consultar capacidades](/reference/telephony#telecom-capabilities) |
| `telephony:read` | `GET /v1/telecom/numbers` | [Listar seus números](/reference/telephony#list-numbers) |
| `telephony:read` | `GET /v1/telecom/numbers/available` | [Buscar números disponíveis](/reference/telephony#search-numbers) |
| `telephony:write` | `POST /v1/telecom/numbers/orders` | [Comprar um número](/reference/telephony#order-number) |
| `telephony:read` | `GET /v1/call-routing` | [Consultar a distribuição de chamadas](/reference/telephony#get-call-routing) |
| `telephony:write` | `PATCH /v1/call-routing` | [Alterar a distribuição de chamadas](/reference/telephony#update-call-routing) |
| `telephony:read` | `GET /v1/whatsapp/calling/settings` | [Consultar as chamadas do WhatsApp](/reference/telephony#get-whatsapp-calling-settings) |
| `telephony:write` | `PATCH /v1/whatsapp/calling/settings` | [Ativar ou desativar as chamadas do WhatsApp](/reference/telephony#update-whatsapp-calling-settings) |
| `telephony:read` | `GET /v1/whatsapp/calling/permissions` | [Consultar a permissão para ligar](/reference/telephony#get-whatsapp-calling-permission) |
| `telephony:write` | `POST /v1/whatsapp/calling/permissions` | [Pedir permissão para ligar](/reference/telephony#request-whatsapp-calling-permission) |
| `telephony:write` | `POST /v1/call-endpoints` | [Registrar um ponto de atendimento](/reference/telephony#register-call-endpoint) |
| `telephony:write` | `POST /v1/call-endpoints/{endpointId}/token` | [Renovar o token WebRTC](/reference/telephony#issue-call-endpoint-token) |
| `telephony:write` | `POST /v1/calls` | [Iniciar uma chamada](/reference/telephony#start-call) |
| `telephony:read` | `GET /v1/calls/{callId}` | [Consultar uma chamada](/reference/telephony#get-call) |
| `telephony:read` | `GET /v1/calls/{callId}/signaling` | [Ler a sinalização do WhatsApp](/reference/telephony#get-call-signaling) |
| `telephony:write` | `POST /v1/calls/{callId}/actions/claim` | [Assumir uma chamada](/reference/telephony#claim-call) |
| `telephony:write` | `POST /v1/calls/{callId}/actions/pre-accept` | [Pré-aceitar uma chamada do WhatsApp](/reference/telephony#pre-accept-call) |
| `telephony:write` | `POST /v1/calls/{callId}/actions/accept` | [Aceitar uma chamada do WhatsApp](/reference/telephony#accept-call) |
| `telephony:write` | `POST /v1/calls/{callId}/actions/decline` | [Recusar uma chamada](/reference/telephony#decline-call) |
| `telephony:write` | `POST /v1/calls/{callId}/actions/hangup` | [Desligar uma chamada](/reference/telephony#hangup-call) |

# Caixas de e-mail {#mailboxes}

Conecte o Gmail, o Outlook ou qualquer caixa IMAP/SMTP e use-a como mais um canal: os e-mails chegam à Inbox e aos seus webhooks, e você envia, responde e encaminha pela API. As três opções usam exatamente as mesmas rotas, então você pode trocar de provedor sem mexer no seu código.

O e-mail não tem janela de 24 horas: você pode escrever quando quiser, dentro dos limites do seu provedor.

## 1. Conecte a caixa {#connect}

| Provedor | No portal | O que você precisa |
| --- | --- | --- |
| Gmail | **Conectar canais > Gmail** | Entrar na conta do Google e aceitar as permissões. |
| Outlook | **Conectar canais > Outlook** | Entrar na conta da Microsoft. |
| Outro | **Conectar canais > Outro e-mail (IMAP/SMTP)** | Servidores IMAP e SMTP, portas, usuário e senha de app. |

Com IMAP/SMTP, o Easyhook testa as duas conexões antes de salvar e exige TLS ou STARTTLS. Ele só recebe e-mails que chegarem depois da conexão, verificando a cada minuto; a caixa anterior não é importada. Se o seu provedor oferece senhas de app, use uma em vez da sua senha principal.

Ao terminar, o endereço aparece em `GET /v1/senders`. Esse endereço é o seu `from`.

## 2. Envie um e-mail {#send}

```bash
curl -X POST https://api.easyhook.dev/v1/messages/email \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "vendas@example.com",
    "to": "cliente@example.com",
    "subject": "Seu orçamento",
    "body": "Olá, segue em anexo o orçamento que você pediu.",
    "html": "<p>Olá, segue em anexo o <strong>orçamento</strong> que você pediu.</p>"
  }'
```

Se você enviar `body` e `html`, o e-mail leva as duas versões. Para anexar arquivos (até 10, com 20 MB no total), adicione `attachments` com `filename`, `content_type` e `content_base64`.

## 3. Receba e-mails {#receive}

Assine um webhook para `message.*` com `providers: ["gmail"]` (ou `outlook`, `imap_smtp`). Cada e-mail chega assim:

```json
{
  "type": "message.received",
  "channel": "gmail",
  "account": { "id": "vendas@example.com" },
  "contact": { "id": "cliente@example.com", "name": "Ana" },
  "message": {
    "id": "18f3c2a9b7e4d610",
    "type": "text",
    "subject": "Re: Seu orçamento",
    "text": "Obrigada, o frete está incluído?",
    "html": "<p>Obrigada, o frete está incluído?</p>",
    "thread_id": "18f3c2a9b7e4d600",
    "attachments": []
  }
}
```

O `html` vem do remetente: trate-o como não confiável e sanitize-o antes de exibi-lo. Os anexos trazem `media_asset_id` para você [baixá-los](/reference/media#download-media) com uma chave que tenha `media:read`.

## 4. Responda no mesmo fio {#reply}

Use a mesma rota de envio com `reply_to_message_id`, o `message.id` do e-mail recebido. O Easyhook define o assunto, o fio e os cabeçalhos corretos:

```bash
curl -X POST https://api.easyhook.dev/v1/messages/email \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "vendas@example.com",
    "to": "cliente@example.com",
    "subject": "Re: Seu orçamento",
    "body": "Sim, o frete está incluído.",
    "reply_to_message_id": "18f3c2a9b7e4d610"
  }'
```

## Mais operações {#more}

| O que você quer fazer | Rota |
| --- | --- |
| Encaminhar com uma nota | [`POST /v1/messages/email/forward`](/reference/email#forward-email) |
| Marcar como lido, não lido ou arquivar | [`POST /v1/email/actions`](/reference/email#email-action) |
| Deixar um rascunho para alguém revisar | [`POST /v1/email/drafts`](/reference/email#create-draft) |
| Enviar esse rascunho | [`POST /v1/email/drafts/{draft_id}/send`](/reference/email#send-draft) |
| Ler o histórico de um cliente | [`GET /v1/conversations/{contact}/messages`](/reference/conversations#list-messages) com o e-mail codificado para URL (`cliente%40example.com`) |

As ações e os rascunhos acontecem na caixa real: um e-mail arquivado pela API também aparece arquivado no Gmail.

## Agentes de IA e e-mail {#agents}

Um agente pode ler e responder e-mails com o [servidor MCP](/mcp) (`list_conversations`, `get_recent_messages`, `send_email`). Se você quiser que uma pessoa aprove cada resposta, faça o agente criar rascunhos em vez de enviar.

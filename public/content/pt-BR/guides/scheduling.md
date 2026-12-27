# Agendar envios {#scheduling}

Você pode agendar uma mensagem do WhatsApp pelo portal ou [pela API](#schedule). Antes de confirmar, confira o horário de envio e a janela de atendimento do destinatário.

## Pelo portal {#portal}

Proprietários, administradores e desenvolvedores podem agendar e cancelar envios com uma [chave da organização](/permissions) que tenha `messages:write` e acesso ao remetente. Agentes podem consultar os agendamentos.

1. No [portal](https://www.easyhook.dev/portal?section=scheduled), abra **Agendados** e selecione **Programar envio**.
2. Escolha o número de WhatsApp de origem e informe o telefone do destinatário com o código do país.
3. Escolha a data e o horário com pelo menos 30 segundos de antecedência. O portal usa o fuso horário do navegador. Confira o fuso, principalmente se o destinatário estiver em outro fuso. O portal permite iniciar o envio até 15 minutos após o horário escolhido.
4. Escreva uma mensagem de texto, selecione um arquivo da biblioteca ou escolha um modelo aprovado para esse número.
5. Selecione **Revisar envio** e confira o destinatário, o conteúdo e o horário. Para fazer alterações, selecione **Editar**.
6. Informe a chave em **Chave da API** e selecione **Confirmar agendamento**. A mensagem aparecerá em **Próximos**. O portal não salva a chave. As tarifas da API se aplicam.

O texto pode ter até 4.096 caracteres. Imagens, vídeos e documentos aceitam legendas de até 1.024 caracteres. Áudios e figurinhas não aceitam legenda. Se usar um modelo, preencha as variáveis antes de revisar o envio.

Para mudar o horário, abra **Próximos** e selecione **Cancelar envio** enquanto o status for **Agendado**. Informe a chave e selecione **Confirmar cancelamento**. Confira se a mensagem aparece em **Cancelados** antes de criar outra. Quando o status mudar para **Enviando**, não será mais possível cancelar.

Se o envio falhar, abra **Com erro** para ver o motivo. Se tiver acesso a **Registros**, abra os detalhes por meio da própria mensagem. Se perder a conexão ao confirmar, verifique **Próximos** e **Enviados** antes de tentar de novo.

## Pela API {#schedule}

Inclua `at` na solicitação de [texto](/reference/messages#send-text), [mídia](/reference/messages#send-media) ou [modelo](/reference/messages#send-template). Sem `at`, o envio é imediato. Substitua as datas do exemplo por datas futuras.

```bash
curl -X POST https://api.easyhook.dev/v1/messages/template \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Idempotency-Key: lembrete-consulta-311" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "to": "15550100003",
    "template": { "name": "lembrete_consulta", "language": "pt_BR" },
    "parameters": { "body": ["Ana", "domingo, 10 de janeiro, às 9h"] },
    "at": "2027-01-09T09:00:00-06:00",
    "expires_at": "2027-01-09T09:30:00-06:00",
    "client_reference": "consulta-311"
  }'
```

A API responde `202` com o ID do envio:

```json
{
  "ok": true,
  "scheduled": true,
  "scheduled_message": {
    "id": "8d4f2b6a-3e1c-4a7d-9f50-6c2b8e1a0d37",
    "client_reference": "consulta-311",
    "kind": "whatsapp_template",
    "status": "scheduled",
    "scheduled_at": "2027-01-09T15:00:00.000Z",
    "attempt_count": 0
  }
}
```

- `at` — Use data e hora em ISO 8601 com pelo menos 30 segundos de antecedência. Se você omitir o fuso horário, o Easyhook usa UTC. Por exemplo, 09:00 com o deslocamento `-06:00` corresponde a 15:00 UTC.
- `expires_at` define o prazo para iniciar uma tentativa de envio. Inclua o fuso horário e escolha um horário posterior a `at`. O padrão é 15 minutos após `at`. A expiração não cancela mensagens já aceitas pelo provedor.
- `client_reference` é o seu ID. Ele volta nos webhooks do envio.
- `Idempotency-Key` evita agendar duas vezes o mesmo lembrete se você repetir a chamada.

## Texto livre ou modelo {#window}

Para enviar texto livre ou mídia, a janela de atendimento de 24 horas do WhatsApp precisa estar aberta no horário agendado. Se o Easyhook já souber que ela estará fechada, a API retorna `409 scheduled_customer_service_window_closed`. Fora dessa janela, use um [modelo aprovado](/guides/templates) e confira o [consentimento](/guides/consent) do destinatário.

## Consulte e cancele {#manage}

```bash
curl https://api.easyhook.dev/v1/scheduled-messages/8d4f2b6a-3e1c-4a7d-9f50-6c2b8e1a0d37 \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

`status` passa por `scheduled` e `processing` e termina em `sent`, `failed` ou `cancelled`. Depois do envio, `message_id` traz o `wamid` e `provider_status` informa se a mensagem foi entregue ou lida.

Enquanto estiver em `scheduled`, você pode cancelá-lo:

```bash
curl -X DELETE https://api.easyhook.dev/v1/scheduled-messages/8d4f2b6a-3e1c-4a7d-9f50-6c2b8e1a0d37 \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

## Receba avisos por webhook {#webhooks}

Assine `scheduled.*` para saber quando uma mensagem foi criada, cancelada, falhou ou foi aceita pelo provedor. Adicione `status.*` para receber confirmações de entrega e leitura. Use `client_reference` para relacionar os [eventos](/webhooks) aos seus registros.

## Se falhar {#failures}

O Easyhook só tenta de novo quando sabe que a mensagem não foi enviada na tentativa anterior. São no máximo cinco tentativas no total e nenhuma começa depois de `expires_at`. O erro final indica o que fazer.

| Campo | O que significa |
| --- | --- |
| `delivery_state: "not_sent"` | Não chegou. É seguro criar uma nova tentativa se ainda fizer sentido. |
| `delivery_state: "unknown"` | A mensagem pode ter chegado. Verifique a entrega antes de enviar de novo. |
| `fallback_allowed: true` | Um texto livre não saiu porque a janela fechou. Você pode enviar um modelo. |

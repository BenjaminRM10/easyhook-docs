# Agendar envios {#scheduling}

Para mandar um lembrete amanhã às 9h, adicione `at` ao envio. O Easyhook guarda a mensagem e a envia nesse horário. Funciona com texto, arquivos e modelos.

## Agende uma mensagem {#schedule}

```bash
curl -X POST https://api.easyhook.dev/v1/messages/template \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Idempotency-Key: lembrete-consulta-311" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "to": "15550100003",
    "template": { "name": "lembrete_consulta", "language": "pt_BR" },
    "parameters": { "body": ["Ana", "sexta-feira, dia 10, às 9:00"] },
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

- `at` é uma data ISO 8601. Com fuso horário (`-06:00` ou `Z`), ele é respeitado; sem fuso, a data é considerada UTC.
- `expires_at` é o último horário útil. Se por algum motivo não foi possível enviar antes, o envio falha com `scheduled_message_expired` em vez de chegar atrasado. O padrão é `at` + 15 minutos.
- `client_reference` é o seu ID. Ele volta nos webhooks do envio.
- `Idempotency-Key` evita agendar duas vezes o mesmo lembrete se você repetir a chamada.

## Texto livre ou modelo {#window}

Um texto ou arquivo agendado só é enviado se, no horário de `at`, a janela de 24 horas ainda estiver aberta. Se o Easyhook já souber que não estará, responde `409 scheduled_customer_service_window_closed` ao agendar. Para lembretes distantes, use um modelo.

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

Você também pode vê-los e cancelá-los no portal, em **Agendados**.

## Receba avisos por webhook {#webhooks}

Assine `scheduled.*` para saber quando um envio é criado, enviado, falha ou é cancelado, sem precisar consultar. Cada evento traz o seu `client_reference`.

## Se falhar {#failures}

O Easyhook só tenta de novo se souber que a tentativa anterior não chegou, até cinco vezes e nunca depois de `expires_at`. O erro final diz o que fazer:

| Campo | O que significa |
| --- | --- |
| `delivery_state: "not_sent"` | Não chegou. É seguro criar uma nova tentativa se ainda fizer sentido. |
| `delivery_state: "unknown"` | Pode ter chegado. Não reenvie automaticamente; verifique a entrega. |
| `fallback_allowed: true` | Um texto livre não saiu porque a janela fechou. Você pode enviar um modelo. |

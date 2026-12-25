# Como funciona {#concepts}

O Easyhook é uma única API para WhatsApp, SMS, Messenger, Instagram, Telegram, TikTok, Mercado Libre, e-mail e Live Chat. Você conecta cada canal uma vez no portal e depois envia e recebe pelas mesmas rotas.

## Organização {#organization}

Tudo pertence a uma organização: números e canais, chaves de API, saldo, webhooks e integrações. Uma chave só funciona dentro da própria organização. Nunca envie `tenant_id`: a organização vem da chave e, se você enviar esse campo, a API responde `tenant_id_not_allowed`.

Você pode convidar sua equipe pelo portal. Cada pessoa entra com a própria conta.

## Remetentes e `from` {#senders}

Um remetente é cada número ou canal conectado. Em cada envio, `from` indica qual usar:

| Canal | O que vai em `from` |
| --- | --- |
| WhatsApp | Seu número em dígitos internacionais (`15550100002`) ou o Phone Number ID. |
| SMS | Seu número do Easyhook em E.164 (`+13125550100`). |
| Messenger, Instagram | O ID da página ou da conta. |
| Telegram | O ID da conta ou o `@usuario` do bot. |
| E-mail | O endereço da caixa de e-mail (`vendas@example.com`). |

`GET /v1/senders` lista os seus. Se o mesmo valor existir em dois canais, a API responde `409 ambiguous_sender` e você precisa enviar `channel`. O Easyhook nunca usa outro remetente por conta própria.

## Chaves e permissões {#keys}

As chaves são criadas no portal, em **API**. Elas vão no cabeçalho `Authorization: Bearer eh_live_...`.

Cada chave tem permissões por área (`messages:write`, `templates:read`, `webhooks:write`…) e pode ser limitada a determinados números ou canais. Uma chave para um agente de IA deve ter só o que ele precisa. A lista completa está em [Permissões de chaves](/permissions).

## A janela de 24 horas do WhatsApp {#service-window}

O WhatsApp só permite enviar texto livre, arquivos, botões e Flows nas 24 horas seguintes à última mensagem do cliente. Fora dessa janela, só é possível enviar [modelos](/guides/templates) aprovados pela Meta.

Se a janela estiver fechada, a API responde `409 customer_service_window_closed` e não envia nada. Os outros canais têm regras próprias: Messenger e Instagram também limitam o prazo para responder; o e-mail, não.

## Mensagens recebidas {#inbound}

As mensagens dos seus clientes chegam à Inbox do portal e, se você criar uma assinatura, ao seu servidor por [webhook](/guides/webhooks). Todos os canais usam o mesmo formato de evento: mudam apenas `channel` e os IDs do provedor. Você também pode ler o histórico com [Conversas](/reference/conversations).

## Cobrança {#billing}

O Easyhook cobra por uso, sem plano mensal. O saldo é recarregado no portal e não expira.

- Cada proprietário tem 100 envios por mês sem cobrança do Easyhook, compartilhados entre suas organizações.
- Receber mensagens e as entregas de webhook não são cobradas.
- A Meta cobra suas tarifas do WhatsApp à parte, diretamente na sua conta da Meta.
- Os números de Telefonia têm ativação, mensalidade e consumo. Veja [Telefonia](/telecom).

Se o saldo não for suficiente, a API responde `402 insufficient_balance` e não executa a operação.

## Novas tentativas seguras {#idempotency}

Envie o cabeçalho `Idempotency-Key` com um valor único por operação, por exemplo o ID do pedido. Se a rede falhar e você repetir a chamada com a mesma chave, o Easyhook não cobra duas vezes e, em modelos e envios agendados, também não envia duas vezes.

Todo erro traz `retryable` e `delivery_state`. Só tente de novo quando `retryable` for `true`. Com `delivery_state: "unknown"`, a mensagem pode ter chegado: confira antes de reenviar. Mais detalhes em [Erros](/errors#format).

# Telefonia {#telecom}

Com a Telefonia você compra números próprios dos Estados Unidos, do Canadá ou do México para enviar e receber SMS e MMS e para fazer e receber chamadas. Também é possível ligar pelo WhatsApp a partir dos seus números do WhatsApp. As chamadas podem ser atendidas pelo portal, pelo app móvel, pelo seu próprio software ou por um agente de voz com IA.

## Comprar um número {#buy}

Pelo portal (**Organização > Números**) ou pela API:

1. Busque números com [`GET /v1/telecom/numbers/available`](/reference/telephony#search-numbers). Cada resultado traz `activation_price`, `initial_period_price`, `monthly_price` e `due_today` na moeda do seu saldo.
2. Compre com [`POST /v1/telecom/numbers/orders`](/reference/telephony#order-number), enviando os mesmos valores. Se o preço mudou, o pedido é recusado com `telecom_price_changed` e nada é cobrado.

Alguns países exigem documentos regulatórios antes da compra; o portal os solicita quando necessário. Um número com SMS precisa de um perfil de mensagens ativo para o país de destino.

## Quanto custa {#pricing}

| Item | Como é cobrado |
| --- | --- |
| Ativação | Uma vez, na compra. |
| Primeiro período | Os dias restantes do mês da compra, incluindo hoje. Vai em `due_today`. |
| Mensalidade | Antecipada, no dia 1º de cada mês às 00:00 UTC. |
| SMS e MMS | Por segmento ou mensagem, recebidos e enviados, conforme a cotação. |
| Chamadas | Por segundo conectado; o custo depende da direção e do destino. |

As cotações em MXN já incluem a proteção cambial: o que você vê é o que será cobrado. Se o saldo não cobrir a mensalidade, o número entra em período de carência e depois é liberado; você fica sabendo pelos eventos `number.renewal_due`, `number.grace` e `number.released`.

## SMS e MMS {#sms}

Envie com [Enviar um texto](/reference/messages#send-text) e o seu número em `from`, no formato E.164:

```bash
curl -X POST https://api.easyhook.dev/v1/messages/text \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Idempotency-Key: sms-pedido-A-1024" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "+13125550100",
    "to": "+13125550199",
    "body": "Seu pedido A-1024 foi enviado hoje."
  }'
```

Se o mesmo número também estiver conectado ao WhatsApp, adicione `"channel": "sms"`.

Antes de enviar, o Easyhook reserva no seu saldo o custo máximo possível (`maximum_reserved_cost`). Quando a operadora confirma os segmentos, cobra o valor real e devolve o restante. Os SMS recebidos chegam à Inbox e aos seus webhooks como `message.received` com `channel: "sms"`.

## Chamadas {#calls}

Para ligar, primeiro registre onde a chamada será atendida: um navegador, o app, o seu servidor ou um endereço SIP ([Registrar um ponto de atendimento](/reference/telephony#register-call-endpoint)). Web, Android e iOS recebem um token WebRTC.

Depois, inicie a chamada:

```bash
curl -X POST https://api.easyhook.dev/v1/calls \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Idempotency-Key: chamada-crm-1842" \
  -H "Content-Type: application/json" \
  -d '{
    "channel": "phone",
    "from": "+13125550100",
    "to": "+13125550199",
    "endpoint_id": "4b2d8f6e-9a1c-4e3b-a7d5-0c9e8f7a6b54",
    "max_duration_seconds": 1800
  }'
```

`max_duration_seconds` é obrigatório (de 30 a 14.400). O Easyhook reserva o custo dessa duração e encerra a chamada ao atingir o limite. Só o tempo conectado é cobrado; uma chamada não atendida custa zero.

## Chamadas recebidas {#inbound}

Quando entra uma chamada, o Easyhook a oferece a um ponto de atendimento por vez e avisa você com o webhook `call.offered`:

1. O ponto que atende [assume](/reference/telephony#claim-call) a chamada. Só um consegue.
2. Em chamadas do WhatsApp, ele [pré-aceita](/reference/telephony#pre-accept-call) com a sua resposta SDP, conecta o áudio e [aceita](/reference/telephony#accept-call) com o mesmo SDP.
3. Se não puder atender, ele [recusa](/reference/telephony#decline-call) e a chamada passa para o próximo.

Por padrão, toca primeiro para o agente atribuído ao contato, depois para quem está há mais tempo sem receber chamadas e, por fim, para os proprietários e administradores. Cada tentativa toca por 20 segundos. Você pode mudar isso na [distribuição de chamadas](/reference/telephony#update-call-routing).

## Chamadas do WhatsApp {#whatsapp-calling}

Para ligar para um cliente pelo WhatsApp, você precisa da permissão dele:

1. [Consulte a permissão](/reference/telephony#get-whatsapp-calling-permission). Se `start_call` estiver permitido, você já pode ligar.
2. Se não, e a Meta permitir `send_call_permission_request`, [peça a permissão](/reference/telephony#request-whatsapp-calling-permission). A resposta chega por webhook.
3. Ligue com `POST /v1/calls`, `channel: "whatsapp"` e a oferta SDP do seu cliente WebRTC em `session`.

A Meta cobra as chamadas do WhatsApp diretamente na sua conta; o Easyhook cobra a tarifa por minuto dele. O áudio nunca passa pelo Easyhook.

## Agentes de voz com IA {#voice-ai}

Você pode conectar sua conta do ElevenLabs em **Integrações** e atribuir um agente a cada número: um para atender e, se quiser, outro para ligar. O áudio vai direto entre a operadora e o ElevenLabs; o prompt, a voz e as ferramentas são configurados no ElevenLabs.

Em chamadas recebidas, o agente pode atender sempre ou atender primeiro e depois passar para a sua equipe. Se você ativar a transferência para humano, o agente pode transferir a chamada para a sua equipe.

Para chamadas de saída com `handler: "ai"`:

- O contato precisa de um opt-in de voz registrado com [`POST /v1/consent`](/reference/consent#record-consent) e `channel: "voice"`.
- O Easyhook permite uma tentativa por hora e três a cada 24 horas por número e contato.
- Elas só funcionam por telefone, não pelo WhatsApp.
- Você pode passar dados ao agente em `context` (valores simples, sem credenciais).

```json
{
  "channel": "phone",
  "handler": "ai",
  "from": "+13125550100",
  "to": "+13125550199",
  "max_duration_seconds": 900,
  "context": { "cliente_id": "crm-1842", "idioma": "pt-BR" }
}
```

## Eventos {#webhooks}

Assine com `providers: ["sms"]` ou `["voice"]`. As chamadas do WhatsApp usam `voice`.

| Evento | Quando chega |
| --- | --- |
| `message.received`, `message.status` | SMS ou MMS recebido e mudanças de entrega dos que você envia |
| `call.initiated`, `call.ringing`, `call.answered`, `call.ended` | Ciclo de uma chamada |
| `call.offered` | Uma chamada recebida aguarda que um ponto de atendimento a assuma |
| `call.cost_updated` | O custo final da chamada foi calculado |
| `number.renewal_due`, `number.renewed`, `number.grace`, `number.released` | Mensalidade do número |

O formato de cada evento está em [Eventos de webhook](/webhooks).

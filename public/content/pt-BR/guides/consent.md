# Consentimento {#consent}

A Meta exige a permissão do cliente para que ele receba mensagens da empresa, e o Easyhook aplica essa regra: os modelos só são enviados a contatos com opt-in registrado. Cada contato tem duas permissões separadas, `service` (avisos de serviço) e `marketing`.

O Easyhook guarda o registro, mas coletar uma permissão válida e respeitar os descadastros é responsabilidade da sua organização.

## O que é bloqueado {#rules}

| Estado do contato | Modelos | Texto livre dentro das 24 horas |
| --- | --- | --- |
| `opt_in` | São enviados | São enviados |
| `unknown` (sem registro) | `409 opt_in_required` | São enviados |
| `opt_out` | `409 recipient_opted_out` | São enviados |

O texto livre continua permitido com opt-out porque o cliente escreveu primeiro.

## Opção 1: registre a permissão que você já tem {#record}

Se o cliente aceitou no seu site, no seu app ou no seu CRM, registre o opt-in com a evidência: o que ele aceitou e quando.

```bash
curl -X POST https://api.easyhook.dev/v1/consent \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "to": "15550100003",
    "scope": "marketing",
    "status": "opt_in",
    "source": "cadastro_web",
    "evidence": { "form": "cadastro-v3", "url": "https://example.com/cadastro", "accepted_at": "2027-01-08T18:00:00Z" }
  }'
```

Se o cliente se descadastrar por outro meio, registre `"status": "opt_out"` imediatamente.

## Opção 2: peça pelo WhatsApp {#flow}

O Easyhook tem dois Flows prontos: um para aceitar e outro para se descadastrar. Ative-os uma vez por conta do WhatsApp Business:

```bash
curl -X POST https://api.easyhook.dev/v1/consent/enable \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "copy": { "language": "pt-BR", "business_name": "Loja Exemplo" }
  }'
```

Depois, quando o cliente escrever para você, envie o Flow. Como é uma mensagem interativa, a janela de 24 horas precisa estar aberta:

```bash
curl -X POST https://api.easyhook.dev/v1/consent \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{ "from": "15550100002", "to": "15550100003", "mode": "opt_in" }'
```

A resposta do cliente é salva automaticamente e chega por webhook como `consent.updated`.

Com `auto_opt_in_enabled: true`, o Easyhook envia o Flow sozinho 23 horas depois da primeira mensagem de cada contato, se a janela ainda estiver aberta e o contato não tiver decidido.

## Descadastro por palavra-chave {#keywords}

Se um cliente escrever frases como "stop" ou "unsubscribe", o Easyhook não o descadastra na hora: marca `pending_opt_out` e, se o consentimento estiver ativo, envia o Flow de descadastro para que ele confirme. A marcação dura uma hora.

Você pode adicionar frases próprias com `custom_keywords` em [Alterar a configuração](/reference/consent#update-consent-config).

## Consultar o estado {#status}

```bash
curl "https://api.easyhook.dev/v1/consent/status?from=15550100002&contact=15550100003" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

`unknown` significa que não há registro, não que o cliente aceitou. Para não ficar consultando, assine `consent.updated`.

## Chamadas com IA {#voice}

As chamadas de saída com agente de voz precisam de um opt-in de voz à parte, por número do Easyhook e destino. Ele é registrado com a mesma rota e `channel: "voice"`. Veja [Telefonia](/telecom).

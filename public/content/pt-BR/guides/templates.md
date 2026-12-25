# Modelos {#templates}

Um modelo é uma mensagem que a Meta aprova antes que você a use. É a única coisa que você pode enviar para alguém que não escreveu para você nas últimas 24 horas: confirmações, lembretes, avisos de envio, promoções.

Os modelos ficam na conta do WhatsApp Business: todos os números dessa conta os compartilham.

## Categorias {#categories}

| Categoria | Para que serve | Exemplo |
| --- | --- | --- |
| `UTILITY` | Algo que o cliente pediu ou espera | "Seu pedido A-1024 está pronto para retirada." |
| `MARKETING` | Promoções e novidades | "Neste fim de semana, 20% de desconto em toda a loja." |
| `AUTHENTICATION` | Códigos de verificação | "Seu código é 482913." |

A Meta revisa o texto e pode mudar a categoria. Antes de enviá-lo para aprovação, você pode [verificar a categoria](/reference/templates#classify-template) com o Easyhook.

## 1. Crie o modelo {#create}

Você pode criá-lo no portal (**Modelos**), no WhatsApp Manager ou pela API. As variáveis são escritas como `{{1}}`, `{{2}}`, e cada uma precisa de um exemplo:

```bash
curl -X POST https://api.easyhook.dev/v1/templates \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Idempotency-Key: modelo-pedido-pronto-v1" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "name": "pedido_pronto",
    "language": "pt_BR",
    "category": "UTILITY",
    "components": [
      {
        "type": "BODY",
        "text": "Olá {{1}}, seu pedido {{2}} está pronto para retirada.",
        "example": { "body_text": [["Ana", "A-1024"]] }
      }
    ]
  }'
```

O modelo fica em `PENDING`. A Meta costuma responder em minutos. O resultado chega pelo webhook `template.status_updated`, ou você pode consultá-lo:

```bash
curl "https://api.easyhook.dev/v1/templates?from=15550100002" \
  -H "Authorization: Bearer $EASYHOOK_API_KEY"
```

Se você o criou no WhatsApp Manager, primeiro [sincronize-o](/reference/templates#sync-templates) para que o Easyhook o conheça.

## 2. Garanta o consentimento {#consent}

O Easyhook só envia modelos para contatos com opt-in registrado. Se você já coletou a permissão no seu site ou CRM, registre-a uma vez por contato:

```bash
curl -X POST https://api.easyhook.dev/v1/consent \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "to": "15550100003",
    "scope": "service",
    "status": "opt_in",
    "source": "checkout",
    "evidence": { "form": "checkout-v4", "accepted_at": "2027-01-08T18:00:00Z" }
  }'
```

Use `scope: "marketing"` para modelos de marketing. Outras formas de obter o consentimento estão em [Consentimento](/guides/consent).

## 3. Envie o modelo {#send}

Escolha o modelo pelo nome e pelo idioma e passe as variáveis na ordem:

```bash
curl -X POST https://api.easyhook.dev/v1/messages/template \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Idempotency-Key: pedido-A-1024-pronto" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "15550100002",
    "to": "15550100003",
    "template": { "name": "pedido_pronto", "language": "pt_BR" },
    "parameters": { "body": ["Ana", "A-1024"] }
  }'
```

Com `Idempotency-Key`, se você repetir a chamada com a mesma chave em até 25 horas, recebe o mesmo `wamid` e o cliente não recebe a mensagem duas vezes. Use uma chave nova para cada envio diferente.

Se o modelo usa variáveis com nome (`{{nome}}`), passe-as como objeto: `"parameters": { "body": { "nome": "Ana" } }`.

## Cabeçalho com imagem, vídeo ou documento {#media-header}

Para aprová-lo, a Meta pede um arquivo de exemplo. Envie-o com [Enviar a mídia do cabeçalho](/reference/templates#upload-template-media) e use o `handle` que ele devolve em `components[].example.header_handle`.

No envio, o Easyhook usa esse mesmo arquivo. Para mandar outro, adicione `media` com um de `name` (da sua [biblioteca](/reference/media)), `link` ou `id`:

```json
{
  "template": { "name": "oferta_janeiro", "language": "pt_BR" },
  "media": { "name": "oferta-janeiro-2027" }
}
```

## Erros frequentes {#errors}

| Código | Causa |
| --- | --- |
| `phone_or_template_not_found` | O nome ou o idioma não coincidem, ou falta sincronizar. |
| `template_not_approved` | A Meta ainda não o aprovou ou o rejeitou. |
| `opt_in_required` | O contato não tem opt-in. Veja o passo 2. |
| `recipient_opted_out` | O contato pediu para não receber mensagens. Não insista. |
| `meta_send_failed` | A Meta o rejeitou; confira `meta_code` em [códigos da Meta](/errors#meta). |

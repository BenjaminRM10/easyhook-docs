# Referência da API {#reference}

A API do Easyhook é REST com JSON. Esta seção documenta as 104 rotas públicas, cada uma com seus campos, um exemplo em curl, Node.js e Python, a resposta e os erros.

## URL base {#base-url}

```text
https://api.easyhook.dev
```

Todas as rotas começam com `/v1`. Não há ambiente de testes separado: use uma organização e um número de teste.

## Autenticação {#authentication}

Envie sua chave em cada requisição:

```http
Authorization: Bearer eh_live_sua_chave
```

A chave define a organização e as permissões. Crie-a no portal, em **API**, e guarde-a no seu servidor: nunca no navegador, em um app móvel ou em um repositório. Teste uma chave com [`GET /v1/me`](/reference/account#get-me).

Dois grupos de rotas usam outra autenticação:

- As rotas do visitante do [Live Chat](/reference/live-chat) usam o token de uma sessão do navegador.
- As rotas de uma sessão de [onboarding](/reference/onboarding) usam o token da URL da sessão.

## Requisições {#requests}

- Envie o corpo como JSON com `Content-Type: application/json`.
- Os telefones vão em dígitos internacionais com código do país (`15550100002`); os da Telefonia, em E.164 (`+13125550100`).
- As datas são ISO 8601. Sem fuso horário, são consideradas UTC.
- Não envie `tenant_id`.

## Respostas {#responses}

Uma operação bem-sucedida responde `200`, `201` (criado) ou `202` (aceito para ser feito depois, como um envio agendado). Um erro responde `4xx` ou `5xx` com um JSON que sempre traz `error`:

```json
{ "error": "customer_service_window_closed", "allowed_message_type": "template" }
```

Todos os códigos, quando tentar de novo e os códigos da Meta estão em [Erros](/errors).

## Idempotência {#idempotency}

Envie `Idempotency-Key` nas operações que cobram ou enviam, com um valor único por operação (até 255 caracteres):

```http
Idempotency-Key: pedido-A-1024-confirmacao
```

Se você repetir a requisição com a mesma chave, o Easyhook não cobra de novo. Em modelos, envios agendados, criação de modelos e compras de números, ele também não repete a operação: devolve o resultado original. Uma chave reutilizada com um corpo diferente responde `409 idempotency_key_reused_with_different_request`.

## Paginação {#pagination}

As listas longas devolvem `pagination.next_cursor`. Para a próxima página, copie o valor exatamente como está em `before`. Quando `has_more` for `false`, não há mais resultados.

```json
{ "pagination": { "next_cursor": "2027-01-08T15:59:58.000Z", "has_more": true } }
```

## Limites {#limits}

- Cada chave pode ter duas [esperas de mensagem](/reference/conversations#wait-for-message) abertas ao mesmo tempo.
- O Live Chat limita as requisições por sessão e por widget.
- A Meta limita quantas mensagens cada número envia por segundo e por dia. Se você ultrapassar o limite, a API responde `429` com `retry_after_seconds`.

Um `429` sempre pode ser tentado de novo depois de esperar.

## Compatibilidade {#compatibility}

O Easyhook não quebra integrações que já funcionam. Os campos novos são adicionados sem remover os anteriores, então ignore os que você não conhece. As rotas antigas continuam respondendo e são marcadas como obsoletas com o cabeçalho `Deprecation: true` e um link para a rota nova.

## Cobrança por operação {#billing}

Os envios, as leituras de conversas e algumas operações são cobrados do saldo da organização. Receber mensagens, os webhooks, testar a chave e esperar mensagens não são cobrados. Os preços estão no portal. Se o saldo não for suficiente, a API responde `402 insufficient_balance` e não executa nada.

## Rotas por tema {#routes}

| Tema | O que inclui |
| --- | --- |
| [Mensagens](/reference/messages) | Texto, arquivos, modelos, botões, Flows, respostas, reações, lido e digitando |
| [Conversas](/reference/conversations) | Histórico do WhatsApp e do e-mail e espera da próxima mensagem |
| [Mídia](/reference/media) | Biblioteca de arquivos e downloads |
| [Modelos](/reference/templates) | Criar, sincronizar, revisar e excluir modelos |
| [Flows](/reference/flows) | Formulários do WhatsApp e suas respostas |
| [Envios agendados](/reference/scheduled-messages) | Consultar e cancelar |
| [Webhooks](/reference/webhooks) | Assinaturas, pausa e reenvios |
| [Consentimento](/reference/consent) | Opt-in, opt-out e Flows de consentimento |
| [Conta e remetentes](/reference/account) | Chave, remetentes, saúde e contatos |
| [E-mail](/reference/email) | Enviar, responder, encaminhar, ações e rascunhos |
| [Onboarding](/reference/onboarding) | Conexão de canais para seus clientes |
| [Live Chat](/reference/live-chat) | Chat do seu site ou app |
| [Telefonia](/reference/telephony) | Números, chamadas e chamadas do WhatsApp |

Uma tabela com a permissão de cada rota está em [Permissões de chaves](/permissions#by-route).

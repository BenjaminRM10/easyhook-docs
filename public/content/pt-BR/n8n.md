# n8n {#n8n}

O pacote `n8n-nodes-easyhook` adiciona três nós ao n8n: **Easyhook** para enviar e administrar, **Easyhook Trigger** para receber eventos e **Easyhook Session** para Live Chat e onboarding sem chave da organização.

> **Versão.** Esta página descreve o `n8n-nodes-easyhook` 0.3.0. Os workflows salvos com versões anteriores continuam funcionando.

## Instalar {#install}

No n8n, abra **Settings > Community Nodes**, escolha **Install** e digite:

```text
n8n-nodes-easyhook
```

No n8n auto-hospedado, você também pode instalá-lo com npm na pasta de nós personalizados.

## Credencial {#credentials}

Crie uma credencial **Easyhook API** com a sua chave `eh_live_...`. O n8n a testa com `GET /v1/me`, então você não precisa escolher um número para validá-la. Use uma chave só com as permissões de que seus workflows precisam ([Permissões de chaves](/permissions)).

## Receber eventos {#trigger}

1. Adicione o **Easyhook Trigger** como primeiro nó e escolha a credencial.
2. Escolha o provedor (WhatsApp, Gmail…). O nó carrega só os eventos e escopos compatíveis.
3. Escolha o escopo: a organização inteira, uma conta do WhatsApp Business, um número ou um canal.
4. Ative o workflow.

Ao ativá-lo, o n8n cria a assinatura no Easyhook e guarda o segredo HMAC; ao desativá-lo, a assinatura é excluída. Não é preciso copiar nada para o portal. Cada execução recebe o evento no [formato padrão](/webhooks).

Para responder, use `account.id` como remetente e `contact.id` como destinatário no nó **Easyhook**.

## Enviar uma mensagem {#send}

No nó **Easyhook**:

- **Resource:** Message
- **Operation:** Send Text
- **Channel:** o número ou canal (preenchido com seus remetentes)
- **To:** `{{ $json.contact.id }}` quando vem do Trigger
- **Body:** o texto

Com **Delivery: Humanized**, a mensagem é marcada como lida e aparece "digitando…" antes do envio. Para agendar, abra **Additional Options** e preencha **Schedule At** (e, se quiser, **Expires At**).

Se a janela de 24 horas estiver fechada, o nó falha com `customer_service_window_closed`. Use **WhatsApp > Send Template**.

## Recursos do nó Easyhook {#resources}

| Recurso | Para que serve |
| --- | --- |
| Message | Texto, arquivos, botões e respostas rápidas em qualquer canal |
| Message Control | Lido, digitando, responder citando e reagir |
| WhatsApp | Modelos, Flows e registrar ou pedir consentimento |
| Template | Listar, sincronizar, revisar categoria, criar, enviar cabeçalho e excluir modelos |
| WhatsApp Flow | Criar, publicar e excluir Flows e ler as respostas |
| WhatsApp Consent | Configurar e ativar o consentimento da conta |
| Email | Enviar, responder, encaminhar, marcar, arquivar e rascunhos |
| Conversation | Listar conversas, ler mensagens e esperar a próxima |
| Scheduled Message | Consultar ou cancelar um envio agendado |
| Media | Enviar, listar, baixar e excluir arquivos; enviar um arquivo temporário pelo Messenger ou Instagram |
| Account | Testar a chave, listar remetentes, verificar a saúde deles e salvar nomes de contatos |
| Webhook | Administrar suas próprias assinaturas: criar, pausar, retomar, reenviar entregas e reenviar histórico |
| Onboarding | Criar ou enviar links de onboarding para seus clientes |
| Telecom, Call Routing, WhatsApp Calling, Voice Call | Números, distribuição de chamadas, permissões para ligar e chamadas humanas ou com IA |
| Live Chat | Assinar identidades e criar conversas do seu app |

O recurso **Webhook** é para assinaturas que você mesmo administra. O Trigger cuida da dele; não crie outra para o mesmo workflow.

Cada operação corresponde a uma rota da API; a lista completa está no [inventário do pacote](https://github.com/BenjaminRM10/n8n-nodes-easyhook/blob/main/docs/inventory.md). Desconectar remetentes e comprar números não estão disponíveis no n8n: isso é feito no portal.

## Easyhook Session {#session}

Este nó não usa a credencial da organização. Ele recebe em cada item o token de uma sessão:

- **Visitor:** abre uma sessão de Live Chat com a chave pública do widget e a origem permitida e, em seguida, lê, envia e age como esse visitante.
- **Hosted:** consulta uma sessão de onboarding e inicia a autorização do provedor.

Tokens de sessão, links de onboarding e segredos são sensíveis. Nos workflows que os usam, desative o salvamento dos dados de execução e não os envie a um modelo de IA.

## Erros {#errors}

Quando uma chamada falha, o nó mantém o código do Easyhook. Com **Continue On Fail**, a saída traz `error_code`, `request_id`, `http_status`, `retryable`, `delivery_state` e `required_action`. Use esses campos para decidir; um envio que falhou nunca conta como entregue. Os códigos estão em [Erros](/errors).

## Histórico do Coexistence {#history}

Para receber o histórico que um número em Coexistence importa:

1. Crie um workflow com **Easyhook Trigger**, provedor WhatsApp e evento **Coexistence history (`history.*`)**.
2. Ative-o **antes** de conectar o número ou de pedir a sincronização.
3. Cada lote chega em uma execução com até 100 itens. `message.direction` indica se é recebida (`in`) ou enviada (`out`) e `message.source` é `history`.

Se o workflow estava desligado ou falhou, corrija-o e use **Reenviar histórico** no portal ou **Webhook > Replay History**. Não é preciso reconectar o número.

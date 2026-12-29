# Conectar um número do WhatsApp {#connect-whatsapp}

O Easyhook usa o cadastro oficial da Meta (Embedded Signup). Antes de começar, decida o que acontece com o número depois de conectá-lo: não é fácil voltar atrás.

| | Coexistence | Cloud API |
| --- | --- | --- |
| App WhatsApp Business | Continua funcionando no celular | Deixa de ser usado |
| Número | Um que já está no WhatsApp Business | Um novo da Meta ou um existente que você migra |
| Último passo | Escanear um QR code | Registrar o número com um PIN |
| Use quando | A equipe continua respondendo pelo celular | Tudo passa pela API, pela Inbox ou por um agente |

> **Importante.** Um número migrado para a Cloud API deixa de funcionar no app do WhatsApp e do WhatsApp Business.

## Coexistence {#coexistence}

Requisitos:

- O número usa o WhatsApp Business, não o WhatsApp pessoal, e a Meta o considera elegível.
- É preciso abrir o app pelo menos uma vez a cada 14 dias, ou a Meta desconecta o número.

Passos:

1. No portal, abra **Conectar canais > Meu número do WhatsApp Business** e clique em **Continuar com a Meta**.
2. Na janela da Meta, entre na sua conta e digite o número do seu WhatsApp Business. A Meta pede o número antes de você escolher o portfólio.
3. A Meta mostra um QR code. Escaneie-o com o WhatsApp Business no celular. Você também recebe uma mensagem do WhatsApp com um link para o QR, útil se estiver nesse mesmo celular.
4. No app, confirme a conexão e escolha se quer compartilhar o histórico de conversas. Compartilhe só se for importá-lo.
5. Aceite os termos da Meta, volte ao portal e confirme que o número aparece ativo em **Organização**.

> **Se a Meta pedir um código por SMS ou ligação em vez do QR, não o solicite.** Isso significa que a Meta não reconheceu o número como WhatsApp Business e o está tratando como um número novo da Cloud API: se você continuar, ele pode deixar de funcionar no app. Feche a janela da Meta, confirme que o número está no WhatsApp Business (não no WhatsApp comum) com o app atualizado e tente de novo.

Os contatos e o estado atual são sincronizados ao conectar. Importar o histórico de mensagens é opcional e custa uma única vez USD 2 ou MXN 40 por número. As mensagens importadas chegam como eventos `history.*`, não como mensagens novas: elas não devem disparar respostas automáticas.

## Cloud API {#cloud-api}

1. No portal, abra **Conectar canais > WhatsApp API**.
2. Escolha um número novo da Meta ou um existente.
3. Na Meta, escolha o portfólio e a conta do WhatsApp Business.
4. Registre o número e defina o PIN de verificação em duas etapas quando a Meta pedir.
5. Confirme que o número aparece ativo no portal.

## Depois de conectar {#after}

- Crie uma chave de API em **API** e envie sua primeira mensagem com o [início rápido](/quickstart).
- `GET /v1/senders/{account_id}/health` informa se o número continua conectado. Assine `channel.health_changed` para saber se a Meta o desconectar.
- Para deixar de usar o número, desconecte-o no portal ou com [`DELETE /v1/senders/{account_id}`](/reference/account#disconnect-sender). O histórico não é apagado.

## Se seus clientes conectam o próprio número {#hosted-onboarding}

Se você cria um produto sobre o Easyhook, seus clientes não precisam entrar no portal. Crie uma sessão e envie-os para a `url`: lá eles autorizam com a Meta (ou com Google, Microsoft, Telegram…) e o canal fica na sua organização.

```bash
curl -X POST https://api.easyhook.dev/v1/onboarding/sessions \
  -H "Authorization: Bearer $EASYHOOK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "provider": "whatsapp",
    "signup_mode": "coexistence",
    "language": "pt-BR",
    "return_url": "https://app.example.com/canais",
    "metadata": { "cliente_id": "cus_123" }
  }'
```

- A sessão dura até uma hora e pode ser usada uma vez.
- Você fica sabendo do resultado pelo webhook `onboarding.completed`, que traz o seu `metadata` e o `account_id` do novo canal.
- `POST /v1/onboarding/sessions/send` cria a sessão e envia o link pelo WhatsApp a partir do seu número.

Todos os campos estão na [referência de onboarding](/reference/onboarding).

## Problemas comuns {#troubleshooting}

| Sintoma | Causa e solução |
| --- | --- |
| A Meta não mostra o número | O número não é elegível para Coexistence ou pertence a outro portfólio. Verifique no WhatsApp Manager. |
| A Meta pede um código por SMS ou ligação em vez do QR | A Meta não detectou o número no WhatsApp Business. Não peça o código: feche a janela, atualize o WhatsApp Business e tente de novo. |
| `meta_page_access_unavailable` ao conectar o Messenger | No login da Meta, a página não foi escolhida ou a permissão `pages_messaging` não foi concedida. Repita e marque a página. |
| O número aparece como `reauthorization_required` | A Meta revogou o acesso. Reconecte-o em **Conectar canais**. |

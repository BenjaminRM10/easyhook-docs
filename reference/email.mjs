import { SAMPLE, field, t } from "./common.mjs";

const mailbox = field("from", "string", true, t("Buzón conectado (Gmail, Outlook o IMAP/SMTP), exactamente como aparece en `GET /v1/senders`.", "Connected mailbox (Gmail, Outlook or IMAP/SMTP), exactly as `GET /v1/senders` lists it.", "Caixa conectada (Gmail, Outlook ou IMAP/SMTP), exatamente como aparece em `GET /v1/senders`."));
const draft = [
  mailbox,
  field("to", "string", true, t("Destinatario.", "Recipient.", "Destinatário.")),
  field("subject", "string", true, t("Asunto.", "Subject.", "Assunto.")),
  field("body", "string", false, t("Texto plano. Manda `body`, `html` o los dos.", "Plain text. Send `body`, `html` or both.", "Texto simples. Envie `body`, `html` ou os dois.")),
  field("html", "string", false, t("Versión HTML. Con `body`, el correo lleva las dos.", "HTML version. With `body`, the email carries both.", "Versão HTML. Com `body`, o e-mail leva as duas.")),
  field("attachments", "array", false, t("Hasta 10 archivos y 20 MB en total: `{ \"filename\", \"content_type\", \"content_base64\" }`.", "Up to 10 files and 20 MB in total: `{ \"filename\", \"content_type\", \"content_base64\" }`.", "Até 10 arquivos e 20 MB no total: `{ \"filename\", \"content_type\", \"content_base64\" }`.")),
];
const CHANNEL = "0b7e3d91-5c2a-4e6f-8d14-9a3c1f7b2e50";
const MESSAGE = "18f3c2a9b7e4d610";
const DRAFT = "r-5823719046512398";

export default {
  title: t("Correo", "Email", "E-mail"),
  intro: t(
    "Gmail, Outlook y cualquier buzón IMAP/SMTP funcionan igual. `from` es la dirección del buzón conectado. Los correos que llegan entran al Inbox y a los webhooks como `message.received`; para leer el historial usa [Conversaciones](/reference/conversations). Hay un recorrido completo en [Buzones de correo](/guides/mailboxes).",
    "Gmail, Outlook and any IMAP/SMTP mailbox work the same way. `from` is the connected mailbox address. Incoming email goes to the Inbox and to webhooks as `message.received`; to read history use [Conversations](/reference/conversations). There is a walkthrough in [Mailboxes](/guides/mailboxes).",
    "Gmail, Outlook e qualquer caixa IMAP/SMTP funcionam igual. `from` é o endereço da caixa conectada. Os e-mails recebidos entram no Inbox e nos webhooks como `message.received`; para ler o histórico use [Conversas](/reference/conversations). Há um passo a passo em [Caixas de e-mail](/guides/mailboxes).",
  ),
  endpoints: [
    {
      id: "send-email", method: "POST", path: "/v1/messages/email", scope: "messages:write",
      title: t("Enviar o responder un correo", "Send or reply to an email", "Enviar ou responder um e-mail"),
      summary: t(
        "Envía un correo nuevo. Para responder dentro del mismo hilo, agrega `reply_to_message_id` con el `message.id` del correo que llegó.",
        "Sends a new email. To reply in the same thread, add `reply_to_message_id` with the incoming email's `message.id`.",
        "Envia um e-mail novo. Para responder no mesmo fio, inclua `reply_to_message_id` com o `message.id` do e-mail recebido.",
      ),
      notes: [t(
        "Formatos de adjunto: JPEG, PNG, WebP, MP4, 3GPP, AAC, M4A, MP3, AMR, OGG, PDF, texto, Word, Excel y PowerPoint.",
        "Attachment formats: JPEG, PNG, WebP, MP4, 3GPP, AAC, M4A, MP3, AMR, OGG, PDF, text, Word, Excel and PowerPoint.",
        "Formatos de anexo: JPEG, PNG, WebP, MP4, 3GPP, AAC, M4A, MP3, AMR, OGG, PDF, texto, Word, Excel e PowerPoint.",
      )],
      body: [
        ...draft,
        field("reply_to_message_id", "string", false, t("`message.id` del correo al que respondes.", "`message.id` of the email you reply to.", "`message.id` do e-mail que você responde.")),
        field("thread_id", "string", false, t("Avanzado: hilo del proveedor. Normalmente basta `reply_to_message_id`.", "Advanced: provider thread. `reply_to_message_id` is usually enough.", "Avançado: fio do provedor. Normalmente `reply_to_message_id` basta.")),
      ],
      example: { body: { from: SAMPLE.email, to: SAMPLE.customerEmail, subject: t("Tu cotización", "Your quote", "Seu orçamento"), body: t("Hola, adjunto la cotización que pediste.", "Hi, attached is the quote you requested.", "Olá, segue em anexo o orçamento que você pediu."), html: t("<p>Hola, adjunto la <strong>cotización</strong> que pediste.</p>", "<p>Hi, attached is the <strong>quote</strong> you requested.</p>", "<p>Olá, segue em anexo o <strong>orçamento</strong> que você pediu.</p>") } },
      response: { status: 200, body: { ok: true, provider: "gmail", channel_id: CHANNEL, message_id: MESSAGE, thread_id: "18f3c2a9b7e4d600" } },
      errors: ["email_channel_not_found", "invalid_email_attachments", "email_send_failed"],
    },
    {
      id: "forward-email", method: "POST", path: "/v1/messages/email/forward", scope: "messages:write",
      title: t("Reenviar un correo", "Forward an email", "Encaminhar um e-mail"),
      summary: t("Reenvía un correo recibido a otra dirección, con una nota opcional arriba.", "Forwards a received email to another address, with an optional note on top.", "Encaminha um e-mail recebido para outro endereço, com uma nota opcional no topo."),
      body: [
        mailbox,
        field("to", "string", true, t("A quién se reenvía.", "Who receives the forward.", "Quem recebe o encaminhamento.")),
        field("message_id", "string", true, t("`message.id` del correo.", "The email's `message.id`.", "O `message.id` do e-mail.")),
        field("note", "string", false, t("Texto que va antes del correo original.", "Text placed before the original email.", "Texto antes do e-mail original.")),
      ],
      example: { body: { from: SAMPLE.email, to: t("facturacion@example.com", "billing@example.com", "faturamento@example.com"), message_id: MESSAGE, note: t("¿Pueden revisar esta factura?", "Could you review this invoice?", "Vocês podem revisar esta fatura?") } },
      response: { status: 200, body: { ok: true, provider: "gmail", channel_id: CHANNEL, message_id: "18f3c2b1a0d9e722" } },
      errors: ["email_channel_not_found", "email_send_failed"],
    },
    {
      id: "email-action", method: "POST", path: "/v1/email/actions", scope: "messages:write",
      title: t("Marcar o archivar un correo", "Mark or archive an email", "Marcar ou arquivar um e-mail"),
      summary: t("Marca un correo como leído o no leído, o lo archiva, en el buzón del proveedor.", "Marks an email as read or unread, or archives it, in the provider mailbox.", "Marca um e-mail como lido ou não lido, ou o arquiva, na caixa do provedor."),
      body: [
        mailbox,
        field("message_id", "string", true, t("`message.id` del correo.", "The email's `message.id`.", "O `message.id` do e-mail.")),
        field("action", "string", true, t("`mark_read`, `mark_unread` o `archive`.", "`mark_read`, `mark_unread` or `archive`.", "`mark_read`, `mark_unread` ou `archive`.")),
      ],
      example: { body: { from: SAMPLE.email, message_id: MESSAGE, action: "archive" } },
      response: { status: 200, body: { ok: true, provider: "gmail", channel_id: CHANNEL, message_id: MESSAGE, action: "archive" } },
      errors: ["invalid_email_action", "email_channel_not_found", "email_action_failed"],
    },
    {
      id: "create-draft", method: "POST", path: "/v1/email/drafts", scope: "messages:write",
      title: t("Crear un borrador", "Create a draft", "Criar um rascunho"),
      summary: t("Guarda un borrador en el buzón del proveedor, para que una persona lo revise antes de enviarlo. Responde `201`.", "Saves a draft in the provider mailbox so a person can review it before sending. Answers `201`.", "Salva um rascunho na caixa do provedor para uma pessoa revisar antes de enviar. Responde `201`."),
      body: draft,
      example: { body: { from: SAMPLE.email, to: SAMPLE.customerEmail, subject: t("Seguimiento de tu pedido", "Your order update", "Atualização do seu pedido"), body: t("Hola, tu pedido sale mañana.", "Hi, your order ships tomorrow.", "Olá, seu pedido sai amanhã.") } },
      response: { status: 201, body: { ok: true, provider: "gmail", channel_id: CHANNEL, draft_id: DRAFT } },
      errors: ["email_channel_not_found", "invalid_email_attachments"],
    },
    {
      id: "update-draft", method: "PUT", path: "/v1/email/drafts/:draftId", scope: "messages:write",
      title: t("Reemplazar un borrador", "Replace a draft", "Substituir um rascunho"),
      summary: t("Reemplaza el contenido completo de un borrador.", "Replaces a draft's whole content.", "Substitui todo o conteúdo de um rascunho."),
      params: [field("draftId", "string", true, t("`draft_id` del borrador.", "The draft's `draft_id`.", "O `draft_id` do rascunho."))],
      body: draft,
      example: { path: `/v1/email/drafts/${DRAFT}`, body: { from: SAMPLE.email, to: SAMPLE.customerEmail, subject: t("Seguimiento de tu pedido", "Your order update", "Atualização do seu pedido"), body: t("Hola, tu pedido sale hoy por la tarde.", "Hi, your order ships this afternoon.", "Olá, seu pedido sai hoje à tarde.") } },
      response: { status: 200, body: { ok: true, provider: "gmail", channel_id: CHANNEL, draft_id: DRAFT } },
      errors: ["email_channel_not_found"],
    },
    {
      id: "send-draft", method: "POST", path: "/v1/email/drafts/:draftId/send", scope: "messages:write",
      title: t("Enviar un borrador", "Send a draft", "Enviar um rascunho"),
      summary: t("Envía un borrador tal como está guardado.", "Sends a draft as stored.", "Envia um rascunho como está salvo."),
      params: [field("draftId", "string", true, t("`draft_id` del borrador.", "The draft's `draft_id`.", "O `draft_id` do rascunho."))],
      body: [mailbox],
      example: { path: `/v1/email/drafts/${DRAFT}/send`, body: { from: SAMPLE.email } },
      response: { status: 200, body: { ok: true, provider: "gmail", channel_id: CHANNEL, draft_id: DRAFT, message_id: MESSAGE } },
      errors: ["email_channel_not_found", "email_send_failed"],
    },
  ],
};

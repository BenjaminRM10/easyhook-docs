// Shared helpers and field descriptions for the reference data in this folder.
// Every text is { es, en, "pt-BR" }. Keep sentences short and literal.
export const t = (es, en, pt) => ({ es, en, "pt-BR": pt ?? en });

// field(name, type, required, description, extra?)
export const field = (name, type, required, description, extra = {}) => ({ name, type, required, description, ...extra });

export const SAMPLE = {
  from: "15550100002",
  to: "15550100003",
  wamid: "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY",
  email: t("ventas@example.com", "sales@example.com", "vendas@example.com"),
  customerEmail: t("cliente@example.com", "customer@example.com", "cliente@example.com"),
};

export const f = {
  from: (required = true) => field("from", "string", required, t(
    "Remitente de la organización: número de WhatsApp en dígitos internacionales o el `account_id` de otro canal. Consúltalo en `GET /v1/senders`.",
    "Your organization's sender: a WhatsApp number in international digits or another channel's `account_id`. Find it with `GET /v1/senders`.",
    "Remetente da organização: número de WhatsApp em dígitos internacionais ou o `account_id` de outro canal. Consulte em `GET /v1/senders`.",
  )),
  to: (required = true) => field("to", "string", required, t(
    "Destinatario. En WhatsApp, el teléfono en dígitos internacionales o el BSUID que llega en los webhooks. En otros canales, el ID del contacto que llega en los webhooks.",
    "Recipient. On WhatsApp, the phone in international digits or the BSUID from webhooks. On other channels, the contact ID from webhooks.",
    "Destinatário. No WhatsApp, o telefone em dígitos internacionais ou o BSUID dos webhooks. Em outros canais, o ID do contato que chega nos webhooks.",
  )),
  channel: () => field("channel", "string", false, t(
    "Solo si el mismo `from` existe en dos canales (`whatsapp`, `messenger`, `instagram`, `telegram`, `sms`, `mercadolibre`, `tiktok`). Si falta, la API responde `409 ambiguous_sender`.",
    "Only when the same `from` exists on two channels (`whatsapp`, `messenger`, `instagram`, `telegram`, `sms`, `mercadolibre`, `tiktok`). Without it the API returns `409 ambiguous_sender`.",
    "Só quando o mesmo `from` existe em dois canais (`whatsapp`, `messenger`, `instagram`, `telegram`, `sms`, `mercadolibre`, `tiktok`). Sem ele a API responde `409 ambiguous_sender`.",
  )),
  phoneId: () => field("phone_id", "string", false, t(
    "ID de Easyhook del número (UUID). Alternativa antigua a `from`; si mandas los dos deben coincidir.",
    "Easyhook ID of the number (UUID). Older alternative to `from`; if you send both they must match.",
    "ID do número no Easyhook (UUID). Alternativa antiga a `from`; se enviar os dois, devem coincidir.",
  )),
  wabaId: () => field("waba_id", "string", false, t(
    "Cuenta de WhatsApp Business: UUID de Easyhook o ID de Meta. Alternativa a `from`.",
    "WhatsApp Business account: Easyhook UUID or Meta ID. Alternative to `from`.",
    "Conta do WhatsApp Business: UUID do Easyhook ou ID da Meta. Alternativa a `from`.",
  )),
  at: () => field("at", "string", false, t(
    "Fecha y hora ISO 8601 con al menos 30 segundos de anticipación. Sin zona horaria se interpreta como UTC. Ver [Programar envíos](/guides/scheduling#schedule).",
    "ISO 8601 date and time at least 30 seconds in the future. If you omit the time zone, Easyhook assumes UTC. See [Schedule messages](/guides/scheduling#schedule).",
    "Data e hora em ISO 8601 com pelo menos 30 segundos de antecedência. Sem fuso horário, o Easyhook usa UTC. Veja [Agendar envios](/guides/scheduling#schedule).",
  )),
  expiresAt: () => field("expires_at", "string", false, t(
    "Límite para iniciar un intento de envío. Usa una fecha ISO 8601 con zona horaria posterior a `at`. Por defecto, `at` + 15 minutos.",
    "Deadline for starting a send attempt. Use an ISO 8601 date and time with a time zone, later than `at`. Defaults to `at` + 15 minutes.",
    "Prazo para iniciar uma tentativa de envio. Use data e hora em ISO 8601 com fuso horário e posterior a `at`. O padrão é `at` + 15 minutos.",
  )),
  clientReference: () => field("client_reference", "string", false, t(
    "Tu identificador, hasta 200 caracteres. Vuelve en los webhooks del envío programado y de su entrega.",
    "Your identifier, up to 200 characters. Returned in the scheduled send and delivery webhooks.",
    "Seu identificador, até 200 caracteres. Volta nos webhooks do envio agendado e da entrega.",
  )),
  messageId: (required = true, what) => field("message_id", "string", required, what ?? t(
    "ID del mensaje del proveedor que llegó en el webhook. En WhatsApp es el `wamid`.",
    "Provider message ID from the webhook. On WhatsApp it is the `wamid`.",
    "ID da mensagem do provedor que chegou no webhook. No WhatsApp é o `wamid`.",
  )),
};

export const IDEMPOTENCY = t(
  "Manda `Idempotency-Key` con un valor estable por operación. Si repites la llamada con la misma llave, no se cobra dos veces y los programados devuelven el registro original.",
  "Send `Idempotency-Key` with a stable value per operation. Repeating the call with the same key is not charged twice, and scheduled sends return the original record.",
  "Envie `Idempotency-Key` com um valor estável por operação. Repetir a chamada com a mesma chave não cobra duas vezes, e os agendados devolvem o registro original.",
);

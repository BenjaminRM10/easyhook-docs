import { field, t } from "./common.mjs";

const ID = "8d4f2b6a-3e1c-4a7d-9f50-6c2b8e1a0d37";
const idParam = field("scheduledMessageId", "string", true, t("`scheduled_message.id` que devolvió el envío.", "`scheduled_message.id` returned by the send.", "`scheduled_message.id` devolvido pelo envio."));

export default {
  title: t("Envíos programados", "Scheduled messages", "Envios agendados"),
  intro: t(
    "Para programar, manda `at` en [Enviar un texto](/reference/messages#send-text), [un archivo](/reference/messages#send-media) o [una plantilla](/reference/messages#send-template). La API responde `202` con `scheduled_message.id`. Con ese ID consultas o cancelas. El paso a paso está en [Programar envíos](/guides/scheduling).",
    "To schedule, send `at` in [Send a text](/reference/messages#send-text), [media](/reference/messages#send-media) or [a template](/reference/messages#send-template). The API answers `202` with `scheduled_message.id`. Use that ID to check or cancel. The walkthrough is in [Schedule messages](/guides/scheduling).",
    "Para agendar, envie `at` em [Enviar um texto](/reference/messages#send-text), [mídia](/reference/messages#send-media) ou [um modelo](/reference/messages#send-template). A API responde `202` com `scheduled_message.id`. Com esse ID você consulta ou cancela. O passo a passo está em [Agendar envios](/guides/scheduling).",
  ),
  endpoints: [
    {
      id: "get-scheduled-message", method: "GET", path: "/v1/scheduled-messages/:scheduledMessageId", scope: "messages:read",
      title: t("Consultar un envío programado", "Get a scheduled message", "Consultar um envio agendado"),
      summary: t(
        "Devuelve el estado del envío: `scheduled`, `processing`, `sent`, `failed` o `cancelled`. Un envío vencido queda `failed` con `error.code: \"scheduled_message_expired\"`. Cuando se envía, `message_id` trae el `wamid` y `provider_status` avanza con la entrega.",
        "Returns the send status: `scheduled`, `processing`, `sent`, `failed` or `cancelled`. An expired send ends `failed` with `error.code: \"scheduled_message_expired\"`. Once sent, `message_id` holds the `wamid` and `provider_status` follows delivery.",
        "Devolve o status do envio: `scheduled`, `processing`, `sent`, `failed` ou `cancelled`. Um envio vencido fica `failed` com `error.code: \"scheduled_message_expired\"`. Depois de enviado, `message_id` traz o `wamid` e `provider_status` acompanha a entrega.",
      ),
      notes: [t(
        "Si falló, `error.fallback_allowed: true` indica que es seguro mandar una plantilla en su lugar. Con `delivery_state: \"unknown\"` no lo hagas: el mensaje pudo llegar.",
        "If it failed, `error.fallback_allowed: true` means it is safe to send a template instead. With `delivery_state: \"unknown\"` do not: the message may have arrived.",
        "Se falhou, `error.fallback_allowed: true` indica que é seguro mandar um modelo no lugar. Com `delivery_state: \"unknown\"` não faça: a mensagem pode ter chegado.",
      ), t(
        "Las llaves antiguas con `messages:write` también pueden consultar.",
        "Older keys with `messages:write` can also read it.",
        "Chaves antigas com `messages:write` também podem consultar.",
      )],
      params: [idParam],
      example: { path: `/v1/scheduled-messages/${ID}` },
      response: { status: 200, body: { scheduled_message: { id: ID, client_reference: t("recordatorio-cita-311", "appointment-reminder-311", "lembrete-consulta-311"), kind: "whatsapp_template", status: "sent", scheduled_at: "2027-01-09T15:00:00.000Z", expires_at: "2027-01-09T15:30:00.000Z", attempt_count: 0, message_id: "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY", provider_status: "delivered", provider_status_at: "2027-01-09T15:00:03.000Z", sent_at: "2027-01-09T15:00:01.000Z", created_at: "2027-01-08T18:00:00.000Z", updated_at: "2027-01-09T15:00:03.000Z" } } },
      errors: ["scheduled_message_not_found"],
    },
    {
      id: "cancel-scheduled-message", method: "DELETE", path: "/v1/scheduled-messages/:scheduledMessageId", scope: "messages:write",
      title: t("Cancelar un envío programado", "Cancel a scheduled message", "Cancelar um envio agendado"),
      summary: t("Cancela un envío que sigue en `scheduled`. Si ya empezó a procesarse, ya no se puede.", "Cancels a send still in `scheduled`. Once processing starts it can no longer be cancelled.", "Cancela um envio ainda em `scheduled`. Depois que o processamento começa, não dá mais."),
      params: [idParam],
      example: { path: `/v1/scheduled-messages/${ID}` },
      response: { status: 200, body: { ok: true, scheduled_message: { id: ID, status: "cancelled" } } },
      errors: ["scheduled_message_not_found", "scheduled_message_not_cancellable"],
    },
  ],
};

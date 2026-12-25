import { SAMPLE, field, t } from "./common.mjs";

const fromField = field("from", "string", true, t(
  "Número de WhatsApp de tu organización. El consentimiento se guarda por cuenta de WhatsApp Business: no se comparte entre cuentas. También acepta `phone_id` o `waba_id`.",
  "WhatsApp number in your organization. Consent is stored per WhatsApp Business account and never shared across accounts. `phone_id` or `waba_id` also work.",
  "Número de WhatsApp da sua organização. O consentimento é guardado por conta do WhatsApp Business e não é compartilhado entre contas. `phone_id` ou `waba_id` também funcionam.",
));
const copyField = field("copy", "object", false, t(
  "Textos del Flow: `language` (`es`, `en`, `pt-BR`), `business_name`, `opt_in_message_body`, `opt_in_message_cta`, `opt_in_screen_title`, `opt_in_heading`, `opt_in_body`, los mismos con `opt_out_` y `footer`. `{business_name}` se reemplaza.",
  "Flow texts: `language` (`es`, `en`, `pt-BR`), `business_name`, `opt_in_message_body`, `opt_in_message_cta`, `opt_in_screen_title`, `opt_in_heading`, `opt_in_body`, the same with `opt_out_`, and `footer`. `{business_name}` is replaced.",
  "Textos do Flow: `language` (`es`, `en`, `pt-BR`), `business_name`, `opt_in_message_body`, `opt_in_message_cta`, `opt_in_screen_title`, `opt_in_heading`, `opt_in_body`, os mesmos com `opt_out_` e `footer`. `{business_name}` é substituído.",
));
const keywords = field("custom_keywords", "array", false, t("Frases extra que inician una baja, además de las fijas de Easyhook.", "Extra phrases that start an opt-out, on top of Easyhook's fixed ones.", "Frases extras que iniciam um descadastro, além das fixas do Easyhook."));
const auto = field("auto_opt_in_enabled", "boolean", false, t("Manda el Flow de opt-in 23 horas después del primer mensaje de cada contacto, si sigue abierta la ventana.", "Sends the opt-in Flow 23 hours after each contact's first message, if the window is still open.", "Envia o Flow de opt-in 23 horas depois da primeira mensagem de cada contato, se a janela ainda estiver aberta."));
const config = { id: "e1f2a3b4-c5d6-4e7f-8a9b-0c1d2e3f4a5b", waba_id: "3c8e1f20-6a4b-4d7e-8f19-2b5c0d9a7e43", enabled: true, auto_opt_in_enabled: false, flow_local_id: "9b7c2f0e-1d4a-4c55-8e2b-6a3f1c9d0e72", flow_name: "easyhook_consent_preferences", fixed_keywords: ["stop", "unsubscribe", "baja", "dame de baja", "no me contactes", "…"], custom_keywords: [t("ya no me manden promociones", "stop sending me promotions", "parem de mandar promoções")], copy: { language: t("es", "en", "pt-BR"), business_name: t("Tienda Ejemplo", "Example Store", "Loja Exemplo") }, status: "active", last_error: null };

export default {
  title: t("Consentimiento", "Consent", "Consentimento"),
  intro: t(
    "Easyhook guarda si cada contacto aceptó (`opt_in`) o rechazó (`opt_out`) mensajes de servicio y de marketing. Con opt-out, las plantillas se bloquean con `recipient_opted_out`. Puedes registrar el consentimiento que ya juntaste en tu sitio o CRM, o usar los Flows de Easyhook para pedirlo dentro de WhatsApp. El paso a paso está en [Consentimiento](/guides/consent).\n\nEl registro de Easyhook es una protección operativa. Juntar un permiso válido sigue siendo responsabilidad de tu organización.",
    "Easyhook stores whether each contact accepted (`opt_in`) or declined (`opt_out`) service and marketing messages. With an opt-out, templates are blocked with `recipient_opted_out`. You can record consent you already collected on your site or CRM, or use Easyhook's Flows to ask for it inside WhatsApp. The walkthrough is in [Consent](/guides/consent).\n\nEasyhook's record is an operational safeguard. Collecting valid permission is still your organization's responsibility.",
    "O Easyhook guarda se cada contato aceitou (`opt_in`) ou recusou (`opt_out`) mensagens de serviço e de marketing. Com opt-out, os modelos são bloqueados com `recipient_opted_out`. Você pode registrar o consentimento que já coletou no seu site ou CRM, ou usar os Flows do Easyhook para pedi-lo dentro do WhatsApp. O passo a passo está em [Consentimento](/guides/consent).\n\nO registro do Easyhook é uma proteção operacional. Coletar uma permissão válida continua sendo responsabilidade da sua organização.",
  ),
  endpoints: [
    {
      id: "record-consent", method: "POST", path: "/v1/consent", scope: "messages:write | telephony:write",
      title: t("Registrar consentimiento", "Record consent", "Registrar consentimento"),
      summary: t(
        "Guarda un opt-in u opt-out que obtuviste fuera de Easyhook. Un `opt_in` necesita `evidence`: qué aceptó la persona y cuándo. Para consentimiento de llamadas usa `channel: \"voice\"` y el permiso `telephony:write`.",
        "Stores an opt-in or opt-out you obtained outside Easyhook. An `opt_in` needs `evidence`: what the person accepted and when. For call consent use `channel: \"voice\"` and the `telephony:write` permission.",
        "Guarda um opt-in ou opt-out obtido fora do Easyhook. Um `opt_in` precisa de `evidence`: o que a pessoa aceitou e quando. Para consentimento de chamadas use `channel: \"voice\"` e a permissão `telephony:write`.",
      ),
      body: [
        fromField,
        field("to", "string", true, t("Teléfono o BSUID del contacto.", "Contact phone or BSUID.", "Telefone ou BSUID do contato.")),
        field("scope", "string", true, t("`service` o `marketing`. Otro valor responde `missing_required_fields`.", "`service` or `marketing`. Any other value returns `missing_required_fields`.", "`service` ou `marketing`. Outro valor responde `missing_required_fields`.")),
        field("status", "string", true, t("`opt_in`, `opt_out` o `pending_opt_out`.", "`opt_in`, `opt_out` or `pending_opt_out`.", "`opt_in`, `opt_out` ou `pending_opt_out`.")),
        field("evidence", "object", false, t("Obligatorio con `opt_in`. Por ejemplo, versión del formulario, URL y hora.", "Required with `opt_in`. For example, form version, URL and time.", "Obrigatório com `opt_in`. Por exemplo, versão do formulário, URL e horário.")),
        field("source", "string", false, t("De dónde vino, por ejemplo `customer_form`.", "Where it came from, for example `customer_form`.", "De onde veio, por exemplo `customer_form`.")),
        field("captured_at", "string", false, t("Cuándo lo obtuviste (ISO 8601).", "When you obtained it (ISO 8601).", "Quando foi obtido (ISO 8601).")),
        field("channel", "string", false, t("`voice` para consentimiento de llamadas. Por defecto, WhatsApp.", "`voice` for call consent. Defaults to WhatsApp.", "`voice` para consentimento de chamadas. Padrão: WhatsApp.")),
      ],
      example: { body: { from: SAMPLE.from, to: SAMPLE.to, scope: "marketing", status: "opt_in", source: "customer_form", evidence: { form: t("registro-tienda-v3", "store-signup-v3", "cadastro-loja-v3"), url: t("https://example.com/registro", "https://example.com/signup", "https://example.com/cadastro"), accepted_at: "2027-01-08T18:00:00.000Z" } } },
      response: { status: 200, body: { ok: true, consent: { tenantId: "00000000-0000-4000-8000-000000000001", wabaId: "3c8e1f20-6a4b-4d7e-8f19-2b5c0d9a7e43", phoneId: "7a1c9e40-2b6d-4f8a-9c3e-5d1b0a7f6e21", recipient: SAMPLE.to, scope: "marketing", status: "opt_in", contactId: "2f8e6d4c-1b3a-4c5e-9d7f-0a1b2c3d4e5f", previousStatus: "unknown", changed: true } }, note: t("Esta respuesta usa nombres en camelCase, a diferencia del resto de la API. `changed: false` indica que el estado ya era ese.", "This response uses camelCase names, unlike the rest of the API. `changed: false` means the status was already that.", "Esta resposta usa nomes em camelCase, diferente do resto da API. `changed: false` indica que o status já era esse.") },
      errors: ["consent_evidence_required", "phone_not_found", "voice_sender_not_found", "invalid_voice_consent_fields"],
    },
    {
      id: "send-consent-flow", method: "POST", path: "/v1/consent", scope: "messages:write",
      title: t("Pedir consentimiento por WhatsApp", "Ask for consent on WhatsApp", "Pedir consentimento pelo WhatsApp"),
      summary: t(
        "Con `mode`, la misma ruta envía el Flow de Easyhook para aceptar (`opt_in`) o dejar de recibir (`opt_out`) mensajes. Necesita la ventana de 24 horas abierta y el consentimiento [activado](#enable-consent). La respuesta del cliente se guarda sola y llega como `consent.updated`.",
        "With `mode`, the same route sends Easyhook's Flow to accept (`opt_in`) or stop (`opt_out`) messages. It needs an open 24-hour window and consent [enabled](#enable-consent). The answer is stored automatically and arrives as `consent.updated`.",
        "Com `mode`, a mesma rota envia o Flow do Easyhook para aceitar (`opt_in`) ou deixar de receber (`opt_out`) mensagens. Precisa da janela de 24 horas aberta e do consentimento [ativado](#enable-consent). A resposta do cliente é guardada sozinha e chega como `consent.updated`.",
      ),
      body: [
        fromField,
        field("to", "string", true, t("Teléfono o BSUID del contacto.", "Contact phone or BSUID.", "Telefone ou BSUID do contato.")),
        field("mode", "string", true, t("`opt_in` u `opt_out`.", "`opt_in` or `opt_out`.", "`opt_in` ou `opt_out`.")),
        field("body", "string", false, t("Texto del mensaje solo para este envío.", "Message text for this send only.", "Texto da mensagem só para este envio.")),
        field("cta", "string", false, t("Texto del botón solo para este envío.", "Button text for this send only.", "Texto do botão só para este envio.")),
      ],
      example: { body: { from: SAMPLE.from, to: SAMPLE.to, mode: "opt_in" } },
      response: { status: 200, body: { ok: true, accepted: true, delivery_status: "pending", wamid: SAMPLE.wamid }, note: t("`accepted` significa que Meta recibió el envío, no que el cliente ya lo vio.", "`accepted` means Meta took the send, not that the customer has seen it.", "`accepted` significa que a Meta recebeu o envio, não que o cliente já viu.") },
      errors: ["consent_not_enabled", "customer_service_window_closed", "phone_not_found"],
    },
    {
      id: "get-consent-status", method: "GET", path: "/v1/consent/status", scope: "messages:read",
      title: t("Consultar el consentimiento de un contacto", "Get a contact's consent", "Consultar o consentimento de um contato"),
      summary: t(
        "Devuelve el estado de `service` y `marketing`: `opt_in`, `opt_out` o `unknown`. `unknown` significa que no hay registro, no que aceptó. No devuelve la evidencia.",
        "Returns the `service` and `marketing` status: `opt_in`, `opt_out` or `unknown`. `unknown` means there is no record, not that they accepted. Evidence is not returned.",
        "Devolve o status de `service` e `marketing`: `opt_in`, `opt_out` ou `unknown`. `unknown` significa que não há registro, não que aceitou. A evidência não é devolvida.",
      ),
      query: [fromField, field("contact", "string", true, t("Teléfono o BSUID del contacto. También acepta `to`.", "Contact phone or BSUID. `to` also works.", "Telefone ou BSUID do contato. `to` também funciona."))],
      example: { query: { from: SAMPLE.from, contact: SAMPLE.to } },
      response: { status: 200, body: { consent: { contact: SAMPLE.to, account: { id: "109876543210987" }, service: { status: "opt_in", updated_at: "2027-01-08T18:00:00.000Z", source: "whatsapp_flow", pending_opt_out: false, pending_opt_out_at: null, pending_opt_out_expires_at: null }, marketing: { status: "unknown", updated_at: null, source: null, pending_opt_out: false, pending_opt_out_at: null, pending_opt_out_expires_at: null } } } },
      errors: ["phone_not_found"],
    },
    {
      id: "enable-consent", method: "POST", path: "/v1/consent/enable", scope: "flows:write",
      title: t("Activar los Flows de consentimiento", "Enable consent Flows", "Ativar os Flows de consentimento"),
      summary: t(
        "Crea y publica en Meta dos Flows (uno para aceptar, otro para darse de baja) y activa el consentimiento en la cuenta de WhatsApp Business. Si cambias los textos, vuelve a llamarla: Meta no deja editar un Flow publicado y se crea una versión nueva.",
        "Creates and publishes two Flows in Meta (one to accept, one to opt out) and enables consent on the WhatsApp Business account. If you change the texts, call it again: Meta does not allow editing a published Flow, so a new version is created.",
        "Cria e publica na Meta dois Flows (um para aceitar, outro para descadastrar) e ativa o consentimento na conta do WhatsApp Business. Se mudar os textos, chame de novo: a Meta não deixa editar um Flow publicado e uma versão nova é criada.",
      ),
      body: [fromField, copyField, auto, keywords],
      example: { body: { from: SAMPLE.from, copy: { language: t("es", "en", "pt-BR"), business_name: t("Tienda Ejemplo", "Example Store", "Loja Exemplo") } } },
      response: { status: 200, body: { ok: true, config } },
      errors: ["phone_not_found", "waba_not_found"],
    },
    {
      id: "get-consent-config", method: "GET", path: "/v1/consent/config", scope: "flows:read",
      title: t("Consultar la configuración", "Get the configuration", "Consultar a configuração"),
      summary: t("Devuelve si el consentimiento está activo, los textos y las palabras de baja de la cuenta de WhatsApp Business.", "Returns whether consent is enabled, the texts and the opt-out keywords of the WhatsApp Business account.", "Devolve se o consentimento está ativo, os textos e as palavras de descadastro da conta do WhatsApp Business."),
      query: [fromField],
      example: { query: { from: SAMPLE.from } },
      response: { status: 200, body: { config } },
      errors: ["phone_not_found"],
    },
    {
      id: "update-consent-config", method: "PATCH", path: "/v1/consent/config", scope: "flows:write",
      title: t("Cambiar la configuración", "Update the configuration", "Alterar a configuração"),
      summary: t("Guarda textos, palabras de baja y el opt-in automático. Los Flows publicados no cambian hasta que llames a [Activar](#enable-consent) otra vez.", "Saves texts, opt-out keywords and automatic opt-in. Published Flows do not change until you call [Enable](#enable-consent) again.", "Salva textos, palavras de descadastro e o opt-in automático. Os Flows publicados não mudam até chamar [Ativar](#enable-consent) de novo."),
      body: [fromField, copyField, auto, keywords],
      example: { body: { from: SAMPLE.from, custom_keywords: [t("ya no me manden promociones", "stop sending me promotions", "parem de mandar promoções")] } },
      response: { status: 200, body: { ok: true, config } },
      errors: ["phone_not_found"],
    },
  ],
};

import { SAMPLE, field, t } from "./common.mjs";

const LOCAL = "9b7c2f0e-1d4a-4c55-8e2b-6a3f1c9d0e72";
const fromField = (where) => field("from", "string", true, t(
  `Número de WhatsApp de tu organización${where}. También acepta \`phone_id\` o \`waba_id\`.`,
  `WhatsApp number in your organization${where === " (query o cuerpo)" ? " (query or body)" : ""}. \`phone_id\` or \`waba_id\` also work.`,
  `Número de WhatsApp da sua organização${where === " (query o cuerpo)" ? " (query ou corpo)" : ""}. \`phone_id\` ou \`waba_id\` também funcionam.`,
));
const flowId = field("flowId", "string", true, t("`id` local que devuelve [Listar Flows](#list-flows).", "Local `id` returned by [List Flows](#list-flows).", "`id` local que [Listar Flows](#list-flows) devolve."));
const flow = { id: LOCAL, flow_id: "1187654321098765", name: t("encuesta_servicio", "service_survey", "pesquisa_servico"), status: "PUBLISHED", categories: ["SURVEY"], data: {}, synced_at: "2027-01-08T15:00:00.000Z", created_at: "2027-01-02T18:00:00.000Z", updated_at: "2027-01-08T15:00:00.000Z" };

export default {
  title: t("Flows", "Flows", "Flows"),
  intro: t(
    "Un Flow es un formulario de varias pantallas dentro de WhatsApp: encuestas, citas, registro. Vive en la cuenta de WhatsApp Business. Para mandarlo a un cliente usa [Enviar un Flow](/reference/messages#send-flow). Cada respuesta se guarda y llega por webhook como `flow.submitted`.",
    "A Flow is a multi-screen form inside WhatsApp: surveys, bookings, sign-ups. It lives in the WhatsApp Business account. To send one to a customer use [Send a Flow](/reference/messages#send-flow). Each answer is stored and delivered by webhook as `flow.submitted`.",
    "Um Flow é um formulário de várias telas dentro do WhatsApp: pesquisas, agendamentos, cadastro. Fica na conta do WhatsApp Business. Para mandar a um cliente use [Enviar um Flow](/reference/messages#send-flow). Cada resposta é guardada e chega por webhook como `flow.submitted`.",
  ),
  endpoints: [
    {
      id: "list-flows", method: "GET", path: "/v1/flows", scope: "flows:read",
      title: t("Listar Flows", "List Flows", "Listar Flows"),
      summary: t("Devuelve los Flows de la cuenta de WhatsApp Business de `from`.", "Returns the Flows of `from`'s WhatsApp Business account.", "Devolve os Flows da conta do WhatsApp Business de `from`."),
      query: [fromField("")],
      example: { query: { from: SAMPLE.from } },
      response: { status: 200, body: { flows: [flow] }, note: t("`id` es local; `flow_id` es el ID de Meta.", "`id` is local; `flow_id` is Meta's ID.", "`id` é local; `flow_id` é o ID da Meta.") },
      errors: ["phone_not_found", "waba_not_found"],
    },
    {
      id: "sync-flows", method: "POST", path: "/v1/flows/sync", scope: "flows:write",
      title: t("Sincronizar con Meta", "Sync with Meta", "Sincronizar com a Meta"),
      summary: t("Trae de Meta los Flows de la cuenta y actualiza los locales.", "Pulls the account's Flows from Meta and refreshes the local copies.", "Traz da Meta os Flows da conta e atualiza as cópias locais."),
      body: [fromField("")],
      example: { body: { from: SAMPLE.from } },
      response: { status: 200, body: { ok: true, count: 2 } },
      errors: ["phone_not_found", "waba_not_found"],
    },
    {
      id: "create-flow", method: "POST", path: "/v1/flows", scope: "flows:write",
      title: t("Crear un Flow", "Create a Flow", "Criar um Flow"),
      summary: t("Crea el Flow en Meta como borrador (`DRAFT`). Para enviarlo, primero [publícalo](#publish-flow).", "Creates the Flow in Meta as a draft (`DRAFT`). [Publish it](#publish-flow) before sending.", "Cria o Flow na Meta como rascunho (`DRAFT`). [Publique](#publish-flow) antes de enviar."),
      body: [
        fromField(""),
        field("name", "string", true, t("Nombre del Flow en Meta.", "Flow name in Meta.", "Nome do Flow na Meta.")),
        field("categories", "array", true, t("Categorías de Meta: `SIGN_UP`, `SIGN_IN`, `APPOINTMENT_BOOKING`, `LEAD_GENERATION`, `CONTACT_US`, `CUSTOMER_SUPPORT`, `SURVEY` u `OTHER`.", "Meta categories: `SIGN_UP`, `SIGN_IN`, `APPOINTMENT_BOOKING`, `LEAD_GENERATION`, `CONTACT_US`, `CUSTOMER_SUPPORT`, `SURVEY` or `OTHER`.", "Categorias da Meta: `SIGN_UP`, `SIGN_IN`, `APPOINTMENT_BOOKING`, `LEAD_GENERATION`, `CONTACT_US`, `CUSTOMER_SUPPORT`, `SURVEY` ou `OTHER`.")),
        field("flow_json", "object", false, t("Definición del Flow (pantallas y campos) en el formato de Meta.", "Flow definition (screens and fields) in Meta's format.", "Definição do Flow (telas e campos) no formato da Meta.")),
        field("endpoint_uri", "string", false, t("URL de intercambio de datos, solo si el Flow consulta a tu servidor.", "Data-exchange URL, only if the Flow calls your server.", "URL de troca de dados, só se o Flow consulta o seu servidor.")),
      ],
      example: { body: { from: SAMPLE.from, name: t("encuesta_servicio", "service_survey", "pesquisa_servico"), categories: ["SURVEY"] } },
      response: { status: 201, body: { ok: true, flow_id: "1187654321098765", status: "DRAFT" } },
      errors: ["waba_not_found", "meta_flow_create_failed"],
    },
    {
      id: "publish-flow", method: "POST", path: "/v1/flows/:flowId/publish", scope: "flows:write",
      title: t("Publicar un Flow", "Publish a Flow", "Publicar um Flow"),
      summary: t("Publica el Flow en Meta. Un Flow publicado ya no se puede editar ni borrar.", "Publishes the Flow in Meta. A published Flow can no longer be edited or deleted.", "Publica o Flow na Meta. Um Flow publicado não pode mais ser editado nem apagado."),
      params: [flowId], body: [fromField("")],
      example: { path: `/v1/flows/${LOCAL}/publish`, body: { from: SAMPLE.from } },
      response: { status: 200, body: { ok: true, flow_id: "1187654321098765", published: true } },
      errors: ["flow_not_found", "meta_flow_publish_failed"],
    },
    {
      id: "delete-flow", method: "DELETE", path: "/v1/flows/:flowId", scope: "flows:write",
      title: t("Borrar un Flow", "Delete a Flow", "Apagar um Flow"),
      summary: t("Borra un Flow en borrador en Meta y en Easyhook. Meta no permite borrar los publicados.", "Deletes a draft Flow in Meta and in Easyhook. Meta does not allow deleting published ones.", "Apaga um Flow em rascunho na Meta e no Easyhook. A Meta não permite apagar os publicados."),
      params: [flowId], query: [fromField("")],
      example: { path: `/v1/flows/${LOCAL}`, query: { from: SAMPLE.from } },
      response: { status: 200, body: { ok: true, flow_id: "1187654321098765", deleted: true, local_deleted: true } },
      errors: ["flow_not_found", "flow_delete_only_draft", "meta_flow_delete_failed"],
    },
    {
      id: "list-flow-submissions", method: "GET", path: "/v1/flows/:flowId/submissions", scope: "flows:read",
      title: t("Listar respuestas", "List submissions", "Listar respostas"),
      summary: t("Devuelve las respuestas guardadas de un Flow. `flow_token` es el que mandaste al enviarlo.", "Returns the stored answers of a Flow. `flow_token` is the one you sent with it.", "Devolve as respostas guardadas de um Flow. `flow_token` é o que você mandou no envio."),
      params: [flowId], query: [fromField("")],
      example: { path: `/v1/flows/${LOCAL}/submissions`, query: { from: SAMPLE.from } },
      response: { status: 200, body: { submissions: [{ id: "5d3e9a71-2c4b-4e8f-a1d6-7b0c9e2f4a13", flow_token: t("pedido-A-1024", "order-A-1024", "pedido-A-1024"), contact_wa_id: SAMPLE.to, action: "complete", screen: t("GRACIAS", "THANK_YOU", "OBRIGADO"), data: t({ calificacion: "5" }, { rating: "5" }, { avaliacao: "5" }), created_at: "2027-01-08T20:00:00.000Z" }] } },
      errors: ["phone_not_found", "flow_not_found"],
    },
  ],
};

import { field, t } from "./common.mjs";

const ID = "0c2b6f9e-7a41-4d1e-9b35-8f2a6d4c1e90";
const asset = { id: ID, name: "catalogo-2027", channel: "whatsapp", type: "document", mime_type: "application/pdf", file_name: "catalogo-2027.pdf", size_bytes: 482113, sha256: "9f2c4e1a…", retention_policy: "permanent", expires_at: null, download_url: `https://api.easyhook.dev/v1/media/${ID}/download` };

export default {
  title: t("Medios", "Media", "Mídia"),
  intro: t(
    "La biblioteca guarda archivos que reutilizas por nombre en cualquier envío (`media_name`). No expiran. Cada dueño tiene 1 GB incluido; lo que pase se cobra a 3 MXN por GB al mes.\n\nLos archivos que mandan tus clientes también se descargan con estas rutas. Llegan en los webhooks con `media_asset_id`.",
    "The library stores files you reuse by name in any send (`media_name`). They do not expire. Each owner has 1 GB included; beyond that it costs 3 MXN per GB per month.\n\nFiles your customers send are downloaded with these routes too. They arrive in webhooks with `media_asset_id`.",
    "A biblioteca guarda arquivos que você reutiliza pelo nome em qualquer envio (`media_name`). Não expiram. Cada dono tem 1 GB incluído; o que passar custa 3 MXN por GB ao mês.\n\nOs arquivos que seus clientes enviam também são baixados com estas rotas. Chegam nos webhooks com `media_asset_id`.",
  ),
  endpoints: [
    {
      id: "upload-media",
      method: "POST",
      path: "/v1/media",
      scope: "media:write",
      title: t("Subir un archivo a la biblioteca", "Upload a file to the library", "Enviar um arquivo para a biblioteca"),
      summary: t(
        "Guarda un archivo con un nombre único en tu organización. Después lo envías con `media_name`.",
        "Stores a file under a unique name in your organization. Then send it with `media_name`.",
        "Guarda um arquivo com um nome único na sua organização. Depois envie com `media_name`.",
      ),
      notes: [t(
        "Límites: imagen JPEG, PNG o WebP hasta 5 MB; sticker WebP hasta 5 MB; video MP4 o 3GPP, audio y documento hasta 25 MB.",
        "Limits: JPEG, PNG or WebP image up to 5 MB; WebP sticker up to 5 MB; MP4 or 3GPP video, audio and document up to 25 MB.",
        "Limites: imagem JPEG, PNG ou WebP até 5 MB; figurinha WebP até 5 MB; vídeo MP4 ou 3GPP, áudio e documento até 25 MB.",
      )],
      body: [
        field("name", "string", true, t("Nombre único: minúsculas, números, `_`, `.` o `-`.", "Unique name: lowercase letters, numbers, `_`, `.` or `-`.", "Nome único: minúsculas, números, `_`, `.` ou `-`.")),
        field("type", "string", true, t("`image`, `video`, `audio`, `document` o `sticker`.", "`image`, `video`, `audio`, `document` or `sticker`.", "`image`, `video`, `audio`, `document` ou `sticker`.")),
        field("file_name", "string", true, t("Nombre del archivo.", "File name.", "Nome do arquivo.")),
        field("file_type", "string", true, t("Tipo MIME.", "MIME type.", "Tipo MIME.")),
        field("file_base64", "string", true, t("Contenido en base64. En la terminal: `base64 -w 0 archivo.pdf`.", "Contents in base64. In a terminal: `base64 -w 0 archivo.pdf`.", "Conteúdo em base64. No terminal: `base64 -w 0 archivo.pdf`.")),
      ],
      example: { body: { name: "logo", type: "image", file_name: "logo.png", file_type: "image/png", file_base64: "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==" } },
      response: { status: 201, body: { ok: true, media: { ...asset, name: "logo", type: "image", mime_type: "image/png", file_name: "logo.png", size_bytes: 70 }, storage: { included_bytes: 1073741824, used_bytes: 482183, overage_price_mxn_per_gb: 3, billed_monthly: true } } },
      errors: ["media_name_already_exists", "unsupported_or_too_large_media", "invalid_file_base64"],
    },
    {
      id: "list-media",
      method: "GET",
      path: "/v1/media",
      scope: "media:read",
      title: t("Listar la biblioteca", "List the library", "Listar a biblioteca"),
      summary: t("Devuelve los archivos de la biblioteca con su `download_url`.", "Returns the library files with their `download_url`.", "Devolve os arquivos da biblioteca com o `download_url`."),
      example: {},
      response: { status: 200, body: { media: [asset] } },
    },
    {
      id: "download-media",
      method: "GET",
      path: "/v1/media/:mediaAssetId/download",
      scope: "media:read",
      title: t("Descargar un archivo", "Download a file", "Baixar um arquivo"),
      summary: t(
        "Devuelve los bytes de un archivo de la biblioteca o de uno que recibiste. Descárgalo desde tu servidor: la llave no debe ir en el navegador.",
        "Returns the bytes of a library file or of one you received. Download it from your server: the key must not reach the browser.",
        "Devolve os bytes de um arquivo da biblioteca ou de um recebido. Baixe pelo seu servidor: a chave não deve ir para o navegador.",
      ),
      notes: [t(
        "Con `?redirect=1` responde `302` a una URL firmada que vence en 5 minutos. No la guardes ni la compartas.",
        "With `?redirect=1` it answers `302` to a signed URL that expires in 5 minutes. Do not store or share it.",
        "Com `?redirect=1` responde `302` para uma URL assinada que vence em 5 minutos. Não guarde nem compartilhe.",
      ), t(
        "Cada dueño tiene 10 GB de descargas al mes; después, 3 MXN por GB.",
        "Each owner has 10 GB of downloads per month; after that, 3 MXN per GB.",
        "Cada dono tem 10 GB de downloads por mês; depois, 3 MXN por GB.",
      )],
      params: [field("mediaAssetId", "string", true, t("`media_asset_id` del archivo.", "The file's `media_asset_id`.", "O `media_asset_id` do arquivo."))],
      query: [field("redirect", "string", false, t("`1` para recibir una URL firmada en vez de los bytes.", "`1` to get a signed URL instead of the bytes.", "`1` para receber uma URL assinada em vez dos bytes."))],
      example: { path: `/v1/media/${ID}/download`, output: "catalogo-2027.pdf" },
      response: { status: 200, note: t("El cuerpo es el archivo, con su `Content-Type`.", "The body is the file, with its `Content-Type`.", "O corpo é o arquivo, com o `Content-Type`.") },
      errors: ["media_asset_not_found"],
    },
    {
      id: "delete-media",
      method: "DELETE",
      path: "/v1/media/:mediaAssetId",
      scope: "media:write",
      title: t("Borrar un archivo", "Delete a file", "Apagar um arquivo"),
      summary: t("Borra un archivo de la biblioteca. Los mensajes ya enviados no cambian.", "Deletes a library file. Messages already sent are not affected.", "Apaga um arquivo da biblioteca. Mensagens já enviadas não mudam."),
      params: [field("mediaAssetId", "string", true, t("`id` del archivo.", "File `id`.", "`id` do arquivo."))],
      example: { path: `/v1/media/${ID}` },
      response: { status: 200, body: { ok: true } },
      errors: ["media_asset_not_found"],
    },
  ],
};

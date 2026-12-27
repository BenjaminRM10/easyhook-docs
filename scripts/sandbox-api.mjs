// Local Easyhook API for the documentation tests. It runs the real handlers from the
// sibling API repo (built `dist/`) with in-memory stores and a fake Meta Graph API,
// so examples hit real validation without touching production or customer data.
//
//   node scripts/sandbox-api.mjs            # listens on 127.0.0.1:8787
//   import { startSandbox } from "./sandbox-api.mjs"
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const apiDir = path.resolve(root, process.env.EASYHOOK_API_DIR ?? "../easyhook");
const dist = (file) => pathToFileURL(path.join(apiDir, "dist", file)).href;

export const SANDBOX_KEY = "eh_test_docs_sandbox";
export const TENANT = "00000000-0000-4000-8000-000000000001";
const now = () => new Date().toISOString();

function assertFreshBuild() {
  const built = fs.statSync(path.join(apiDir, "dist/app.js")).mtimeMs;
  const source = fs.statSync(path.join(apiDir, "src/app.ts")).mtimeMs;
  if (source > built) throw new Error(`The API build is older than src/app.ts. Run: (cd ${apiDir} && npm run build)`);
}

export async function startSandbox({ port = 8787, host = "127.0.0.1" } = {}) {
  assertFreshBuild();
  const { buildApp } = await import(dist("app.js"));
  const { NoopApiKeyStore } = await import(dist("stores/api-keys.js"));
  const { NoopChannelStore } = await import(dist("stores/channels.js"));
  const { NoopWalletStore } = await import(dist("stores/wallet.js"));
  const { MemorySecretVault } = await import(dist("security/secrets.js"));
  const { MetaGraphClient } = await import(dist("meta/graph-client.js"));
  const { NoopMediaAssetStore } = await import(dist("stores/media-assets.js"));

  const phone = {
    tenantId: TENANT, phoneId: "7a1c9e40-2b6d-4f8a-9c3e-5d1b0a7f6e21", phoneNumberId: "109876543210987",
    displayPhone: "15550100002", wabaId: "3c8e1f20-6a4b-4d7e-8f19-2b5c0d9a7e43", metaWabaId: "102938475610293", tokenRef: "sandbox-token",
  };
  const options = [{ displayPhone: phone.displayPhone, phoneId: phone.phoneId, wabaId: phone.wabaId, metaPhoneNumberId: phone.phoneNumberId,
    metaWabaId: phone.metaWabaId, phoneName: "Ventas", wabaName: "Tienda", businessName: "Tienda Ejemplo" }];
  const channels = [
    { id: "6f1d7a52-0c4e-4f3b-9a51-2d7f0c3b8e11", tenantId: TENANT, status: "active", provider: "messenger", externalId: "1784140173180435", handle: null, metadata: { token_ref: "sandbox-token" } },
    { id: "0b7e3d91-5c2a-4e6f-8d14-9a3c1f7b2e50", tenantId: TENANT, status: "active", provider: "gmail", externalId: "ventas@example.com", handle: null, metadata: {} },
    { id: "1c8f4e02-6d3b-4f7a-9e25-0b4c2d8a6f31", tenantId: TENANT, status: "active", provider: "telegram", externalId: "@tienda_ejemplo_bot", handle: "@tienda_ejemplo_bot", metadata: {} },
  ];
  const secretVault = new MemorySecretVault();
  secretVault.getTenantSecret = async () => "sandbox-token";

  const metaFetch = async (url, init = {}) => {
    const body = { messages: [{ id: "wamid.HBgLMTU1NTAxMDAwMDMVAgASGBQzQUY" }], message_id: "m_9QzA1b", recipient_id: "27481212444850810", success: true, id: "1234567890", data: [] };
    return new Response(JSON.stringify(body), { status: 200, headers: { "content-type": "application/json" } });
  };

  // One stored PDF so download examples return real bytes.
  const pdf = Buffer.from("%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n");
  const asset = { id: "0c2b6f9e-7a41-4d1e-9b35-8f2a6d4c1e90", tenantId: TENANT, name: "catalogo-2027", channel: "whatsapp", mediaType: "document",
    mimeType: "application/pdf", originalFileName: "catalogo-2027.pdf", sizeBytes: pdf.byteLength, sha256: "sandbox", retentionPolicy: "permanent",
    expiresAt: null, metadata: {}, direction: "in", createdAt: now(), updatedAt: now() };
  const mediaAssetStore = Object.assign(new NoopMediaAssetStore(), {
    getMediaAsset: async (tenantId, id) => (tenantId === TENANT && id === asset.id ? asset : null),
    getMediaAssetByName: async (tenantId, name) => (tenantId === TENANT && name === asset.name ? asset : null),
    listMediaAssets: async (tenantId) => (tenantId === TENANT ? [asset] : []),
    createSignedMediaAssetUrl: async (tenantId, id) => (tenantId === TENANT && id === asset.id ? "https://example.com/catalogo-2027.pdf" : null),
    downloadMediaAsset: async (tenantId, id) => (tenantId === TENANT && id === asset.id ? { asset, bytes: new Uint8Array(pdf) } : null),
    recordMediaAccess: async () => {},
  });

  const app = await buildApp({
    mediaAssetStore,
    logLevel: "silent",
    adminToken: "sandbox-admin",
    metaWebhookVerifyToken: "sandbox",
    easyhookApiUrl: `http://${host}:${port}`,
    secretVault,
    metaGraphClient: new MetaGraphClient({ graphApiVersion: "v23.0", appId: "sandbox", appSecret: "sandbox", fetchFn: metaFetch }),
    apiKeyStore: Object.assign(new NoopApiKeyStore(), {
      authenticateApiKey: async (key) => (key === SANDBOX_KEY ? { tenantId: TENANT, keyId: "a1b2c3d4-0000-4000-8000-00000000000a", scopes: ["*"] } : null),
    }),
    whatsappPhoneCredentialStore: {
      listWebhookScopeOptions: async () => options,
      getPhoneCredential: async (tenantId, id) => (tenantId === TENANT && id === phone.phoneId ? phone : null),
      getPhoneCredentialByNumber: async (tenantId, value) => (tenantId === TENANT && [phone.displayPhone, phone.phoneNumberId].includes(String(value).replace(/\D/g, "")) ? phone : null),
    },
    channelStore: Object.assign(new NoopChannelStore(), {
      listActiveChannels: async (tenantId) => (tenantId === TENANT ? channels : []),
      resolveActiveAlias: async (tenantId, value) => channels.find((c) => tenantId === TENANT && [c.externalId, c.handle, c.id].includes(value)) ?? null,
      getActiveChannel: async (tenantId, id) => channels.find((c) => tenantId === TENANT && c.id === id) ?? null,
    }),
    conversationPolicyStore: {
      getConversationPolicy: async (tenantId, phoneId, recipient) => ({
        tenantId, phoneId, recipient, hasOpenCustomerServiceWindow: true, hasOpenFreeEntryPointWindow: false, recipientKnown: true,
        lastCustomerAt: now(), windowExpiresAt: new Date(Date.now() + 20 * 3600e3).toISOString(),
        freeEntryPointExpiresAt: null, freeEntryPointConversationId: null, optIn: true, optOut: false,
      }),
    },
    walletStore: Object.assign(new NoopWalletStore(), {
      chargeApiOperation: async () => ({ ok: true, amountCents: 0, balanceAfterCents: 10000 }),
      charge: async () => ({ ok: true, amountCents: 0, balanceAfterCents: 10000 }),
    }),
  });
  await app.listen({ port, host });
  return { app, url: `http://${host}:${port}`, close: () => app.close() };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const { url } = await startSandbox({ port: Number(process.env.PORT ?? 8787) });
  console.log(`Easyhook sandbox on ${url} — key ${SANDBOX_KEY}`);
}

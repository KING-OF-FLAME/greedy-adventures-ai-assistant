import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createGroq } from "@ai-sdk/groq";
import { createOpenAI } from "@ai-sdk/openai";
import { modelConfig, providerKey, type ProviderName } from "@/lib/settings/runtime";

// The provider, model and key come from /admin when set there, else from env
// (AI_PROVIDER, AI_MODEL, and OPENAI_API_KEY, GROQ_API_KEY or
// GOOGLE_GENERATIVE_AI_API_KEY), so nothing is hardcoded and a key can be
// changed without a redeploy.
const factories = { openai: createOpenAI, groq: createGroq, google: createGoogleGenerativeAI } as const;

export type { ProviderName };

/** A language model for a given provider, model and key (also used to test a setting before saving it). */
export function buildModel(provider: ProviderName, modelId: string, apiKey?: string) {
  return factories[provider]({ apiKey })(modelId);
}

export async function getModel() {
  const { provider, modelId } = await modelConfig();
  return buildModel(provider, modelId, await providerKey(provider));
}

/** OpenAI embeddings for documents, with the key from /admin or OPENAI_API_KEY. Null without a key. */
export async function getEmbeddingModel() {
  const apiKey = await providerKey("openai");
  if (!apiKey) return null;
  return createOpenAI({ apiKey }).embeddingModel(process.env.EMBEDDING_MODEL?.trim() || "text-embedding-3-small");
}

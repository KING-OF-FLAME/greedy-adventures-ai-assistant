import { google } from "@ai-sdk/google";
import { groq } from "@ai-sdk/groq";
import { openai } from "@ai-sdk/openai";

// The provider and model come from env, so the app can move between a paid
// test key and a free tier without code changes. Each provider reads its own
// key from env: OPENAI_API_KEY, GROQ_API_KEY or GOOGLE_GENERATIVE_AI_API_KEY.
const providers = { openai, groq, google } as const;

export type ProviderName = keyof typeof providers;

export function getModelConfig() {
  const provider = (process.env.AI_PROVIDER ?? "").trim() as ProviderName;
  const modelId = (process.env.AI_MODEL ?? "").trim();
  if (!(provider in providers)) {
    throw new Error(`AI_PROVIDER must be one of: ${Object.keys(providers).join(", ")}.`);
  }
  if (!modelId) throw new Error("AI_MODEL is not set.");
  return { provider, modelId };
}

export function getModel() {
  const { provider, modelId } = getModelConfig();
  return providers[provider](modelId);
}

/** The one place where the language model is created. */

import type { BaseChatModel } from "@langchain/core/language_models/chat_models";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { ChatOpenAI } from "@langchain/openai";
import type { z } from "zod";
import type { Settings } from "./config.js";

export function getLlm({ provider, apiKey, model }: Settings): BaseChatModel {
  if (provider === "gemini") {
    return new ChatGoogleGenerativeAI({ model, apiKey, maxRetries: 2 });
  }
  return new ChatOpenAI({ model, apiKey, timeout: 180_000, maxRetries: 2 });
}

/** Make the model answer in the schema. */
export function structured<Output extends Record<string, unknown>>(llm: BaseChatModel, schema: z.ZodType<Output>) {
  // OpenAI needs strict mode to enforce the schema; Gemini's JSON schema mode is its default.
  const options = llm instanceof ChatOpenAI ? { method: "jsonSchema", strict: true } : {};
  return llm.withStructuredOutput<Output>(schema, { name: "Extraction", ...options });
}

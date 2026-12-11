/** Settings read from the environment and the .env file. */

import { config as loadDotenv } from "dotenv";

export type Provider = "openai" | "gemini";

export interface Settings {
  provider: Provider;
  apiKey: string;
  model: string;
}

// provider -> [API key variable, model variable, default model]
const PROVIDERS: Record<Provider, [string, string, string]> = {
  openai: ["OPENAI_API_KEY", "OPENAI_MODEL", "gpt-6-luna"],
  gemini: ["GOOGLE_API_KEY", "GEMINI_MODEL", "gemini-3.5-flash-lite"],
};

type Env = Record<string, string | undefined>;

/** Load .env from the current folder. Variables already set in the shell win. */
export function loadEnvFile(): void {
  loadDotenv({ quiet: true });
}

function read(env: Env, name: string): string {
  return (env[name] ?? "").trim();
}

/** Read a secret, failing early with a clear message. */
function require(env: Env, name: string): string {
  const value = read(env, name);
  if (!value) throw new Error(`${name} is not set. Add it to .env (see .env.example).`);
  return value;
}

export function loadSlackToken(env: Env = process.env): string {
  return require(env, "SLACK_BOT_TOKEN");
}

/** Load settings for the chosen provider, failing early if its key is missing. */
export function loadSettings(env: Env = process.env): Settings {
  const provider = (read(env, "LLM_PROVIDER") || "openai").toLowerCase();
  if (!isProvider(provider)) {
    throw new Error(`LLM_PROVIDER must be one of: ${Object.keys(PROVIDERS).join(", ")}.`);
  }
  const [keyName, modelName, defaultModel] = PROVIDERS[provider];
  const settings = { provider, model: read(env, modelName) || defaultModel } as Settings;
  // Not enumerable, so the key stays out of logs, JSON and console output.
  Object.defineProperty(settings, "apiKey", { value: require(env, keyName), enumerable: false });
  return settings;
}

function isProvider(value: string): value is Provider {
  return value in PROVIDERS;
}

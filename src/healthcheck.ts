/** Setup check: npm run healthcheck */

import { z } from "zod";
import { loadEnvFile, loadSettings } from "./config.js";
import { getLlm } from "./llm.js";

const Ping = z.object({ reply: z.string() });

async function main(): Promise<number> {
  try {
    loadEnvFile();
    const settings = loadSettings();
    const result = await getLlm(settings).withStructuredOutput(Ping).invoke("Reply with the word: ready");
    console.log(`${settings.provider} model ${settings.model} returned structured output: ${result.reply}`);
    return 0;
  } catch (error) {
    console.error(`Setup check failed: ${error instanceof Error ? error.message : error}`);
    return 1;
  }
}

process.exitCode = await main();

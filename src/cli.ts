/** Command line: npm run extract -- <file> | --slack <channel> [--days N] */

import { mkdir, writeFile } from "node:fs/promises";
import { basename, extname, join } from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { loadEnvFile } from "./config.js";
import { loadDocument, loadSlackNotes } from "./loaders.js";
import { ID_PREFIXES, type Category, type RequirementDocument } from "./schema.js";
import { extractRequirements } from "./workflow.js";

const CATEGORIES = Object.keys(ID_PREFIXES) as Category[];

function title(category: Category): string {
  const words = category.replaceAll("_", " ");
  return words[0]!.toUpperCase() + words.slice(1);
}

export function toMarkdown(document: RequirementDocument): string {
  const lines = [`# Requirements: ${document.source_name}`];
  for (const category of CATEGORIES) {
    lines.push("", `## ${title(category)}`, "");
    const items = document[category];
    if (items.length === 0) lines.push("None found.");
    for (const item of items) {
      lines.push(`- **${item.id}** (${item.confidence}): ${item.description}`);
      const warning = item.quote_verified ? "" : " **(quote not found, please check)**";
      lines.push(`  - Source: "${item.source_quote.split(/\s+/).filter(Boolean).join(" ")}"${warning}`);
    }
  }
  return `${lines.join("\n")}\n`;
}

async function save(document: RequirementDocument, outputDir: string): Promise<[string, string]> {
  await mkdir(outputDir, { recursive: true });
  // The type is part of the name so notes.pdf and notes.docx do not overwrite each other.
  const stem = `${basename(document.source_name, extname(document.source_name))}-${document.source_type}`;
  const jsonPath = join(outputDir, `${stem}.json`);
  const reportPath = join(outputDir, `${stem}.md`);
  await writeFile(jsonPath, `${JSON.stringify(document, null, 2)}\n`);
  await writeFile(reportPath, toMarkdown(document));
  return [jsonPath, reportPath];
}

interface Options {
  extract?: typeof extractRequirements;
  loadSlack?: typeof loadSlackNotes;
  outputDir?: string;
}

const USAGE = "Usage: npm run extract -- <file.docx|.pdf|.txt|.md>  or  npm run extract -- --slack <channel> [--days N]";

export async function main(
  argv: string[],
  { extract = extractRequirements, loadSlack = loadSlackNotes, outputDir = "output" }: Options = {},
): Promise<number> {
  try {
    const { positionals, values } = parseArgs({
      args: argv,
      allowPositionals: true,
      options: { slack: { type: "string" }, days: { type: "string", default: "7" } },
    });
    // Exactly one source: a file, or a Slack channel.
    if (positionals.length + (values.slack === undefined ? 0 : 1) !== 1) throw new Error(USAGE);
    const days = Number(values.days);
    if (!Number.isInteger(days) || days < 1) throw new Error("--days must be a whole number of at least 1.");

    loadEnvFile();
    const notes = values.slack === undefined ? await loadDocument(positionals[0]!) : await loadSlack(values.slack, days);
    const document = await extract(notes);
    const [jsonPath, reportPath] = await save(document, outputDir);

    const items = CATEGORIES.flatMap((category) => document[category]);
    const unverified = items.filter((item) => !item.quote_verified).length;
    console.log(`Found ${items.length} items, ${unverified} with quotes to check.`);
    console.log(`JSON:   ${jsonPath}\nReport: ${reportPath}`);
    return 0;
  } catch (error) {
    // Files, settings and the model providers each throw their own types, so any failure is
    // reported by message instead of a stack trace.
    console.error(`Error: ${error instanceof Error ? error.message : error}`);
    return 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = await main(process.argv.slice(2));
}

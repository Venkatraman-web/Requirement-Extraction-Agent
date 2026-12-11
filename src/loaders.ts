/** Turn files into plain text. */

import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";
import { readFile, stat } from "node:fs/promises";
import { basename, extname } from "node:path";
import { fileURLToPath } from "node:url";
import { parseOffice, type OfficeContentNode } from "officeparser";
import { extractText, getDocumentProxy } from "unpdf";
import { loadSlackToken } from "./config.js";
import type { SourceType } from "./schema.js";

const MAX_FILE_BYTES = 10 * 1024 * 1024;

/** A file that cannot be used, with a message fit to show the user. */
export class DocumentError extends Error {
  override name = "DocumentError";
}

export interface SourceDocument {
  name: string;
  sourceType: SourceType;
  text: string;
}

/** Paragraphs, lists and table rows in document order, including nested tables. */
function docxLines(blocks: OfficeContentNode[]): string[] {
  return blocks.flatMap((block) => {
    if (block.type === "table") {
      // A merged cell is one cell with a column span, so it is listed once.
      return (block.children ?? []).map((row) =>
        (row.children ?? []).map((cell) => docxLines(cell.children ?? []).join(" ")).join(" | "),
      );
    }
    return block.type === "list" ? docxLines(block.children ?? []) : [block.text ?? ""];
  });
}

async function readDocx(path: string): Promise<string> {
  const { content } = await parseOffice(path);
  return docxLines(content).join("\n");
}

async function readPdf(path: string): Promise<string> {
  // Many PDFs are encrypted only to restrict editing and open with an empty password.
  const pdf = await getDocumentProxy(new Uint8Array(await readFile(path))).catch((error) => {
    throw error?.name === "PasswordException"
      ? new DocumentError(`${basename(path)} is password-protected.`)
      : error;
  });
  try {
    return (await extractText(pdf, { mergePages: true })).text;
  } finally {
    await pdf.loadingTask.destroy();
  }
}

async function readText(path: string): Promise<string> {
  // Decoding with fatal: true rejects bytes that are not UTF-8; the BOM is dropped by default.
  return new TextDecoder("utf-8", { fatal: true }).decode(await readFile(path));
}

const READERS: Record<string, { sourceType: SourceType; read: (path: string) => Promise<string> }> = {
  ".docx": { sourceType: "docx", read: readDocx },
  ".pdf": { sourceType: "pdf", read: readPdf },
  ".txt": { sourceType: "text", read: readText },
  ".md": { sourceType: "text", read: readText },
};

export async function loadDocument(path: string, maxBytes = MAX_FILE_BYTES): Promise<SourceDocument> {
  const name = basename(path);
  const extension = extname(path).toLowerCase();
  const reader = READERS[extension];

  const info = await stat(path).catch(() => undefined);
  if (!info?.isFile()) throw new DocumentError(`File not found: ${path}`);
  if (!reader) {
    throw new DocumentError(`Unsupported file type: ${name}. Supported: ${Object.keys(READERS).join(", ")}`);
  }
  if (info.size > maxBytes) {
    throw new DocumentError(`${name} is larger than the ${maxBytes / (1024 * 1024)} MB limit.`);
  }

  let text: string;
  try {
    text = (await reader.read(path)).trim();
  } catch (error) {
    if (error instanceof DocumentError) throw error;
    // The parsing libraries throw many unrelated types.
    throw new DocumentError(
      `Could not read ${name}. It may be damaged or not really a ${extension} file. Text files must be UTF-8.`,
      { cause: error },
    );
  }

  if (!text) throw new DocumentError(`No readable text in ${name}. Scanned pages are not supported.`);
  return { name, sourceType: reader.sourceType, text };
}

interface ToolReply {
  text: string;
  isError: boolean;
}

/** Start the Slack MCP server as a child process and call its tool once. */
async function callSlackTool(channel: string, days: number, token: string): Promise<ToolReply> {
  const client = new Client({ name: "requirement-agent", version: "0.1.0" });
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: ["--import", "tsx", fileURLToPath(new URL("./slackServer.ts", import.meta.url))],
    env: { SLACK_BOT_TOKEN: token }, // the server does not inherit our environment
  });
  try {
    await client.connect(transport);
    const result = await client.callTool({ name: "get_meeting_notes", arguments: { channel, days } });
    const content = result.content as { type: string; text?: string }[];
    const text = content.flatMap((block) => (block.type === "text" ? [block.text ?? ""] : [])).join("\n").trim();
    return { text, isError: result.isError === true };
  } finally {
    await client.close();
  }
}

/** Fetch a channel's recent messages through the Slack MCP server. */
export async function loadSlackNotes(channel: string, days = 7, callTool = callSlackTool): Promise<SourceDocument> {
  const name = channel.replace(/^#/, "");
  const token = loadSlackToken(); // a missing token already has a clear message

  let reply: ToolReply;
  try {
    reply = await callTool(name, days, token);
  } catch (error) {
    // The transport throws many unrelated types.
    throw new DocumentError(`Could not talk to the Slack MCP server: ${error instanceof Error ? error.message : error}`, {
      cause: error,
    });
  }
  if (reply.isError) throw new DocumentError(reply.text);
  return { name, sourceType: "slack", text: reply.text };
}

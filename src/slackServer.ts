/** MCP server that reads meeting notes from Slack: npx tsx src/slackServer.ts */

import { McpServer } from "@modelcontextprotocol/server";
import { StdioServerTransport } from "@modelcontextprotocol/server/stdio";
import { WebAPIPlatformError, WebAPIRateLimitedError, WebAPIRequestError, WebClient } from "@slack/web-api";
import { pathToFileURL } from "node:url";
import { z } from "zod";
import { loadEnvFile, loadSlackToken } from "./config.js";

const MAX_DAYS = 90;
const MAX_MESSAGES = 1000;
const HINTS: Record<string, string> = {
  invalid_auth: "Check SLACK_BOT_TOKEN in .env.",
  not_in_channel: "Invite the app to the channel with /invite.",
  missing_scope: "Add the missing bot scope and reinstall the app.",
};

/** The Slack methods used here, so tests can stand in for Slack. */
export type SlackClient = Pick<WebClient, "conversations" | "users">;

interface SlackMessage {
  ts: string;
  user?: string;
  username?: string;
  text?: string;
  subtype?: string;
  reply_count?: number;
}

/** A problem to report to the caller, in words fit to show the user. */
class NotesError extends Error {}

async function allPages<T>(fetchPage: (cursor?: string) => Promise<{ items: T[]; next?: string }>): Promise<T[]> {
  const items: T[] = [];
  let cursor: string | undefined;
  do {
    const page = await fetchPage(cursor);
    items.push(...page.items);
    cursor = page.next || undefined;
  } while (cursor);
  return items;
}

/** Public channel names mapped to their IDs. */
async function channelIds(slack: SlackClient): Promise<Map<string, string>> {
  const channels = await allPages(async (cursor) => {
    const page = await slack.conversations.list({ types: "public_channel", exclude_archived: true, limit: 200, cursor });
    return { items: page.channels ?? [], next: page.response_metadata?.next_cursor };
  });
  return new Map(channels.flatMap((channel) => (channel.name && channel.id ? [[channel.name, channel.id] as const] : [])));
}

/** Skip system events such as joins; keep what people and bots wrote. */
function isNote(message: SlackMessage): boolean {
  return [undefined, "thread_broadcast", "bot_message", "file_share"].includes(message.subtype);
}

/** Messages in time order, each flagged when it is a thread reply. */
async function collect(slack: SlackClient, channel: string, oldest: string) {
  const parents = (await allPages(async (cursor) => {
    const page = await slack.conversations.history({ channel, oldest, limit: 200, cursor });
    return { items: (page.messages ?? []) as SlackMessage[], next: page.response_metadata?.next_cursor };
  })).reverse(); // Slack returns newest first

  // A reply also posted to the channel is already here, so it is not added a second time.
  const seen = new Set(parents.map((message) => message.ts));
  const collected: { message: SlackMessage; isReply: boolean }[] = [];
  for (const parent of parents) {
    if (isNote(parent)) collected.push({ message: parent, isReply: false });
    if (parent.reply_count) {
      const replies = await allPages(async (cursor) => {
        const page = await slack.conversations.replies({ channel, ts: parent.ts, limit: 200, cursor });
        return { items: (page.messages ?? []) as SlackMessage[], next: page.response_metadata?.next_cursor };
      });
      for (const reply of replies) {
        if (!seen.has(reply.ts) && isNote(reply)) collected.push({ message: reply, isReply: true });
      }
    }
    if (collected.length > MAX_MESSAGES) throw new NotesError(`More than ${MAX_MESSAGES} messages. Ask for fewer days.`);
  }
  return collected;
}

// Slack escapes only these three characters in message text.
const unescapeSlack = (text: string) => text.replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&");

async function format(slack: SlackClient, messages: Awaited<ReturnType<typeof collect>>): Promise<string> {
  const names = new Map<string, string>();
  async function name(userId: string): Promise<string> {
    if (!names.has(userId)) {
      const { user } = await slack.users.info({ user: userId });
      names.set(userId, user?.profile?.display_name || user?.real_name || userId);
    }
    return names.get(userId)!;
  }

  const lines: string[] = [];
  for (const { message, isReply } of messages) {
    const pad = (n: number) => String(n).padStart(2, "0");
    const date = new Date(Number(message.ts) * 1000);
    const when = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
    const author = message.user ? await name(message.user) : (message.username ?? "bot");
    let text = message.text ?? "";
    for (const [mention, userId] of [...text.matchAll(/<@(\w+)>/g)].map((m) => [m[0], m[1]!] as const)) {
      text = text.replaceAll(mention, `@${await name(userId)}`);
    }
    lines.push(`${isReply ? "    reply " : ""}[${when}] ${author}: ${unescapeSlack(text)}`);
  }
  return lines.join("\n");
}

/** Turn Slack failures into messages that say what to do. */
function explain(error: unknown): Error {
  if (error instanceof WebAPIPlatformError) {
    const code = String(error.data.error);
    return new NotesError(`Slack error: ${code}. ${HINTS[code] ?? ""}`.trim());
  }
  if (error instanceof WebAPIRateLimitedError) {
    return new NotesError(`Slack rate limit reached. Try again in ${error.retryAfter} seconds.`);
  }
  if (error instanceof WebAPIRequestError) return new NotesError(`Could not reach Slack: ${error.message}`);
  return error instanceof Error ? error : new Error(String(error));
}

/** Run a tool, reporting any failure to the caller as a tool error instead of crashing. */
async function toolResult(run: () => Promise<string>) {
  try {
    return { content: [{ type: "text" as const, text: await run() }] };
  } catch (error) {
    return { content: [{ type: "text" as const, text: explain(error).message }], isError: true };
  }
}

export function createServer(getSlack: () => SlackClient): McpServer {
  const server = new McpServer({ name: "slack-meeting-notes", version: "0.1.0" });

  server.registerTool(
    "list_channels",
    { description: "List the public Slack channels that can be read." },
    () => toolResult(async () => JSON.stringify([...(await channelIds(getSlack())).keys()].sort())),
  );

  server.registerTool(
    "get_meeting_notes",
    {
      description: "Get the messages and thread replies posted in a Slack channel in the last few days.",
      inputSchema: z.object({
        channel: z.string().describe("Channel name, with or without #"),
        days: z.number().int().min(1, `days must be between 1 and ${MAX_DAYS}.`).max(MAX_DAYS, `days must be between 1 and ${MAX_DAYS}.`).default(7),
      }),
    },
    ({ channel, days }) =>
      toolResult(async () => {
        const name = channel.replace(/^#/, "");
        const slack = getSlack();
        const id = (await channelIds(slack)).get(name);
        if (!id) throw new NotesError(`No public channel named #${name}.`);
        const oldest = String((Date.now() - days * 24 * 60 * 60 * 1000) / 1000);
        const messages = await collect(slack, id, oldest);
        if (messages.length === 0) throw new NotesError(`No messages in #${name} in the last ${days} days.`);
        return format(slack, messages);
      }),
  );

  return server;
}

async function main(): Promise<void> {
  loadEnvFile();
  // Rate limits are reported at once rather than waited out, so a run never hangs.
  const getSlack = () => new WebClient(loadSlackToken(), { rejectRateLimitedCalls: true });
  await createServer(getSlack).connect(new StdioServerTransport());
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main();
}

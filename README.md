# Requirement Extraction Agent

Reads Word documents, PDFs and meeting notes, and extracts software requirements
into a fixed, structured format that later SDLC agents can consume. Written in TypeScript.

**Status:** working first version. Output should be reviewed by a person.

## What it extracts

| Category | Meaning |
| --- | --- |
| Functional requirements | What the system must do |
| Non-functional requirements | Performance, security, availability and similar qualities |
| Business rules | Policies and constraints |
| Integrations | External systems to connect to |
| User roles | Who uses the system |
| Assumptions | Things taken as true but not confirmed |
| Dependencies | Things the project waits on |

## How it works

```text
file or Slack (MCP) -> mask contact details -> split if long -> extract with the LLM
                    -> merge, assign IDs, verify quotes -> JSON + Markdown report
```

- **LangChain.js** connects to the model (OpenAI or Gemini) and splits long text.
- **LangGraph.js** runs the steps as a graph: split, extract (repeated per part), then
  assemble the final document. An invalid model answer is retried up to three times.
- **MCP** gives the agent a standard way to fetch meeting notes from Slack.
- **Zod** defines the output format and rejects anything that does not match it.

## Setup

Requires Node.js 20 or newer.

```bash
npm install
cp .env.example .env   # then add the API key for your chosen provider
```

The model provider is chosen in `.env` with `LLM_PROVIDER=openai` (default) or `gemini`, and
each has its own key and model name. Change one line to switch.

Check the connection (one small call to the chosen provider):

```bash
npm run healthcheck
```

## Usage

```bash
npm run extract -- examples/college_events.docx
npm run extract -- examples/parking_system.pdf
npm run extract -- examples/food_delivery_notes.txt
```

Supported files: `.docx`, `.pdf`, `.txt` and `.md`, up to 10 MB.

To read a Slack channel instead (see [Slack setup](#slack-setup)):

```bash
npm run extract -- --slack meeting-notes --days 7
```

Writes a JSON file (for downstream agents) and a Markdown report to `output/`.
The document text is sent to the chosen provider, so do not use confidential files without
permission. Free-tier Gemini content may be used by Google to improve its products.
Run commands from the project folder so that `.env` is found.

## Slack setup

1. At <https://api.slack.com/apps>, create an app from scratch in your workspace.
2. Under **OAuth & Permissions**, add the bot scopes `channels:read`, `channels:history`
   and `users:read`.
3. Install the app to the workspace and put the **Bot User OAuth Token** in `.env` as
   `SLACK_BOT_TOKEN`.
4. In the channel, type `/invite @your-app-name`.

The MCP server (`src/slackServer.ts`) offers two tools, `list_channels` and
`get_meeting_notes`, and can also be used by other MCP clients. It reads public channels
only, and message text only: canvases and attached files are not read. Replies added to
threads that started before the chosen period are not included. People's names are included
in the text sent to the model provider. If Slack rate-limits a request, the run stops with a
message saying how long to wait.

## Output

Every run writes two files to `output/`: a JSON file for the next agent and a Markdown
report for people.

### For the next agent (JSON)

All seven categories are always present, and an empty list means none were found. Every item
has a stable ID, a quote from the source and a flag saying whether the quote was found there.
`schema_version` lets a downstream agent detect a change of format.

```json
{
  "business_rules": [
    {
      "description": "Orders below ₹100 are not accepted.",
      "source_quote": "Orders below ₹100 are not accepted.",
      "confidence": "high",
      "id": "BR-001",
      "quote_verified": true
    }
  ],
  "schema_version": "1.0",
  "source_name": "food_delivery_notes.txt",
  "source_type": "text"
}
```

(Other categories omitted here.)

### For people (Markdown)

```markdown
## Business rules

- **BR-001** (high): Registration closes 24 hours before the event starts.
  - Source: "Registration closes 24 hours before the event starts"
- **BR-002** (high): Registrations beyond the hall capacity go to a waiting list.
  - Source: "Registrations beyond the hall capacity go to a waiting list"
- **BR-003** (high): The fee is refunded only if the student cancels at least 48 hours before the event.
  - Source: "The fee is refunded only if the student cancels at least 48 hours before the event"
```

Sample inputs are in `examples/` and sample results in `output/`. See
[EVALUATION.md](EVALUATION.md) for measured quality.

## Project layout

| File in `src/` | Job |
| --- | --- |
| `config.ts` | Reads settings and keys from `.env` |
| `llm.ts` | Creates the OpenAI or Gemini model |
| `schema.ts` | The output format and ID assignment |
| `loaders.ts` | Reads Word, PDF, text files and Slack notes |
| `guardrails.ts` | Masks contact details; checks quotes |
| `workflow.ts` | The LangGraph flow and the prompt |
| `slackServer.ts` | The MCP server that reads Slack |
| `cli.ts` | The command you run |
| `healthcheck.ts` | Checks the setup |

## Design choices

- **Fixed format:** the next agent can rely on the same structure every time.
- **A source quote on every item:** so a person can check each finding against the document.
- **Slack instead of Teams:** the brief allows "Teams or other" apps. Microsoft's chat API does
  not support personal accounts, so Teams needs a work or school account and admin approval.
- **Flag, don't delete:** items with an unmatched quote are kept and marked, because a
  correct finding can still be quoted imperfectly.

## Guardrails

- Email addresses and ten-digit phone numbers are masked before text is sent. Names are not.
- Document text is treated as data, to resist instructions hidden in it. This reduces the
  risk but cannot remove it.
- Documents that are not about software requirements are rejected.
- Items whose quote is not found in the source are marked `quote_verified: false`.
  A verified quote does not prove the description is right, so review the results.

## Limitations

- It can miss, merge or misclassify findings, and results vary between runs.
- Scanned PDFs are not supported, nor are the old `.doc` format, Word headers, footers
  and text boxes.
- Long documents are split into parts, which has not yet been tried with the real model.
- Everything runs through `npm run` (with tsx); there is no compiled build.
- Microsoft Teams is not supported (see Design choices).

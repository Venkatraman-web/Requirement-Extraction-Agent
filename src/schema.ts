/** The fixed output format shared with downstream SDLC agents. */

import { z } from "zod";
import { quoteInSource } from "./guardrails.js";

export const SCHEMA_VERSION = "1.0";

export const SOURCE_TYPES = ["docx", "pdf", "text", "slack"] as const;
export type SourceType = (typeof SOURCE_TYPES)[number];

export const ID_PREFIXES = {
  functional_requirements: "FR",
  non_functional_requirements: "NFR",
  business_rules: "BR",
  integrations: "INT",
  user_roles: "ROLE",
  assumptions: "ASM",
  dependencies: "DEP",
} as const;
export type Category = keyof typeof ID_PREFIXES;

// The JSON keys stay snake_case so the output is identical to the Python version
// and downstream agents see one format.

// A pattern, not min(1), because it also rejects whitespace-only text. A new schema each time:
// a shared one becomes a $ref with a description beside it, which OpenAI strict mode rejects.
const notBlank = () => z.string().regex(/\S/);

/** One finding, as returned by the model. */
export const ExtractedItemSchema = z.strictObject({
  description: notBlank().describe("One clear, self-contained statement."),
  source_quote: notBlank().describe("Exact text copied from the source."),
  confidence: z
    .enum(["high", "medium", "low"])
    .describe("high: stated explicitly; medium: strongly implied; low: ambiguous."),
});

export const ItemSchema = ExtractedItemSchema.extend({
  id: z.string(),
  quote_verified: z.boolean(), // false means a person should check it against the source
});

/** The seven categories. All are required; an empty list means none were found. */
function categories<T extends z.ZodType>(item: T) {
  return {
    functional_requirements: z.array(item).describe("What the system must do."),
    non_functional_requirements: z
      .array(item)
      .describe("Qualities such as performance, security or availability."),
    business_rules: z.array(item).describe("Policies and constraints of the business."),
    integrations: z.array(item).describe("External systems or services to connect to."),
    user_roles: z.array(item).describe("Kinds of people who use the system."),
    assumptions: z.array(item).describe("Things taken as true but not confirmed."),
    dependencies: z.array(item).describe("Things the project relies on or waits for."),
  };
}

/** What the model is asked to produce. */
export const ExtractionSchema = z.strictObject({
  ...categories(ExtractedItemSchema),
  is_requirements_related: z
    .boolean()
    .describe("False if the document is not about a software system or its requirements."),
});

/** The agent's final output. */
export const RequirementDocumentSchema = z
  .strictObject({
    ...categories(ItemSchema),
    schema_version: z.literal(SCHEMA_VERSION),
    source_name: notBlank(),
    source_type: z.enum(SOURCE_TYPES),
  })
  .superRefine((document, context) => {
    for (const [category, prefix] of Object.entries(ID_PREFIXES)) {
      const ids = document[category as Category].map((item) => item.id);
      if (new Set(ids).size !== ids.length) {
        context.addIssue({ code: "custom", message: `Duplicate IDs in ${category}` });
      }
      if (!ids.every((id) => new RegExp(`^${prefix}-\\d{3,}$`).test(id))) {
        context.addIssue({ code: "custom", message: `IDs in ${category} must look like ${prefix}-001` });
      }
    }
  });

export type ExtractedItem = z.infer<typeof ExtractedItemSchema>;
export type Item = z.infer<typeof ItemSchema>;
export type Extraction = z.infer<typeof ExtractionSchema>;
export type RequirementDocument = z.infer<typeof RequirementDocumentSchema>;

/** Turn model output into the final document: assign IDs and verify quotes. */
export function buildDocument(
  extraction: Extraction,
  sourceName: string,
  sourceType: SourceType,
  sourceText: string,
): RequirementDocument {
  const items = (category: Category): Item[] =>
    extraction[category].map((item, index) => ({
      ...item,
      id: `${ID_PREFIXES[category]}-${String(index + 1).padStart(3, "0")}`,
      quote_verified: quoteInSource(item.source_quote, sourceText),
    }));

  return RequirementDocumentSchema.parse({
    functional_requirements: items("functional_requirements"),
    non_functional_requirements: items("non_functional_requirements"),
    business_rules: items("business_rules"),
    integrations: items("integrations"),
    user_roles: items("user_roles"),
    assumptions: items("assumptions"),
    dependencies: items("dependencies"),
    schema_version: SCHEMA_VERSION,
    source_name: sourceName,
    source_type: sourceType,
  });
}

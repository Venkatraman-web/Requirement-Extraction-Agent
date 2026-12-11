/** Checks applied to text before it reaches the model and to what comes back. */

// The lookbehind makes a match start only at the beginning of a word. Without it, a very long
// word with no "@" is rescanned from every letter, which takes quadratic time.
const EMAIL = /(?<![\p{L}\p{N}_.+-])[\p{L}\p{N}_.+-]+@[\p{L}\p{N}_-]+(?:\.[\p{L}\p{N}_-]+)+/gu;
// Ten-digit numbers written as 5+5 or 3+3+4, with an optional country code.
const PHONE = /(?<![\w+])(?:\+\d{1,3}[ -]?)?(?:\d{5}[ -]?\d{5}|\d{3}[ -]?\d{3}[ -]?\d{4})(?!\w)/g;
const DOCUMENT_TAG = /<(?=\s*\/?\s*document\b)/gi;

/** Mask contact details and stop the text from closing the prompt's document tags. */
export function sanitize(text: string): string {
  return text.replace(EMAIL, "[EMAIL]").replace(PHONE, "[PHONE]").replace(DOCUMENT_TAG, "&lt;");
}

/** Whether the quote appears in the source, ignoring differences in spacing. */
export function quoteInSource(quote: string, sourceText: string): boolean {
  return collapseSpaces(sourceText).includes(collapseSpaces(quote));
}

// PDF text wraps mid-sentence, so line breaks and repeated spaces must not matter.
function collapseSpaces(text: string): string {
  return text.split(/\s+/).filter(Boolean).join(" ");
}

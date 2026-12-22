/** What a bin card entry says happened, in plain words, with the document it came from and any note a person wrote. */
export interface MovementText { title: string; reference: string | null; note: string | null }

const clean = (value: string | undefined) => value?.trim() || null;
// The wordings the server writes when it posts finished goods stock (FinishedGoodsStock.Post in oryx-backend).
const wordings: readonly { pattern: RegExp; read: (match: RegExpMatchArray) => MovementText }[] = [
  { pattern: /^FG receipt (.+?); sent .*?saleable [\d.,]+(?:;[^.]*(?:\.\d[^.]*)*)?\.(?:\s+([\s\S]*))?$/, read: (match) => ({ title: "Received from production", reference: clean(match[1]), note: clean(match[2]) }) },
  { pattern: /^FG receipt (.+?) adjusted: (saleable|quarantine) [+-]?[\d.,]*\d\.(?:\s+([\s\S]*))?$/, read: (match) => ({ title: match[2] === "quarantine" ? "Quarantined quantity corrected" : "Receipt corrected", reference: clean(match[1]), note: clean(match[3]) }) },
  { pattern: /^Dispatch (.+?); (loading|exit) (.*)$/, read: (match) => ({ title: "Sent to customer", reference: clean(match[1]), note: match[2] === "loading" ? `Loading ${match[3] ?? ""}` : `Gate exit ${match[3] ?? ""}` }) },
  { pattern: /^Damaged while loading (.+?); sent back for repackaging (.+)$/, read: (match) => ({ title: "Damaged while loading", reference: clean(match[1]), note: `Sent back for repackaging ${match[2] ?? ""}` }) },
  { pattern: /^Stock adjustment (.+?):\s*([\s\S]*)$/i, read: (match) => ({ title: "Stock adjusted", reference: clean(match[1]), note: clean(match[2]) }) },
  { pattern: /^Recall (.+?): quarantined recovery\.\s*([\s\S]*)$/, read: (match) => ({ title: "Returned by a recall", reference: clean(match[1]), note: clean(match[2]) }) },
  { pattern: /^Before [\s\S]*?Count=[\d.,]*\d\. Evidence:\s*([\s\S]*)$/, read: (match) => ({ title: "Stock count confirmed", reference: null, note: clean(match[1]) }) },
];

/** An entry in any other wording keeps its full text, under what the numbers show. */
export function movementText(description: string | null, received: number, issued: number): MovementText {
  for (const { pattern, read } of wordings) { const match = description?.match(pattern); if (match) return read(match); }
  return { title: received > 0 ? "Stock added" : issued > 0 ? "Stock removed" : "Stock record", reference: null, note: description };
}

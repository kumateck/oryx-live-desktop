/** The server's proof-of-delivery rules, checked before sending so the person sees them all at once. */
export function podProblems(status: number | null, sent: number, delivered: number, notes: string, lines: readonly { loaded: number; delivered: number }[]): string[] {
  const problems: string[] = [];
  if (status === null) return ["Choose the shipment status."];
  if (lines.some((line) => !Number.isInteger(line.delivered) || line.delivered < 0)) problems.push("Delivered packs must be whole packs.");
  if (lines.some((line) => line.delivered > line.loaded)) problems.push("A batch cannot be delivered with more packs than were loaded.");
  if (status === 2 && delivered !== sent) problems.push(`Delivered means all ${sent.toLocaleString()} packs arrived; ${delivered.toLocaleString()} are entered.`);
  if (status === 1 && (delivered <= 0 || delivered >= sent)) problems.push("Partially delivered needs some, but not all, packs delivered.");
  if ((status === 1 || status === 3) && !notes.trim()) problems.push("Describe what happened in the delivery notes.");
  return problems;
}

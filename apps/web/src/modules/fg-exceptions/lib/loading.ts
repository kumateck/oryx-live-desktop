import { formatCount } from "@/shared/packing/packs";

/** The server's loading rules, checked before sending so the person sees them all at once. */
export function loadProblems(transport: { vehicle: string; driver: string; phone: string; supervisor: string }, lines: readonly { code: string; packs: number; ready: number }[]): string[] {
  const problems: string[] = [];
  if (!transport.vehicle.trim()) problems.push("Enter the vehicle.");
  if (!transport.supervisor) problems.push("Choose the loading supervisor.");
  if (!transport.driver.trim() || !transport.phone.trim()) problems.push("Enter the driver's name and phone.");
  for (const line of lines) if (!Number.isInteger(line.packs) || line.packs < 0 || line.packs > line.ready) problems.push(`${line.code}: load whole packs, at most ${formatCount(line.ready)}.`);
  if (!lines.some((line) => line.packs > 0)) problems.push("Enter the packs to load.");
  return problems;
}

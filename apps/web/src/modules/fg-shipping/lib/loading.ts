import type { LoadableLine } from "./shipping";

export interface LoadingEntry { line: LoadableLine; loaded: number; reason: string }

/** What stops a loading record from being completed, in the order a loader fixes them. */
export function loadingProblems(header: { vehicle: string; supervisor: string; driver: string; phone: string }, entries: readonly LoadingEntry[]): string[] {
  const problems: string[] = [];
  if (!header.vehicle.trim()) problems.push("Enter the vehicle.");
  if (!header.supervisor) problems.push("Choose the loading supervisor.");
  if (!header.driver.trim()) problems.push("Enter the driver's name.");
  if (!header.phone.trim()) problems.push("Enter the driver's phone number.");
  if (entries.every((entry) => entry.loaded === 0)) problems.push("Load at least one pack.");
  for (const entry of entries) {
    const name = entry.line.batchNumber ?? "a line";
    if (!Number.isInteger(entry.loaded) || entry.loaded < 0) problems.push(`Loaded packs for ${name} must be whole packs.`);
    else if (entry.loaded > entry.line.plannedPacks) problems.push(`${name}: no more than the ${entry.line.plannedPacks.toLocaleString()} planned packs can be loaded.`);
    else if (entry.loaded < entry.line.plannedPacks && !entry.reason.trim()) problems.push(`${name}: give the reason for the shortage.`);
  }
  return problems;
}

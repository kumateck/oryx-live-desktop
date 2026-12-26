export type InjuryOutcome = 0 | 1 | 2 | 3 | 4;
/** The numbers are the server's. A death has its own mark and counts whatever is chosen here. */
export const restrictedWork = "3", lostTime = "4";
export const injuryOutcomes = [
  { value: "0", label: "Not decided yet" }, { value: "1", label: "First aid" }, { value: "2", label: "Medical treatment" }, { value: restrictedWork, label: "Restricted work" }, { value: lostTime, label: "Lost time" },
] as const;

const days = (count: number, of: string) => count > 0 ? `${count} ${count === 1 ? "day" : "days"} ${of}` : null;
/** Nothing while the outcome is not decided. */
export function outcomeText({ outcome, daysAway, daysRestricted }: { outcome: number; daysAway: number; daysRestricted: number }): string | null {
  if (outcome === 0) return null;
  return [injuryOutcomes.find((item) => item.value === String(outcome))?.label, days(daysAway, "away"), days(daysRestricted, "restricted")].filter(Boolean).join(", ");
}

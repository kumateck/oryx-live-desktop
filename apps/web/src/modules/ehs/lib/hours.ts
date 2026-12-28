export const hoursPath = "/ehs/hours";
export const hoursKeys = { view: "CanViewEhsHours", record: "CanRecordEhsHours" } as const;
/** The numbers are the server's. */
export const workerNames = ["Employees", "Contractors"] as const;
export const mostHoursPerPerson = 744;
export const monthName = (year: number, month: number) => new Date(year, month - 1, 1).toLocaleDateString("en-GB", { month: "long", year: "numeric" });

interface Recorded { month: number; siteId: string; workers: number }
interface Place { id: string; name: string }
/** Full months of the year without the hours of employees at a site. Injury rates over them cannot be given. */
export function missingHours(year: number, hours: readonly Recorded[], sites: readonly Place[], now = new Date()): { month: number; sites: string[] }[] {
  const full = year < now.getFullYear() ? 12 : year > now.getFullYear() ? 0 : now.getMonth();
  return Array.from({ length: full }, (_, index) => index + 1)
    .map((month) => ({ month, sites: sites.filter((site) => !hours.some((item) => item.month === month && item.siteId === site.id && item.workers === 0)).map((site) => site.name) }))
    .filter((item) => item.sites.length > 0);
}

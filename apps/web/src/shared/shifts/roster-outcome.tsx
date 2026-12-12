import { formatDate } from "@/shared/format/dates";
import type { RosterResult } from "./roster-result";
const people = (count: number): string => `${count} ${count === 1 ? "person" : "people"}`;
const who = (item: { row?: number | null | undefined; name?: string | null | undefined; staffNumber?: string | null | undefined }): string =>
  [item.row ? `Row ${item.row}` : "", item.name || item.staffNumber || "Unnamed employee"].filter(Boolean).join(", ");
/** Who was put on the shift, who was left out and why, and the working days nobody was given. */
export function RosterOutcome({ result }: { result: RosterResult }) {
  const away = result.assigned.filter((item) => item.daysAway > 0);
  return (
    <div role="status" className="space-y-3 text-sm">
      <p className="font-medium">
        {people(result.assigned.length)} rostered, {result.skipped.length ? `${people(result.skipped.length)} left out` : "nobody left out"}.
      </p>
      {result.skipped.length ? (
        <section aria-label="Left out" className="space-y-1">
          <h3 className="font-medium">Left out</h3>
          <ul className="space-y-1">
            {result.skipped.map((item, index) => (
              <li key={`${item.row ?? ""}:${item.employeeId ?? index}`} className="break-words">
                <span className="font-medium">{who(item)}:</span> {item.reason}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {away.length ? (
        <section aria-label="Days away" className="space-y-1">
          <h3 className="font-medium">Away for part of the period</h3>
          <ul className="space-y-1">
            {away.map((item) => (
              <li key={item.employeeId}>
                {who(item)}: {item.daysAway} {item.daysAway === 1 ? "day" : "days"} not rostered
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {result.warnings.length ? (
        <section aria-label="Check" className="space-y-1">
          <h3 className="font-medium">Worth checking</h3>
          <ul className="space-y-1">
            {result.warnings.map((warning) => (
              <li key={warning}>{warning}</li>
            ))}
          </ul>
        </section>
      ) : null}
      {result.holidaysOff.length ? <p>Public holidays left free: {result.holidaysOff.map((date) => formatDate(date) ?? date).join(", ")}.</p> : null}
    </div>
  );
}

import type { OpeningBalance } from "@/shared/leave/leave-balance-api";

export interface OpeningRow { line: number; staffNumber: string; days: number | null; problem: string | null }
const mostDays = 366;

/** Reads two columns copied from a spreadsheet: staff number, then days left. A heading row is skipped. */
export function readOpeningRows(pasted: string): OpeningRow[] {
  const seen = new Set<string>();
  const lines = pasted.split(/\r?\n/).map((value, index) => ({ value: value.trim(), line: index + 1 })).filter((row) => row.value);
  return lines.flatMap(({ value, line }, index) => {
    // A comma is only a separator when there is no tab or semicolon, so "12,5" in a spreadsheet column is reported, not split.
    const cells = value.split(/\t|;/.test(value) ? /[\t;]/ : ",").map((cell) => cell.trim());
    const [staffNumber = "", written = ""] = cells;
    const days = /^-?\d+(\.\d+)?$/.test(written) ? Number(written) : null;
    if (index === 0 && days === null && /[a-z]/i.test(written)) return [];
    const key = staffNumber.toLowerCase();
    const problem = !staffNumber ? "The staff number is missing"
      : cells.length > 2 && cells.slice(2).some(Boolean) ? "Only two columns are expected"
        : days === null ? "The days are not a number"
          : Math.abs(days) > mostDays ? `The days cannot be over ${mostDays}`
            : !/^-?\d+(\.\d{1,2})?$/.test(written) ? "Use at most two decimals"
              : seen.has(key) ? "This staff number is already in the list" : null;
    seen.add(key);
    return [{ line, staffNumber, days, problem }];
  });
}

/** Null until every row can be sent, because the server sets all of them or none. */
export function openingPayload(rows: readonly OpeningRow[]): OpeningBalance[] | null {
  const ready = rows.flatMap((row) => row.days === null || row.problem ? [] : [{ staffNumber: row.staffNumber, days: row.days }]);
  return ready.length > 0 && ready.length === rows.length ? ready : null;
}

import { reportDate } from "@/shared/reports/report-data";
import type { AttendanceUploadResult } from "./upload-result";
const shownRows = 200;
const count = (value: number, one: string, many: string): string => `${value.toLocaleString()} ${value === 1 ? one : many}`;
/** What the server saved for each day, and every row it left out. */
export function AttendanceUploadOutcome({ result }: { result: AttendanceUploadResult }) {
  return <div role="status" className="space-y-3 text-sm">
    <p className="font-medium">{count(result.saved, "record", "records")} saved{result.alreadySaved ? `, ${result.alreadySaved.toLocaleString()} already in Oryx` : ""}, {result.skipped.length ? `${count(result.skipped.length, "row", "rows")} left out` : "no rows left out"}.</p>
    {result.days.length ? <section aria-label="Days in the file" className="space-y-1"><h3 className="font-medium">Days in the file</h3>
      <ul className="space-y-1">{result.days.map((day) => <li key={day.date}>{reportDate(day.date)}: {day.saved.toLocaleString()} saved{day.alreadySaved ? `, ${day.alreadySaved.toLocaleString()} already in Oryx` : ""}</li>)}</ul></section> : null}
    {result.skipped.length ? <section aria-label="Rows left out" className="space-y-1"><h3 className="font-medium">Rows left out</h3>
      <p className="text-muted-foreground">Correct these in the file and upload it again. Records already saved are not repeated.</p>
      <ul className="space-y-1">{result.skipped.slice(0, shownRows).map((item) => <li key={item.row} className="break-words"><span className="font-medium">Row {item.row}{item.staffNumber ? `, ${item.staffNumber}` : ""}:</span> {item.reason}</li>)}</ul>
      {result.skipped.length > shownRows ? <p>and {count(result.skipped.length - shownRows, "more row", "more rows")}.</p> : null}</section> : null}
  </div>;
}

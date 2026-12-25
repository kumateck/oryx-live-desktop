import { useAccess } from "@/shared/auth/use-access";
import { formatDateTime } from "@/shared/format/dates";
import { awaitingClosure, cancelled, reportKinds } from "../lib/reports";
import type { Report } from "../schemas/report-schema";

/** What the server still misses before the record can be closed. */
export function MissingList({ items }: { items: readonly string[] }) {
  return <ul className="list-disc space-y-1 pl-5 text-sm">{items.map((item) => <li key={item} className="break-words">{item}</li>)}</ul>;
}

/** For the people who work on the record or ask to close it: what is left to do. */
export function MissingToClose({ report }: { report: Report }) {
  const { has } = useAccess();
  const { keys } = reportKinds[report.kind];
  return has(keys.askToClose) || has(keys.edit) ? <MissingCard items={report.missingToClose} /> : null;
}

export function MissingCard({ items }: { items: readonly string[] }) {
  return <section className="ui-card border bg-card"><h2 className="mb-2 text-sm font-semibold">Before this can be closed</h2>
    {items.length ? <MissingList items={items} /> : <p className="text-sm text-muted-foreground">Nothing is missing.</p>}</section>;
}

type ClosingFacts = Pick<Report, "statusReason" | "closureRequestedBy" | "closureRequestedAt" | "mayDecideClosure" | "missingToClose">;
/** Where a report stands in its closing, and the reason somebody gave for the last step. */
export function ClosingNote({ report }: { report: Report }) { return <ClosingState report={report} waiting={report.status === awaitingClosure} cancelled={report.status === cancelled} back="Back in progress" />; }

export function ClosingState({ report, waiting, cancelled, back }: { report: ClosingFacts; waiting: boolean; cancelled: boolean; back: string }) {
  if (!waiting && !report.statusReason) return null;
  return <div role="status" className="space-y-1.5 rounded-md border bg-muted/50 p-3 text-sm">
    {waiting ? <><p>{report.closureRequestedBy ?? "Somebody"} asked to close this{report.closureRequestedAt ? ` on ${formatDateTime(report.closureRequestedAt)}` : ""}. {report.mayDecideClosure ? "You can close it or return it." : "It cannot be changed until somebody has decided."}</p>
      {report.missingToClose.length ? <><p className="font-medium">It cannot be closed as it is now, so it must be returned first:</p><MissingList items={report.missingToClose} /></> : null}</>
      : <p className="whitespace-pre-wrap break-words"><span className="font-medium">{cancelled ? "Cancelled" : back}:</span> {report.statusReason}</p>}
  </div>;
}

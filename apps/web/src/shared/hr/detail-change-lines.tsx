import { detailFieldLabels, type DetailChange } from "./detail-changes-api";

/** What a request changes: each detail with the value before and the value asked for. */
export function DetailChangeLines({ change }: { change: Pick<DetailChange, "lines" | "other"> }) {
  return <ul className="space-y-1 break-words">
    {change.lines.map((line) => <li key={line.field}><span className="text-muted-foreground">{detailFieldLabels[line.field]}:</span> {line.oldValue ?? "nothing"} <span aria-hidden="true">→</span><span className="sr-only"> to </span> <span className="font-medium">{line.newValue}</span></li>)}
    {change.other ? <li><span className="text-muted-foreground">Also asked:</span> {change.other}</li> : null}
  </ul>;
}

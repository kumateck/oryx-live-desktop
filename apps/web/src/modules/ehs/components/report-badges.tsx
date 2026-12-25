import { Badge } from "@/components/ui/badge";
import { cancelled, closed, reported, statusLabels, type ReportStatus } from "../lib/reports";

export function ReportStatusBadge({ status }: { status: ReportStatus }) {
  return <Badge variant={status === reported ? "default" : status === closed || status === cancelled ? "outline" : "secondary"}>{statusLabels[status]}</Badge>;
}
/** The two answers that make a report urgent. */
export function ReportWarnings({ somebodyHurt, stillDangerous }: { somebodyHurt: boolean; stillDangerous: boolean }) {
  return <>{somebodyHurt ? <Badge variant="destructive">Somebody hurt</Badge> : null}{stillDangerous ? <Badge variant="destructive">Still dangerous</Badge> : null}</>;
}

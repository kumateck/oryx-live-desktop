import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDateTime } from "@/shared/format/dates";
import { SkeletonRegion, Skeleton } from "@/shared/skeleton/skeleton";
import { useReportHistoryQuery } from "../api/report-api";
import type { ReportKind } from "../lib/reports";
import { historySchema, type HistoryLine } from "../schemas/report-schema";

/** The server keeps one moment as text; it is shown in the time zone of this computer like every other. */
const shown = (line: HistoryLine, value: string) => line.change === "Happened at" ? formatDateTime(value) ?? value : value;

/** What changed, the newest first. A line about a finding or an action names it, unless `named` is off. */
export function HistoryLines({ lines, named = true }: { lines: readonly HistoryLine[]; named?: boolean }) {
  return <ol className="divide-y">{lines.map((line) => <li key={line.id} className="space-y-1 py-2.5 text-sm">
    <p className="flex flex-wrap justify-between gap-x-4"><span className="min-w-0 break-words"><span className="font-medium">{line.change}</span>{named && line.part ? <span className="text-muted-foreground"> · {line.part}</span> : null}</span><span className="text-muted-foreground">{[line.by, formatDateTime(line.at)].filter(Boolean).join(" · ")}</span></p>
    {line.oldValue !== null || line.newValue !== null ? <p className="whitespace-pre-wrap break-words text-muted-foreground">
      {line.oldValue !== null ? <><span className="line-through decoration-1">{shown(line, line.oldValue)}</span> → </> : null}<span className="text-foreground">{line.newValue !== null ? shown(line, line.newValue) : "Removed"}</span></p> : null}
    {line.reason ? <p className="break-words">Reason: {line.reason}</p> : null}
  </li>)}</ol>;
}

export function ReportHistory({ kind, id }: { kind: ReportKind; id: string }) { return <HistoryOf query={useReportHistoryQuery(kind, id)} />; }

/** The history of any EHS record, as its own query answers it. */
export function HistoryOf({ query }: { query: { data?: unknown; error?: unknown; isLoading: boolean; refetch: () => unknown } }) {
  const lines = useMemo(() => { const parsed = historySchema.safeParse(query.data); return parsed.success ? parsed.data : null; }, [query.data]);
  if (query.isLoading) return <SkeletonRegion label="Loading the history" className="space-y-3"><Skeleton className="h-10" /><Skeleton className="h-10" /><Skeleton className="h-10" /></SkeletonRegion>;
  if (!lines) return <div role="alert" className="space-y-2 text-sm"><p>{query.error ? apiErrorMessage(query.error) : "The server returned a history this app could not read."}</p><Button type="button" size="sm" variant="outline" onClick={() => void query.refetch()}>Retry</Button></div>;
  return <HistoryLines lines={lines} />;
}

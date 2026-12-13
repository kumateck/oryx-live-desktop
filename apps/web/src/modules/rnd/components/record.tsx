import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDateTime } from "@/shared/format/dates";
import { RecordProblem } from "@/shared/hr/record-problem";
import { PrintFacts } from "@/shared/print/print-sheet";
import { DetailPageSkeleton } from "@/shared/skeleton/page-skeletons";
import type { HistoryEvent, Signature } from "../lib/api";
import { signatureMeanings, word } from "../lib/labels";
import { usePrintMode } from "./print-mode";

export type Tone = "secondary" | "outline" | "destructive" | "default";
export function Status({ words, value, tone = "secondary" }: { words: readonly string[]; value: number | null | undefined; tone?: Tone }) {
  return <Badge variant={tone}>{word(words, value)}</Badge>;
}

export function Panel({ title, aside, children }: { title: string; aside?: ReactNode; children: ReactNode }) {
  if (usePrintMode()) return <section><h2>{title}</h2>{children}</section>;
  return <section aria-label={title} className="min-w-0 space-y-2"><div className="flex min-w-0 flex-wrap items-center justify-between gap-2"><h2 className="text-sm font-semibold">{title}</h2>{aside}</div>{children}</section>;
}

/** Label and value pairs that wrap into columns; an empty value is shown as a dash. */
export function Facts({ facts }: { facts: readonly (readonly [label: string, value: ReactNode])[] }) {
  if (usePrintMode()) return <PrintFacts facts={facts.map(([label, value]) => ({ label, value }))} />;
  return <dl className="grid min-w-0 gap-x-6 gap-y-3 sm:grid-cols-2 xl:grid-cols-3">{facts.map(([label, value]) => <div key={label} className="min-w-0"><dt className="text-xs text-muted-foreground">{label}</dt>
    <dd className="whitespace-pre-wrap break-words text-sm">{value === null || value === undefined || value === "" ? "–" : value}</dd></div>)}</dl>;
}

export function Words({ text }: { text: string | null | undefined }) {
  return <p className="whitespace-pre-wrap break-words text-sm">{text?.trim() || "Nothing recorded"}</p>;
}

/** Who signed and what their signature means, then everything that happened, newest first. */
export function History({ signatures, events }: { signatures?: readonly Signature[] | null | undefined; events?: readonly HistoryEvent[] | null | undefined }) {
  return <div className="min-w-0 space-y-5">
    <Panel title="Signatures">{signatures?.length ? <ul className="divide-y text-sm">{signatures.map((item) => <li key={item.id} className="flex flex-wrap gap-x-3 py-2"><span className="font-medium">{word(signatureMeanings, item.meaning)}</span><span>{item.signerName}</span><span className="text-muted-foreground">{formatDateTime(item.signedAt)}</span></li>)}</ul>
      : <p className="text-sm text-muted-foreground">Nobody has signed yet.</p>}</Panel>
    <Panel title="History">{events?.length ? <ol className="divide-y text-sm">{[...events].sort((a, b) => (b.occurredAt ?? "").localeCompare(a.occurredAt ?? "")).map((item) => <li key={item.id} className="min-w-0 py-2"><p className="break-words">{item.detail}</p>
      {item.reason ? <p className="break-words">Reason: {item.reason}</p> : null}<p className="text-muted-foreground">{[item.actorName, formatDateTime(item.occurredAt)].filter(Boolean).join(", ")}</p></li>)}</ol>
      : <p className="text-sm text-muted-foreground">Nothing has happened yet.</p>}</Panel>
  </div>;
}

interface RecordQuery<T> { currentData?: T | undefined; isLoading: boolean; error?: Parameters<typeof apiErrorMessage>[0]; refetch: () => void }
/** Loading, failure and the record itself, for a page that shows one record. */
export function Loaded<T>({ query, title, list, children }: { query: RecordQuery<T>; title: string; list: { label: string; to: string }; children: (record: T) => ReactNode }) {
  if (query.isLoading) return <DetailPageSkeleton label={`Loading ${title.toLowerCase()}`} groups={3} />;
  if (query.currentData) return children(query.currentData);
  return <RecordProblem title={title} list={list} message={apiErrorMessage(query.error)} onRetry={() => query.refetch()} />;
}

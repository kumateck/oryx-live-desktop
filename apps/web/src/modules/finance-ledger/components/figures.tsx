import type { ReactNode } from "react";
import { Link } from "react-router";
import { Skeleton } from "@/shared/skeleton/skeleton";
import { useAccess } from "@/shared/auth/use-access";
import { entriesAccess } from "../lib/access";
import { entryPath } from "../lib/ledger";

export const Figure = ({ label, value, note }: { label: string; value: string; note?: string }) => <div className="min-w-0 rounded-lg border bg-card px-4 py-2"><dt className="text-xs text-muted-foreground">{label}</dt><dd className="break-words font-medium tabular-nums">{value}</dd>{note ? <dd className="text-xs text-muted-foreground">{note}</dd> : null}</div>;

/** The facts about a record that are not amounts. A fact that is not known is left out. */
export function Facts({ label, rows }: { label: string; rows: readonly (readonly [string, ReactNode])[] }) {
  const known = rows.filter(([, value]) => value !== null && value !== "" && value !== undefined);
  return <section aria-label={label} className="min-w-0 rounded-lg border bg-card"><h2 className="px-4 py-2 font-medium">{label}</h2>
    <dl className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-x-3 gap-y-1 px-4 pb-3 text-sm">{known.map(([name, value]) => <div key={name} className="contents"><dt className="text-muted-foreground">{name}</dt><dd className="min-w-0 break-words">{value}</dd></div>)}</dl></section>;
}

export const RowsSkeleton = ({ label, rows = 6 }: { label: string; rows?: number }) => <div role="status" aria-label={label} className="space-y-2">{Array.from({ length: rows }, (_, row) => <Skeleton key={row} className="h-8 w-full" />)}</div>;

/** The entry behind something, as a link for people who may open entries. */
export function EntryLink({ id, number, company }: { id: string; number: number | null; company: string }) {
  const { allows } = useAccess(); const name = number === null ? "Entry" : `Entry ${number}`;
  return allows(entriesAccess) ? <Link className="underline" to={entryPath(id, company)}>{name}</Link> : <>{name}</>;
}

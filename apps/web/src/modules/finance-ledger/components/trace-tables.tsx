import { useState, type ReactNode } from "react";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAccess } from "@/shared/auth/use-access";
import { entriesAccess, traceAccess } from "../lib/access";
import { entryPath, ledgerDate, type LedgerCompany } from "../lib/ledger";
import { statementAmount } from "../lib/statements";
import { tracePath, type TraceDocument, type TraceEntryLink } from "../lib/trace";

const firstRows = 20;
export interface PlainColumn<Row> { header: string; width?: string; right?: boolean; cell: (row: Row) => ReactNode; total?: ReactNode }

/** A short table of one part of a chain. A long one opens with its first rows and says how many there are. */
export function PlainTable<Row>({ title, note, columns, rows, rowKey, empty }: { title: string; note?: string; columns: readonly PlainColumn<Row>[]; rows: readonly Row[]; rowKey: (row: Row) => string; empty: string }) {
  const [all, setAll] = useState(false);
  const shown = all ? rows : rows.slice(0, firstRows); const side = (column: PlainColumn<Row>) => `whitespace-normal break-words${column.right ? " text-right tabular-nums" : ""}`;
  return <section aria-label={title} className="min-w-0 rounded-lg border bg-card"><h2 className="px-4 pt-2 font-medium">{title}</h2>{note ? <p className="px-4 text-xs text-muted-foreground">{note}</p> : null}
    {rows.length ? <Table aria-label={title} className="mt-1 table-fixed">
      <TableHeader><TableRow>{columns.map((column) => <TableHead key={column.header} style={{ width: column.width }} className={column.right ? "text-right" : ""}>{column.header}</TableHead>)}</TableRow></TableHeader>
      <TableBody>{shown.map((row) => <TableRow key={rowKey(row)}>{columns.map((column) => <TableCell key={column.header} className={`align-top ${side(column)}`}>{column.cell(row)}</TableCell>)}</TableRow>)}</TableBody>
      {columns.some((column) => column.total !== undefined) ? <TableFooter><TableRow>{columns.map((column) => <TableCell key={column.header} className={side(column)}>{column.total}</TableCell>)}</TableRow></TableFooter> : null}
    </Table> : <p className="px-4 pt-1 pb-3 text-sm text-muted-foreground">{empty}</p>}
    {rows.length > shown.length ? <div className="border-t p-2"><Button size="sm" variant="ghost" onClick={() => setAll(true)}>Show all {rows.length.toLocaleString("en-US")}</Button></div> : null}
  </section>;
}

/** A link only for people who may open entries. */
export function EntryLink({ entry, company }: { entry: TraceEntryLink; company: LedgerCompany }) {
  const { allows } = useAccess(); const label = `Entry ${String(entry.number ?? "")}`;
  return allows(entriesAccess) ? <Link className="underline" to={entryPath(entry.id, company.id)}>{label}</Link> : <span>{label}</span>;
}

/** Follows a batch or an invoice further, for people who may trace. */
export function TraceLink({ id, label, company }: { id: string; label: string; company: LedgerCompany }) {
  const { allows } = useAccess();
  return allows(traceAccess) ? <Link className="underline" to={tracePath(id, company.id)}>{label}</Link> : <span>{label}</span>;
}

export const Small = ({ children }: { children: ReactNode }) => <div className="text-xs text-muted-foreground">{children}</div>;

/** What is still owed of a document, and what settled the rest. */
export function Owed({ document, company }: { document: TraceDocument; company: LedgerCompany }) {
  if (document.owed === null) return <>–</>;
  return <>{statementAmount(document.owed, company.ledgerCurrency.symbol)}{document.settled.map((item, index) => <Small key={index}>{statementAmount(item.amount, null)} settled {ledgerDate(item.date)}{item.entries.map((entry) => <span key={entry.id}>, <EntryLink entry={entry} company={company} /></span>)}</Small>)}</>;
}

export const Figure = ({ label, value, note }: { label: string; value: string; note?: string }) => <div className="min-w-0 rounded-lg border bg-card px-4 py-2"><dt className="text-xs text-muted-foreground">{label}</dt><dd className="break-words font-medium tabular-nums">{value}</dd>{note ? <dd className="text-xs text-muted-foreground">{note}</dd> : null}</div>;

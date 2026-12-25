import { Fragment, useMemo } from "react";
import { FileText, Scale, ThumbsDown, ThumbsUp } from "lucide-react";
import { Link } from "react-router";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TableMenu, TableMenuHeader } from "@/shared/actions";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { useAccess } from "@/shared/auth/use-access";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatMoney } from "@/shared/procurement/price";
import { useRebatePurchasesQuery } from "../api/ledger-api";
import { entriesAccess } from "../lib/access";
import { decision, entryPath, entryStatusLabel, ledgerAudit, ledgerDate, ledgerKeys, needsAnother, type LedgerCompany } from "../lib/ledger";
import { changeKind, changeTitle, claimState, rebatePurchaseSchema, sized, type Rebate, type RebateChange, type RebateClaim, type RebateEntry, type RebatePurchase } from "../lib/rebates";
import { statementAmount } from "../lib/statements";
import { amountOf, placeLabel } from "../lib/stock";
import { StatusBadge } from "./ledger-frame";

export type RebateStep = { kind: "approve" | "reject" | "end" | "record" | "claim" } | { kind: "credit" | "differ"; claim: RebateClaim } | { kind: "decide"; change: RebateChange; approving: boolean };
interface PartProps { company: LedgerCompany; rebate: Rebate; onStep: (step: RebateStep) => void }

function EntryLink({ company, entry }: { company: LedgerCompany; entry: RebateEntry | null }) {
  const { allows } = useAccess(); if (!entry) return null;
  const name = entry.number === null ? "Entry" : `Entry ${entry.number}`;
  return allows(entriesAccess) ? <Link className="underline" to={entryPath(entry.id, company.id)}>{name}</Link> : <span>{name}</span>;
}
const small = "text-xs text-muted-foreground";
const wrap = "align-top whitespace-normal break-words";
const amountCell = "align-top text-right tabular-nums";
const Empty = ({ children }: { children: string }) => <p className="rounded-lg border bg-card p-4 text-sm text-muted-foreground">{children}</p>;

/** The claims, each with the credit notes received for it. */
export function RebateClaims({ company, rebate, onStep }: PartProps) {
  const money = (amount: number) => formatMoney(amount, rebate.currency.symbol); const waits = rebate.changes.some((change) => change.status === decision.waiting);
  if (!rebate.claims.length) return <Empty>Nothing is claimed yet.</Empty>;
  return <div className="rounded-lg border bg-card"><Table aria-label="Claims" className="table-fixed">
    <TableHeader><TableRow><TableHead>Claim</TableHead><TableHead className="w-32">Due</TableHead><TableHead className="w-28 text-right">Claimed</TableHead><TableHead className="w-28 text-right">Difference</TableHead><TableHead className="w-28 text-right">Credited</TableHead><TableHead className="w-28 text-right">Open</TableHead><TableHead className="w-14"><TableMenuHeader /></TableHead></TableRow></TableHeader>
    <TableBody>{rebate.claims.map((claim) => <Fragment key={claim.id}><TableRow className={claim.credits.length ? "border-b-0" : undefined}>
      <TableCell className={wrap}><div className="font-medium">{claim.document}</div><div className={small}>{ledgerDate(claim.date)}{claim.createdBy ? ` · ${claim.createdBy}` : ""} · <EntryLink company={company} entry={claim.entry} /></div>{claim.note ? <div className={small}>{claim.note}</div> : null}</TableCell>
      <TableCell className={wrap}><div>{ledgerDate(claim.dueDate)}</div><Badge variant={claim.reversed ? "outline" : claim.open === 0 ? "default" : claim.daysLate ? "destructive" : "secondary"}>{claimState(claim)}</Badge></TableCell>
      <TableCell className={amountCell}>{money(claim.amount)}</TableCell><TableCell className={amountCell}>{claim.extra - claim.writtenOff ? statementAmount(claim.extra - claim.writtenOff, rebate.currency.symbol) : "–"}</TableCell><TableCell className={amountCell}>{claim.credited ? money(claim.credited) : "–"}</TableCell><TableCell className={amountCell}>{money(claim.open)}</TableCell>
      <TableCell className="align-top">{claim.reversed ? null : <TableMenu label={`Actions for ${claim.document}`} items={[
        claim.open > 0 && { id: "credit", label: "Record credit note", icon: FileText, require: ledgerKeys.creditRebate, onSelect: () => onStep({ kind: "credit", claim }) },
        !waits && { id: "differ", label: "Settle a difference", icon: Scale, require: ledgerKeys.differRebate, onSelect: () => onStep({ kind: "differ", claim }) },
      ]} />}</TableCell></TableRow>
      {claim.credits.map((credit, index) => <TableRow key={credit.id} className={index < claim.credits.length - 1 ? "border-b-0" : undefined}><TableCell colSpan={4} className={`${wrap} pt-0 pl-6 text-sm`}>Credit note {credit.document}, {ledgerDate(credit.date)}{credit.createdBy ? ` · ${credit.createdBy}` : ""} · <EntryLink company={company} entry={credit.entry} />{credit.reversed ? " · Reversed" : ""}</TableCell>
        <TableCell className={`${amountCell} pt-0 text-sm${credit.reversed ? " line-through" : ""}`}>{money(credit.amount)}</TableCell><TableCell colSpan={2} className="pt-0" /></TableRow>)}</Fragment>)}</TableBody></Table></div>;
}

/** What was recorded, by whom, and which goods took it. */
export function RebateChanges({ company, rebate, onStep }: PartProps) {
  const me = useCurrentUser(); const symbol = rebate.currency.symbol;
  if (!rebate.changes.length) return <Empty>No rebate is recorded yet.</Empty>;
  return <div className="rounded-lg border bg-card"><Table aria-label="Recorded rebate" className="table-fixed">
    <TableHeader><TableRow><TableHead>What changed</TableHead><TableHead className="w-32 text-right">Amount</TableHead><TableHead className="w-56">Goods that took it</TableHead><TableHead className="w-44">Status</TableHead><TableHead className="w-14"><TableMenuHeader /></TableHead></TableRow></TableHeader>
    <TableBody>{rebate.changes.map((change) => { const expected = change.kind === changeKind.expected; const waiting = change.status === decision.waiting; const mine = needsAnother(change, me?.id); const name = `${changeTitle(change)}, ${ledgerDate(change.date)}`;
      return <TableRow key={change.id}>
        <TableCell className={wrap}><div className="font-medium">{changeTitle(change)}</div><div className={small}>{ledgerDate(change.date)}{expected ? ` · ${sized(rebate, change.counted)} counted` : ""}{change.expectedTotal === null ? "" : `, ${sized(rebate, change.expectedTotal)} expected`}</div>{change.reason ? <div className={small}>{change.reason}</div> : null}</TableCell>
        <TableCell className={amountCell}>{statementAmount(change.amount, symbol)}</TableCell>
        <TableCell className={`${wrap} text-sm`}>{change.places.map((place) => <div key={place.place} className="flex justify-between gap-2"><span className="min-w-0">{placeLabel(place.place)}</span><span className="shrink-0 tabular-nums">{statementAmount(place.value, company.ledgerCurrency.symbol)}</span></div>)}{change.entries.length ? <div className={small}>{change.entries.map((entry, index) => <Fragment key={entry.id}>{index ? ", " : null}<EntryLink company={company} entry={entry} /></Fragment>)}</div> : null}</TableCell>
        <TableCell className={wrap}><StatusBadge status={change.status} label={change.reversed ? "Reversed" : entryStatusLabel(change.status)} /><div className={small}>{waiting ? mine ? "Another person must approve it" : `Prepared by ${change.createdBy ?? "somebody"}` : `${change.decidedBy ?? "Somebody"}${change.decisionReason ? `: ${change.decisionReason}` : ""}`}</div></TableCell>
        <TableCell className="align-top">{waiting ? <TableMenu label={`Actions for ${name}`} items={[
          !mine && { id: "approve", label: "Approve", icon: ThumbsUp, require: expected ? ledgerKeys.approveRebateRecord : ledgerKeys.approveRebateDifference, onSelect: () => onStep({ kind: "decide", change, approving: true }) },
          { id: "reject", label: "Reject", icon: ThumbsDown, destructive: true, require: expected ? ledgerKeys.rejectRebateRecord : ledgerKeys.rejectRebateDifference, onSelect: () => onStep({ kind: "decide", change, approving: false }) },
        ]} /> : null}</TableCell></TableRow>; })}</TableBody></Table></div>;
}

const column = dataTableColumns<RebatePurchase>();
const right = (value: string) => <div className="text-right tabular-nums">{value}</div>;

/** The received batches behind the figure. Each counts once, and only what quality accepted. */
export function RebatePurchases({ company, rebate, asOf }: Omit<PartProps, "onStep"> & { asOf: string }) {
  const table = useServerTable({ pageSize: 20, resetKey: `${rebate.id}|${asOf}` }); const symbol = rebate.currency.symbol;
  const query = useRebatePurchasesQuery({ ...ledgerAudit.rebates, companyId: company.id, id: rebate.id, asOf, page: table.page, pageSize: table.pageSize }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? rebatePurchaseSchema.array().safeParse(query.currentData.data ?? []) : null, [query.currentData]);
  const rows = parsed?.success ? parsed.data : []; const meta = pageMeta(query.currentData, table, rows.length);
  const columns = useMemo(() => column.columns([
    column.accessor("date", { header: "Day", size: 100, cell: ({ row: { original: row } }) => <div className="whitespace-normal"><div>{ledgerDate(row.date)}</div><div className={small}><EntryLink company={company} entry={row.entry} /></div></div> }),
    column.accessor("batch", { header: "Batch", size: 230, cell: ({ row: { original: row } }) => <div className="whitespace-normal break-words"><div className="font-medium">{row.batch}</div><div className={small}>{[row.item, row.reference].filter(Boolean).join(" · ")}</div>{row.problem ? <div className="text-xs text-destructive">{row.problem}</div> : null}</div> }),
    column.accessor("received", { header: () => right("Received"), size: 120, cell: ({ row: { original: row } }) => right(amountOf(row.received, row.unit)) }),
    column.accessor("counted", { header: () => right("Counts"), size: 155, cell: ({ row: { original: row } }) => <div className="text-right whitespace-normal tabular-nums"><div>{amountOf(row.counted, row.unit)}</div>{row.waitingForQuality ? <div className={small}>{amountOf(row.waitingForQuality, row.unit)} waits for quality</div> : null}{row.rejected ? <div className={small}>{amountOf(row.rejected, row.unit)} rejected</div> : null}</div> }),
    column.accessor("value", { header: () => right("Value"), size: 120, cell: ({ row }) => right(formatMoney(row.original.value, symbol)) }),
    column.accessor("recorded", { header: () => right("Rebate recorded"), size: 125, cell: ({ row }) => right(statementAmount(row.original.recorded, symbol)) }),
  ]), [company, symbol]);
  return <ServerDataTable label="Purchases" columns={columns} rows={rows} getRowId={(row) => `${row.batchId}:${row.date}:${row.reference ?? ""}`} page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
    loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} onRetry={() => void query.refetch()} error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The purchases could not be read." : null} emptyTitle="Nothing was received in this period yet" />;
}

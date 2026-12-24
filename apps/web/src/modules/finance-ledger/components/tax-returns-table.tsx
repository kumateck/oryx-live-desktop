import { useMemo } from "react";
import { ArrowRight, Banknote, FileCheck2, ThumbsDown, ThumbsUp } from "lucide-react";
import { TableMenu } from "@/shared/actions";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import { entriesAccess } from "../lib/access";
import { decision, entryPath, ledgerDate, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { statementAmount } from "../lib/statements";
import { leftToPay, paymentKindLabel, returnStatusLabel, type TaxPayment, type TaxReturn } from "../lib/tax";
import { StatusBadge } from "./ledger-frame";
import { monthOf } from "./tax-return-dialogs";

export type ReturnAction = "approve" | "reject" | "filing" | "pay";
export interface TaxList<T> { rows: readonly T[]; loading: boolean; refreshing: boolean; error: string | null; refetch: () => void }
const returnColumn = dataTableColumns<TaxReturn>(); const paymentColumn = dataTableColumns<TaxPayment>();
const right = (value: string) => <div className="text-right tabular-nums">{value}</div>;

export function ReturnsTable({ company, list, onStep }: { company: LedgerCompany; list: TaxList<TaxReturn>; onStep: (kind: ReturnAction, item: TaxReturn) => void }) {
  const me = useCurrentUser(); const symbol = company.taxCurrency?.symbol ?? null;
  const columns = useMemo(() => returnColumn.columns([
    returnColumn.accessor("fromDate", { header: "Month", size: 115, cell: ({ row }) => monthOf(row.original.fromDate) }), returnColumn.accessor("name", { header: "Return", size: 165, cell: ({ row }) => <div className="whitespace-normal break-words">{row.original.name}</div> }),
    returnColumn.accessor("due", { header: () => right("To pay or credit"), size: 140, cell: ({ row }) => right(statementAmount(row.original.due, symbol)) }), returnColumn.accessor((row) => leftToPay(row), { id: "left", header: () => right("Left to pay"), size: 120, cell: ({ row: { original: item } }) => right(item.status === decision.approved ? statementAmount(leftToPay(item), symbol) : "–") }),
    returnColumn.accessor("dueDate", { header: "Due", size: 105, cell: ({ row }) => ledgerDate(row.original.dueDate) }),
    returnColumn.accessor("status", { header: "Status", size: 190, cell: ({ row: { original: item } }) => <div className="whitespace-normal"><StatusBadge status={item.status} label={returnStatusLabel(item)} />{item.filedReference ? <div className="text-xs text-muted-foreground">{item.filedReference}{item.filedOn ? `, ${ledgerDate(item.filedOn)}` : ""}</div> : item.decisionReason ? <div className="break-words text-xs text-muted-foreground">{item.decisionReason}</div>
      : item.status === decision.waiting && item.createdById === me?.id ? <div className="text-xs text-muted-foreground">Another person must approve it</div> : null}</div> }),
    returnColumn.display({ id: "actions", header: "", size: 50, cell: ({ row: { original: item } }) => <TableMenu label={`Actions for ${item.name}, ${monthOf(item.fromDate)}`} items={[
      item.status === decision.waiting && item.createdById !== me?.id && { id: "approve", label: "Approve", icon: ThumbsUp, require: ledgerKeys.approveTaxReturn, onSelect: () => onStep("approve", item) },
      item.status === decision.waiting && { id: "reject", label: "Reject", icon: ThumbsDown, destructive: true, require: ledgerKeys.rejectTaxReturn, onSelect: () => onStep("reject", item) },
      item.status === decision.approved && !item.filedReference && { id: "filing", label: "Record filing", icon: FileCheck2, require: ledgerKeys.recordTaxFiling, onSelect: () => onStep("filing", item) },
      leftToPay(item) > 0 && { id: "pay", label: "Record payment", icon: Banknote, require: ledgerKeys.createTaxPayment, onSelect: () => onStep("pay", item) },
      item.entry && { id: "entry", label: "Open entry", icon: ArrowRight, require: entriesAccess, to: entryPath(item.entry.id, company.id) }]} /> }),
  ]), [company.id, me?.id, onStep, symbol]);
  return <ClientDataTable label="Tax returns" columns={columns} rows={list.rows} getRowId={(row) => row.id} loading={list.loading} refreshing={list.refreshing} onRetry={list.refetch} error={list.error} emptyTitle="No returns yet" />;
}

export function PaymentsTable({ company, list }: { company: LedgerCompany; list: TaxList<TaxPayment> }) {
  const symbol = company.taxCurrency?.symbol ?? null;
  const columns = useMemo(() => paymentColumn.columns([
    paymentColumn.accessor("date", { header: "Paid on", size: 110, cell: ({ row }) => ledgerDate(row.original.date) }), paymentColumn.accessor((row) => row.return ?? paymentKindLabel(row.kind), { id: "for", header: "For", size: 240 }), paymentColumn.accessor("reference", { header: "Receipt", size: 180 }),
    paymentColumn.accessor("amount", { header: () => right("Amount"), size: 140, cell: ({ row }) => right(statementAmount(row.original.amount, symbol)) }), paymentColumn.accessor((row) => row.entry?.status ?? 0, { id: "status", header: "Status", size: 150, cell: ({ row: { original: item } }) => <StatusBadge status={item.entry?.status ?? 0} label={item.entry?.status === decision.approved ? "Posted" : item.entry?.status === decision.rejected ? "Rejected" : "Awaiting approval"} /> }),
    paymentColumn.display({ id: "actions", header: "", size: 50, cell: ({ row: { original: item } }) => item.entry ? <TableMenu label={`Actions for the payment ${item.reference}`} items={[{ id: "entry", label: "Open entry", icon: ArrowRight, require: entriesAccess, to: entryPath(item.entry.id, company.id) }]} /> : null }),
  ]), [company.id, symbol]);
  return <ClientDataTable label="Tax payments" columns={columns} rows={list.rows} getRowId={(row) => row.id} loading={list.loading} refreshing={list.refreshing} onRetry={list.refetch} error={list.error} emptyTitle="No payments yet" />;
}

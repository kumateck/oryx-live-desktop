import { useMemo, useState } from "react";
import { ChevronDown, FilePlus2, Printer, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { DropdownButton } from "@/shared/actions";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDate } from "@/shared/format/dates";
import { Skeleton } from "@/shared/skeleton/skeleton";
import { cn } from "@/lib/utils";
import { useCommercialTransactionQuery } from "../api/commercial-transaction-api";
import { cancellable, commercialAudit, commercialKeys, withDetail, detailSchema, transactionStatus, transactionStatusLabel, type TransactionSummary } from "../lib/commercial-transactions";
import { CancelTransactionDialog } from "./cancel-transaction-dialog";
import { CommercialDocumentPrint } from "./commercial-document-print";
import { CommercialStepDialog, type CommercialStep } from "./commercial-step-dialog";
import { CurrencyTotals, linePrice, packs, ProductsAndBatches } from "./commercial-cells";

/** One commercial transaction: number, status and customer, with its packing lists and priced lines folded beneath. */
export function CommercialTransactionItem({ transaction }: { transaction: TransactionSummary }) {
  const [open, setOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [step, setStep] = useState<CommercialStep | null>(null);
  const [printing, setPrinting] = useState<"pfi" | "invoice" | null>(null);
  const priced = transaction.status === transactionStatus.priced;
  const actions = [
    ...(priced && !transaction.pfiCode ? [{ id: "pfi", label: "Generate PFI", icon: FilePlus2, require: commercialKeys.generatePfi, onSelect: () => setStep("pfi") }] : []),
    ...(priced && transaction.pfiCode ? [{ id: "invoice", label: "Generate invoice", icon: FilePlus2, require: commercialKeys.generateInvoice, onSelect: () => setStep("invoice") }] : []),
    ...(transaction.pfiCode ? [{ id: "print-pfi", label: "Print PFI", icon: Printer, require: withDetail(commercialKeys.viewPfi), onSelect: () => setPrinting("pfi") }] : []),
    ...(transaction.invoiceCode ? [{ id: "print-invoice", label: "Print invoice", icon: Printer, require: withDetail(commercialKeys.viewInvoice), onSelect: () => setPrinting("invoice") }] : []),
    ...(cancellable(transaction.status) ? [{ id: "cancel", label: "Cancel transaction", icon: XCircle, destructive: true,
      require: commercialKeys.cancel, onSelect: () => setCancelling(true) }] : []),
  ];
  return <Collapsible open={open} onOpenChange={setOpen} className="rounded-md border">
    <div className="flex flex-wrap items-center justify-between gap-3 px-3 py-2">
      <CollapsibleTrigger asChild>
        <button type="button" className="flex min-w-0 flex-1 items-center gap-3 text-left" aria-label={`${open ? "Hide" : "Show"} ${transaction.code}`}>
          <ChevronDown aria-hidden className={cn("size-4 shrink-0 transition-transform motion-reduce:transition-none", open ? "rotate-0" : "-rotate-90")} />
          <span className="font-medium">{transaction.code}</span>
          <Badge variant={transaction.status === transactionStatus.cancelled ? "outline" : "default"}>{transactionStatusLabel(transaction.status)}</Badge>
          <span className="truncate">{transaction.customerName}</span>
          {transaction.pfiCode ? <span className="text-sm">{transaction.pfiCode}{transaction.invoiceCode ? ` · ${transaction.invoiceCode}` : ""}</span> : null}
          <span className="text-sm text-muted-foreground">{transaction.packingListCount} packing list{transaction.packingListCount === 1 ? "" : "s"} · {packs(transaction.totalPacks)}</span>
        </button>
      </CollapsibleTrigger>
      <div className="flex items-center gap-3 text-sm"><CurrencyTotals totals={transaction.totals} />
        {actions.length > 0 ? <DropdownButton label="Actions" items={actions} /> : null}</div>
    </div>
    <CollapsibleContent>{open ? <TransactionLines id={transaction.id} /> : null}</CollapsibleContent>
    {cancelling ? <CancelTransactionDialog transaction={transaction} onClose={() => setCancelling(false)} /> : null}
    {step ? <CommercialStepDialog step={step} transaction={transaction} onClose={() => setStep(null)} /> : null}
    {printing ? <CommercialDocumentPrint id={transaction.id} kind={printing} onClose={() => setPrinting(null)} /> : null}
  </Collapsible>;
}

export function TransactionLines({ id }: { id: string }) {
  const query = useCommercialTransactionQuery({ ...commercialAudit, id });
  const parsed = useMemo(() => query.currentData ? detailSchema.safeParse(query.currentData) : null, [query.currentData]);
  if (query.isLoading) return <div aria-label="Loading transaction" className="space-y-2 border-t p-3"><Skeleton className="h-4 w-1/3" /><Skeleton className="h-16 w-full" /></div>;
  if (query.error || (parsed && !parsed.success)) return <div role="alert" className="flex items-center gap-2 border-t p-3 text-sm text-destructive">
    {query.error ? apiErrorMessage(query.error) : "The transaction could not be read."}<Button size="sm" variant="outline" onClick={() => void query.refetch()}>Retry</Button></div>;
  if (!parsed?.success) return null;
  const detail = parsed.data;
  return <div className="space-y-3 border-t p-3 text-sm">
    <p className="text-muted-foreground">Priced {formatDate(detail.pricedAt)}{detail.createdBy ? ` by ${detail.createdBy}` : ""}.{detail.notes ? ` Note: ${detail.notes}` : ""}
      {detail.cancelledAt ? ` Cancelled ${formatDate(detail.cancelledAt)}: ${detail.cancellationReason ?? ""}` : ""}</p>
    {detail.packingLists.some((list) => list.changed) ? <p role="alert" className="text-destructive">
      A packing list changed after consolidation (cancelled or awaiting revision). Cancel this transaction and consolidate again.</p> : null}
    {detail.packingLists.map((list) => {
      const lines = detail.lines.filter((line) => line.packingListId === list.id);
      return <section key={list.id} aria-label={list.reference ?? "Packing list"} className="space-y-1">
        <h3 className="font-medium">{list.reference} <span className="font-normal text-muted-foreground">· {list.departments.join(", ")} · {packs(list.totalPacks)}</span></h3>
        <table className="w-full text-left"><thead className="text-xs text-muted-foreground"><tr><th className="py-1 font-medium">Product and batches</th>
          <th className="font-medium">Packs</th><th className="font-medium">Price per pack</th><th className="font-medium">Source</th><th className="text-right font-medium">Amount</th></tr></thead>
          <tbody>{lines.map((line) => <tr key={line.productPackingId} className="border-t align-top">
            <td className="py-1"><ProductsAndBatches lines={[line]} /></td><td className="tabular-nums">{packs(line.packs)}</td>
            <td className="tabular-nums">{linePrice(line)}{line.discountPercent > 0 ? <span className="block text-xs text-muted-foreground">less {line.discountPercent}%</span> : null}</td>
            <td className="text-xs">{line.priceSourceReference}</td><td className="text-right tabular-nums">{line.amount === null ? "–" : linePrice({ ...line, unitPrice: line.amount })}</td></tr>)}</tbody></table>
      </section>;
    })}
  </div>;
}

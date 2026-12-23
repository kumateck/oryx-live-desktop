import { useMemo, useState } from "react";
import { ChevronDown, FilePlus2, Printer, RefreshCw, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useAccess } from "@/shared/auth/use-access";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDate } from "@/shared/format/dates";
import { PackQuantity } from "@/shared/packing/pack-quantity";
import { Skeleton } from "@/shared/skeleton/skeleton";
import { cn } from "@/lib/utils";
import { useCommercialTransactionQuery } from "../api/commercial-transaction-api";
import { sharedNumber, cancellable, commercialAudit, commercialKeys, recostable, withDetail, detailSchema, transactionStatus, transactionStatusLabel, type TransactionSummary } from "../lib/commercial-transactions";
import { CancelTransactionDialog } from "./cancel-transaction-dialog";
import { CommercialDocumentPrint, type CommercialDocument } from "./commercial-document-print";
import { CommercialStepDialog } from "./commercial-step-dialog";
import { EarlierVersions } from "./earlier-versions";
import { useCommercialStep } from "../hooks/use-commercial-step";
import { CurrencyTotals, linePrice, packs, ProductsAndBatches } from "./commercial-cells";

/** One commercial transaction: number, status and customer, with its packing lists and priced lines folded beneath. */
export function CommercialTransactionItem({ transaction }: { transaction: TransactionSummary }) {
  const [open, setOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [printing, setPrinting] = useState<CommercialDocument | null>(null);
  const [recosting, setRecosting] = useState(false);
  const { has, allows } = useAccess();
  const { busy, run } = useCommercialStep(transaction);
  const priced = transaction.status === transactionStatus.priced;
  // The buttons stand in the row, justified against the number, status and customer, and act at once.
  const buttons = [
    priced && !transaction.pfiCode && has(commercialKeys.generatePfi) ? <Button key="pfi" size="sm" disabled={busy !== null} onClick={() => void run("pfi")}><FilePlus2 />{busy === "pfi" ? "Generating…" : "Generate PFI"}</Button> : null,
    priced && transaction.pfiCode && has(commercialKeys.generateInvoice) ? <Button key="invoice" size="sm" disabled={busy !== null} onClick={() => void run("invoice")}><FilePlus2 />{busy === "invoice" ? "Generating…" : "Generate Invoice"}</Button> : null,
    recostable(transaction.status) && has(commercialKeys.create) ? <Button key="recost" size="sm" onClick={() => setRecosting(true)}><RefreshCw />Cost again</Button> : null,
    transaction.pfiCode && allows(withDetail(commercialKeys.viewPfi)) ? <Button key="print-pfi" size="sm" variant="outline" onClick={() => setPrinting("pfi")}><Printer />Print PFI</Button> : null,
    transaction.invoiceCode && allows(withDetail(commercialKeys.viewInvoice)) ? <Button key="print-invoice" size="sm" variant="outline" onClick={() => setPrinting("invoice")}><Printer />Print Invoice</Button> : null,
    cancellable(transaction) && has(commercialKeys.cancel) ? <Button key="cancel" size="sm" variant="outline" onClick={() => setCancelling(true)}><XCircle />Cancel</Button> : null,
  ].filter(Boolean);
  return <Collapsible open={open} onOpenChange={setOpen} className="rounded-md border">
    <div className="flex flex-wrap items-center justify-between gap-3 px-3 py-2">
      <CollapsibleTrigger asChild>
        <button type="button" className="flex min-w-0 flex-1 items-center gap-3 text-left" aria-label={`${open ? "Hide" : "Show"} ${transaction.code}`}>
          <ChevronDown aria-hidden className={cn("size-4 shrink-0 transition-transform motion-reduce:transition-none", open ? "rotate-0" : "-rotate-90")} />
          <span className="font-medium">{transaction.code}</span>
          <Badge variant={transaction.status === transactionStatus.cancelled ? "outline" : recostable(transaction.status) ? "destructive" : "default"}>{transactionStatusLabel(transaction.status)}</Badge>
          <span className="truncate">{transaction.customerName}</span>
          {transaction.pfiCode ? <span className="text-sm">PFI {sharedNumber(transaction.pfiCode)}{transaction.invoiceCode ? ` · INV ${sharedNumber(transaction.invoiceCode)}` : ""}</span> : null}
          <span className="text-sm text-muted-foreground">{transaction.packingListCount} packing list{transaction.packingListCount === 1 ? "" : "s"} · {packs(transaction.totalPacks)}</span>
        </button>
      </CollapsibleTrigger>
      <div className="flex items-center gap-3 text-sm"><CurrencyTotals totals={transaction.totals} />
        {buttons.length > 0 ? <div className="flex flex-wrap gap-2">{buttons}</div> : null}</div>
    </div>
    <CollapsibleContent>{open ? <TransactionLines id={transaction.id} /> : null}</CollapsibleContent>
    {cancelling ? <CancelTransactionDialog transaction={transaction} onClose={() => setCancelling(false)} /> : null}
    {recosting ? <CommercialStepDialog step="recost" transaction={transaction} onClose={() => setRecosting(false)} /> : null}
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
    {detail.status === transactionStatus.recostRequired ? <p role="alert" className="text-destructive">A packing list was edited after costing, so these prices, the PFI and the invoice no longer hold. {
      detail.packingLists.some((list) => list.awaitingApproval) ? `${detail.packingLists.filter((list) => list.awaitingApproval).map((list) => list.reference).join(", ")} must be submitted to Costing and approved first.` : "Cost it again."}</p> : null}
    {detail.status === transactionStatus.rejected ? <p role="alert" className="text-destructive">Rejected {formatDate(detail.rejectedAt)}: {detail.rejectionReason}. Cost it again or cancel it.</p> : null}
    {detail.packingLists.map((list) => {
      const lines = detail.lines.filter((line) => line.packingListId === list.id);
      return <section key={list.id} aria-label={list.reference ?? "Packing list"} className="space-y-1">
        <h3 className="font-medium">{list.reference} <span className="font-normal text-muted-foreground">· {list.departments.join(", ")} · {packs(list.totalPacks)}</span></h3>
        <table className="w-full text-left"><thead className="text-xs text-muted-foreground"><tr><th className="py-1 font-medium">Product and batches</th>
          <th className="font-medium">Packs</th><th className="font-medium">Price per pack</th><th className="font-medium">Source</th><th className="text-right font-medium">Amount</th></tr></thead>
          <tbody>{lines.map((line) => <tr key={line.productPackingId} className="border-t align-top">
            <td className="py-1"><ProductsAndBatches lines={[line]} /></td><td className="tabular-nums"><PackQuantity packs={line.packs} perShipper={line.packsPerShipper} /></td>
            <td className="tabular-nums">{linePrice(line)}{line.discountPercent > 0 ? <span className="block text-xs text-muted-foreground">less {line.discountPercent}%</span> : null}</td>
            <td className="text-xs">{line.priceSourceReference}</td><td className="text-right tabular-nums">{line.amount === null ? "–" : linePrice({ ...line, unitPrice: line.amount })}</td></tr>)}</tbody></table>
      </section>;
    })}
    <EarlierVersions revisions={detail.revisions} />
  </div>;
}

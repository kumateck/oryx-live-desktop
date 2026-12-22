import { useMemo, useState } from "react";
import { Paperclip, Printer, Send, ThumbsDown, ThumbsUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAccess } from "@/shared/auth/use-access";
import { KeyFact } from "@/shared/detail/key-facts";
import { RecordAlerts, type RecordAlert } from "@/shared/detail/record-alerts";
import { Tabs, useTabParam, type TabItem } from "@/shared/detail/tabs";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDate } from "@/shared/format/dates";
import { PageHeader } from "@/shared/navigation/page-header";
import { DetailPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { useCommercialTransactionQuery } from "../api/commercial-transaction-api";
import { sharedNumber, approvedOrdersPath, commercialAudit, commercialKeys, withDetail, customerOrdersPath, detailSchema, recostable, transactionStatus, transactionStatusLabel, type TransactionDetail } from "../lib/commercial-transactions";
import { CommercialDocumentBody, CommercialDocumentPrint, documentCode, documentTitles, type CommercialDocument } from "./commercial-document-print";
import { CommercialStepDialog, type CommercialStep } from "./commercial-step-dialog";
import { CurrencyTotals, packs } from "./commercial-cells";
import { TransactionLines } from "./commercial-transaction-item";
import { CustomerOrderProgress } from "./customer-order-progress";
import { SendPfiDialog } from "./send-pfi-dialog";

type View = CommercialDocument | "pricing";

/** What needs attention: a rejection, documents that no longer hold, or a cancellation. */
function alertsFor(detail: TransactionDetail): RecordAlert[] {
  const alerts: RecordAlert[] = [];
  if (detail.cancelledAt) alerts.push({ id: "cancelled", level: "problem", text: `Cancelled ${formatDate(detail.cancelledAt) ?? ""}: ${detail.cancellationReason ?? "no reason given"}. Its documents are void.` });
  if (detail.rejectedAt && detail.status === transactionStatus.pfiSent) alerts.push({ id: "po-rejected", level: "problem", text: `Rejected ${formatDate(detail.rejectedAt) ?? ""}: ${detail.rejectionReason ?? ""}. Record the customer's PO again.` });
  if (recostable(detail.status)) alerts.push({ id: "recost", level: "problem", tab: "pricing",
    text: detail.status === transactionStatus.rejected ? `Rejected ${formatDate(detail.rejectedAt) ?? ""}: ${detail.rejectionReason ?? ""}. Cost it again or cancel it.` : "A packing list was edited after costing, so the PFI and invoice no longer hold. Cost it again." });
  if (detail.packingLists.some((list) => list.changed)) alerts.push({ id: "changed", level: "warning", tab: "pricing", text: "A packing list changed after consolidation. Cancel this transaction and consolidate again." });
  return alerts;
}

/** The approval document of a customer order: the invoice on the page, its PFI and packing list a tab away, and where the order stands. */
export function CustomerOrderDocument({ id }: { id: string }) {
  const query = useCommercialTransactionQuery({ ...commercialAudit, id });
  const parsed = useMemo(() => query.currentData ? detailSchema.safeParse(query.currentData) : null, [query.currentData]);
  if (query.isLoading) return <DetailPageSkeleton label="Loading customer order" />;
  if (query.error || !parsed?.success) return <div role="alert" className="flex items-center gap-2 text-sm text-destructive">
    {query.error ? apiErrorMessage(query.error) : "The customer order could not be read."}<Button size="sm" variant="outline" onClick={() => void query.refetch()}>Retry</Button></div>;
  return <OrderDocument detail={parsed.data} />;
}

function OrderDocument({ detail }: { detail: TransactionDetail }) {
  const { has, allows } = useAccess();
  const [step, setStep] = useState<CommercialStep | null>(null);
  const [printing, setPrinting] = useState<CommercialDocument | null>(null);
  const [sending, setSending] = useState(false);
  const waiting = detail.status === transactionStatus.awaitingApproval;
  const back = detail.status === transactionStatus.approved ? approvedOrdersPath : customerOrdersPath;
  const tabs: TabItem<View>[] = [
    ...(detail.invoiceCode && allows(withDetail(commercialKeys.viewInvoice)) ? [{ id: "invoice" as const, label: `Invoice ${sharedNumber(detail.invoiceCode)}` }] : []),
    ...(detail.pfiCode ? [{ id: "pfi" as const, label: `PFI ${sharedNumber(detail.pfiCode)}` }, { id: "packing" as const, label: `Packing list${detail.packingLists.length === 1 ? "" : "s"}` }] : []),
    { id: "pricing", label: "Pricing and history" },
  ];
  const [view, setView] = useTabParam(tabs, tabs[0]?.id ?? "pricing", "document");
  const shown = view === "pricing" ? null : view;
  const actions = [
    waiting && has(commercialKeys.approve) ? <Button key="approve" size="sm" onClick={() => setStep("approve")}><ThumbsUp />Approve</Button> : null,
    waiting && has(commercialKeys.reject) ? <Button key="reject" size="sm" variant="outline" className="text-destructive" onClick={() => setStep("reject")}><ThumbsDown />Reject</Button> : null,
    detail.status === transactionStatus.documented && has(commercialKeys.sendPfi) ? <Button key="send" size="sm" onClick={() => setSending(true)}><Send />Send PFI and packing list</Button> : null,
  ].filter(Boolean);
  return <article className="min-w-0 space-y-4">
    <PageHeader title={`Customer order ${detail.code}`} crumbs={[{ label: "Customer purchase orders", to: back }, { label: detail.code }]}
      actions={actions.length > 0 ? <>{actions}</> : undefined} />
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <Badge variant={detail.status === transactionStatus.cancelled ? "outline" : recostable(detail.status) ? "destructive" : "default"}>{transactionStatusLabel(detail.status)}</Badge>
      <span className="text-muted-foreground">{detail.customerName}{detail.revisionNumber > 0 ? ` · revision ${detail.revisionNumber}` : ""}</span>
    </div>
    <RecordAlerts alerts={alertsFor(detail)} onOpenTab={(tab) => setView(tab as View)} />
    <CustomerOrderProgress detail={detail} />
    <dl className="grid min-w-0 gap-3 sm:grid-cols-2 xl:grid-cols-5">
      <KeyFact label="Customer" value={detail.customerName ?? "–"} note={[detail.customerAddress, detail.customerPhone, detail.customerEmail].filter(Boolean).join(" · ") || undefined} />
      <KeyFact label="Value" value={<CurrencyTotals totals={detail.totals} />} note={`Priced ${formatDate(detail.pricedAt) ?? ""}`} />
      <KeyFact label="Packs" value={packs(detail.totalPacks)} note={`${detail.packingLists.length} packing list${detail.packingLists.length === 1 ? "" : "s"}`} />
      <KeyFact label="Customer PO" value={detail.customerPoNumber ?? "Not received"} note={detail.customerPoNumber ? <>
        {formatDate(detail.customerPoDate)}{detail.customerPoAttachmentLink ? <> · <a href={detail.customerPoAttachmentLink} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 underline">
          <Paperclip className="size-3" aria-hidden="true" />{detail.customerPoAttachmentName ?? "Open file"}</a></> : null}</> : undefined} />
      <KeyFact label="Sent to customer" value={formatDate(detail.pfiSentAt) ?? "Not yet"} note={detail.pfiSentTo ?? undefined} />
    </dl>
    {detail.customerPoNotes ? <p className="ui-card border bg-card text-sm"><span className="font-medium">PO notes:</span> {detail.customerPoNotes}</p> : null}
    <Tabs label="Documents" tabs={tabs} active={view} onSelect={setView}>
      {shown ? <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-muted-foreground">{shown === "packing" ? `${detail.packingListCount === 1 ? "The packing list" : `${detail.packingListCount} packing lists`}` : `${documentTitles[shown]} ${sharedNumber(documentCode(detail, shown))}`}, as it prints.{detail.pfiSentTo && shown !== "invoice" ? ` Sent to ${detail.pfiSentTo}.` : ""}</p>
          <Button size="sm" variant="outline" onClick={() => setPrinting(shown)}><Printer />Print {documentTitles[shown].toLowerCase()}</Button>
        </div>
        <div className="overflow-x-auto rounded-md bg-muted/60 p-3">
          <article aria-label={documentTitles[shown]} className="print-sheet print-sheet-on-page">
            <CommercialDocumentBody detail={detail} kind={shown} /></article>
        </div>
      </div> : <TransactionLines id={detail.id} />}
    </Tabs>
    {sending ? <SendPfiDialog transaction={detail} onClose={() => setSending(false)} /> : null}
    {step ? <CommercialStepDialog step={step} transaction={detail} onClose={() => setStep(null)} /> : null}
    {printing ? <CommercialDocumentPrint id={detail.id} kind={printing} onClose={() => setPrinting(null)} /> : null}
  </article>;
}

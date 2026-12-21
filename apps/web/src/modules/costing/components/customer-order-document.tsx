import { useMemo, useState } from "react";
import { Link } from "react-router";
import { Printer, Send, ThumbsDown, ThumbsUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownButton } from "@/shared/actions";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDate } from "@/shared/format/dates";
import { DetailPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { useCommercialTransactionQuery } from "../api/commercial-transaction-api";
import { approvedOrdersPath, commercialAudit, commercialKeys, withDetail, customerOrdersPath, detailSchema, transactionStatus, transactionStatusLabel } from "../lib/commercial-transactions";
import { CommercialDocumentPrint, type CommercialDocument } from "./commercial-document-print";
import { CommercialStepDialog, type CommercialStep } from "./commercial-step-dialog";
import { CurrencyTotals } from "./commercial-cells";
import { TransactionLines } from "./commercial-transaction-item";
import { SendPfiDialog } from "./send-pfi-dialog";

const fact = (label: string, value: string | null | undefined) => <div><dt className="text-xs text-muted-foreground">{label}</dt><dd>{value || "–"}</dd></div>;

/** The approval document of a customer order: its PFI, invoice and packing lists, approved or rejected together before anything goes to the customer. */
export function CustomerOrderDocument({ id }: { id: string }) {
  const query = useCommercialTransactionQuery({ ...commercialAudit, id });
  const parsed = useMemo(() => query.currentData ? detailSchema.safeParse(query.currentData) : null, [query.currentData]);
  const [step, setStep] = useState<CommercialStep | null>(null);
  const [printing, setPrinting] = useState<CommercialDocument | null>(null);
  const [sending, setSending] = useState(false);
  if (query.isLoading) return <DetailPageSkeleton label="Loading customer order" />;
  if (query.error || !parsed?.success) return <div role="alert" className="flex items-center gap-2 text-sm text-destructive">
    {query.error ? apiErrorMessage(query.error) : "The customer order could not be read."}<Button size="sm" variant="outline" onClick={() => void query.refetch()}>Retry</Button></div>;
  const detail = parsed.data;
  const waiting = detail.status === transactionStatus.awaitingApproval;
  const back = detail.status === transactionStatus.approved ? approvedOrdersPath : customerOrdersPath;
  return <section className="page-fill space-y-4">
    <header className="flex flex-wrap items-start justify-between gap-3">
      <div><Link to={back} className="text-sm text-muted-foreground hover:underline">Customer purchase orders</Link>
        <h1 className="flex items-center gap-2 text-xl font-semibold">{detail.code}<Badge>{transactionStatusLabel(detail.status)}</Badge></h1>
        <p className="text-sm text-muted-foreground">{detail.customerName}</p></div>
      <DropdownButton label="Actions" items={[
        ...(waiting ? [{ id: "approve", label: "Approve", icon: ThumbsUp, require: commercialKeys.approve, onSelect: () => setStep("approve") },
          { id: "reject", label: "Reject", icon: ThumbsDown, destructive: true, require: commercialKeys.reject, onSelect: () => setStep("reject") }] : []),
        ...(detail.status === transactionStatus.documented ? [{ id: "send", label: "Send PFI and packing list", icon: Send, require: commercialKeys.sendPfi, onSelect: () => setSending(true) }] : []),
        ...(detail.pfiCode ? [{ id: "print-packing", label: "Print packing list", icon: Printer, require: withDetail(commercialKeys.viewPfi), onSelect: () => setPrinting("packing") }] : []),
        ...(detail.pfiCode ? [{ id: "print-pfi", label: "Print PFI", icon: Printer, require: withDetail(commercialKeys.viewPfi), onSelect: () => setPrinting("pfi") }] : []),
        ...(detail.invoiceCode ? [{ id: "print-invoice", label: "Print invoice", icon: Printer, require: withDetail(commercialKeys.viewInvoice), onSelect: () => setPrinting("invoice") }] : []),
      ]} />
    </header>
    {detail.rejectedAt && detail.status === transactionStatus.pfiSent ? <p role="alert" className="text-sm text-destructive">
      Rejected {formatDate(detail.rejectedAt)}: {detail.rejectionReason}. Record the customer's PO again.</p> : null}
    <dl className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
      {fact("PFI", detail.pfiCode && `${detail.pfiCode} · ${formatDate(detail.pfiGeneratedAt) ?? ""}${detail.pfiGeneratedBy ? ` · ${detail.pfiGeneratedBy}` : ""}`)}
      {fact("Invoice", detail.invoiceCode && `${detail.invoiceCode} · ${formatDate(detail.invoiceGeneratedAt) ?? ""}${detail.invoiceGeneratedBy ? ` · ${detail.invoiceGeneratedBy}` : ""}`)}
      {fact("Documents approved", formatDate(detail.documentsApprovedAt))}
      {fact("Sent to customer", detail.pfiSentAt && [formatDate(detail.pfiSentAt), detail.pfiSentBy, detail.pfiSentTo].filter(Boolean).join(" · "))}
      <div><dt className="text-xs text-muted-foreground">Value</dt><dd><CurrencyTotals totals={detail.totals} /></dd></div>
      {fact("Customer PO", detail.customerPoNumber && `${detail.customerPoNumber} · ${formatDate(detail.customerPoDate) ?? ""}`)}
      <div><dt className="text-xs text-muted-foreground">PO attachment</dt><dd>{detail.customerPoAttachmentLink
        ? <a href={detail.customerPoAttachmentLink} target="_blank" rel="noreferrer" className="underline">{detail.customerPoAttachmentName ?? "Open file"}</a> : "–"}</dd></div>
      {fact("Reconciled", detail.customerPoReconciledAt && `${formatDate(detail.customerPoReconciledAt) ?? ""}${detail.customerPoReconciledBy ? ` · ${detail.customerPoReconciledBy}` : ""}`)}
      {fact("Approved to customer orders", formatDate(detail.approvedAt))}
      {detail.customerPoNotes ? <div className="sm:col-span-2 lg:col-span-4">{fact("PO notes", detail.customerPoNotes)}</div> : null}
    </dl>
    <div className="rounded-md border"><h2 className="px-3 pt-2 font-medium">Packing lists and PFI lines</h2><TransactionLines id={detail.id} /></div>
    {sending ? <SendPfiDialog transaction={detail} onClose={() => setSending(false)} /> : null}
    {step ? <CommercialStepDialog step={step} transaction={detail} onClose={() => setStep(null)} /> : null}
    {printing ? <CommercialDocumentPrint id={detail.id} kind={printing} onClose={() => setPrinting(null)} /> : null}
  </section>;
}

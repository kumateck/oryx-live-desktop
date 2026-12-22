import { useMemo } from "react";
import { formatDate, formatMonthYear } from "@/shared/format/dates";
import { PrintPreviewDialog } from "@/shared/print/print-preview-dialog";
import { PrintFacts, PrintHeader, PrintSignatures, PrintTable, type PrintColumn } from "@/shared/print/print-sheet";
import { shipperSplit } from "@/shared/packing/packs";
import { signerLines, signerRole } from "@/shared/reviews/document-signers";
import { formatQuantityNumber } from "@/shared/units/quantity";
import { useCommercialTransactionQuery } from "../api/commercial-transaction-api";
import { commercialAudit, detailSchema, type CommercialLine, type TransactionDetail } from "../lib/commercial-transactions";
import { CurrencyTotals, linePrice } from "./commercial-cells";

/** The packing list here is the customer's copy: batches and packs, never prices. */
export type CommercialDocument = "pfi" | "invoice" | "packing";
export const documentTitles: Record<CommercialDocument, string> = { pfi: "Proforma Invoice", invoice: "Invoice", packing: "Packing List" };

const split = (row: CommercialLine) => row.packsPerShipper && row.packsPerShipper > 0 ? shipperSplit(row.packs, row.packsPerShipper) : null;
const goods: readonly PrintColumn<CommercialLine>[] = [
  { id: "shippers", header: "Shippers", cell: (row) => { const at = split(row); return at ? formatQuantityNumber(at.shippers, "entered") : "–"; }, align: "right", width: "9%" },
  { id: "loose", header: "Loose", cell: (row) => { const at = split(row); return at?.loose ? formatQuantityNumber(at.loose, "entered") : "–"; }, align: "right", width: "8%" },
];
const batchCount: PrintColumn<CommercialLine> = { id: "batches", header: "No. of batches", cell: (row) => row.batches.length, align: "right", width: "10%" };
const prices: readonly PrintColumn<CommercialLine>[] = [
  { id: "packing", header: "Pack size", cell: (row) => row.packingStyle, width: "13%" },
  { id: "packs", header: "Packs / bottles", cell: (row) => formatQuantityNumber(row.packs, "entered"), align: "right", width: "11%" },
  { id: "product", header: "Description", cell: (row) => row.productName },
  { id: "price", header: "Unit price", cell: (row) => `${linePrice(row)}${row.discountPercent > 0 ? ` less ${row.discountPercent}%` : ""}`, align: "right", width: "11%" },
  { id: "amount", header: "Amount", cell: (row) => row.amount === null ? "–" : linePrice({ ...row, unitPrice: row.amount }), align: "right", width: "14%" },
];
/** The columns of the client's own PFI and invoice. Only the invoice counts the batches. */
const documentColumns: Record<"pfi" | "invoice", readonly PrintColumn<CommercialLine>[]> = { pfi: [...goods, ...prices], invoice: [...goods, batchCount, ...prices] };

/** The manager is the last person to approve the documents. The auditor and the head of control sign by hand. */
const commercialLines = [{ label: "Manager", role: signerRole.approved }, { label: "Auditor" }, { label: "Head of Control" }];
const packingLines = [{ label: "Prepared by", role: signerRole.prepared }, { label: "Checked by", role: signerRole.checked }, { label: "Approved by", role: signerRole.approved }];

interface BatchRow { key: string; line: CommercialLine; batch: CommercialLine["batches"][number] }
const batchColumns: readonly PrintColumn<BatchRow>[] = [
  { id: "no", header: "#", cell: (_row, index) => index + 1, width: "5%" },
  { id: "product", header: "Product", cell: ({ line }) => <>{line.productName}<br /><small>{line.productCode}</small></>, width: "30%" },
  { id: "packing", header: "Packing style", cell: ({ line }) => line.packingStyle, width: "20%" },
  { id: "batch", header: "Batch", cell: ({ batch }) => batch.batchNumber ?? "–", width: "15%" },
  { id: "made", header: "Mfg date", cell: ({ batch }) => formatMonthYear(batch.manufacturingDate) ?? "–", width: "10%" },
  { id: "expires", header: "Exp date", cell: ({ batch }) => formatMonthYear(batch.expiryDate) ?? "–", width: "10%" },
  { id: "packs", header: "Packs", cell: ({ batch }) => formatQuantityNumber(batch.packs, "entered"), align: "right", width: "10%" },
];
function PackingLists({ detail }: { detail: TransactionDetail }) {
  return <>{detail.packingLists.map((list, index) => {
    const rows = detail.lines.filter((line) => line.packingListId === list.id).flatMap((line) => line.batches.map((batch, at) => ({ key: `${line.lineId ?? line.productPackingId}|${String(at)}`, line, batch })));
    return <div key={list.id} style={index > 0 ? { breakBefore: "page" } : undefined}>
      <PrintHeader title={documentTitles.packing} reference={list.reference} />
      <PrintFacts facts={[{ label: "Customer", value: detail.customerName }, { label: "Address", value: detail.customerAddress ?? "–" }, { label: "PFI No.", value: sharedNumber(detail.pfiCode) || "–" },
        { label: "Date", value: formatDate(detail.pfiGeneratedAt) }, { label: "Total packs", value: formatQuantityNumber(list.totalPacks, "entered") }]} />
      <PrintTable columns={batchColumns} rows={rows} rowKey={(row) => row.key} empty="No batches." />
      <PrintSignatures signers={signerLines(packingLines, list.signers)} />
    </div>;
  })}</>;
}

/** The PFI or the invoice of a commercial transaction, from its stored prices, or the packing lists that go to the customer with the PFI. */
export function CommercialDocumentPrint({ id, kind, onClose }: { id: string; kind: CommercialDocument; onClose: () => void }) {
  const query = useCommercialTransactionQuery({ ...commercialAudit, id });
  const parsed = useMemo(() => query.currentData ? detailSchema.safeParse(query.currentData) : null, [query.currentData]);
  const detail = parsed?.success ? parsed.data : null;
  const title = documentTitles[kind];
  const code = documentCode(detail, kind);
  return <PrintPreviewDialog title={`${title} · ${code ?? ""}`} landscape={kind !== "packing"} ready={Boolean(detail)} onClose={onClose}
    note={query.error || parsed?.success === false ? "The document could not be loaded." : detail?.status === 1 ? "This transaction was cancelled; the document is void." : detail?.status === 7 ? "A packing list was edited after costing; this document no longer holds." : null}>
    {detail ? <CommercialDocumentBody detail={detail} kind={kind} /> : null}
  </PrintPreviewDialog>;
}

/** The document's number: the invoice's, or the PFI's for the PFI and its packing lists. */
export const documentCode = (detail: TransactionDetail | null, kind: CommercialDocument) => kind === "invoice" ? detail?.invoiceCode ?? null : detail?.pfiCode ?? null;

/** "PFI-ENT/NT/2351126" is written on paper as the client writes it: "PFI No. ENT/NT/2351126". */
const printedNumber = (code: string | null) => code?.replace(/^(PFI|INV)-/, "$1 No. ") ?? null;

/** The number the PFI and its invoice share, for a place that already says which of the two it is. */
export const sharedNumber = (code: string | null) => code?.replace(/^(PFI|INV)-/, "") ?? "";

/** The customer with their address underneath. */
function Addressee({ detail }: { detail: TransactionDetail }) {
  return <>{detail.customerName}{detail.customerAddress?.split("\n").map((line, index) => <span key={index} style={{ display: "block", fontWeight: 400 }}>{line}</span>)}</>;
}

/** The document itself, as printed and as shown on the customer order page. */
export function CommercialDocumentBody({ detail, kind }: { detail: TransactionDetail; kind: CommercialDocument }) {
  if (kind === "packing") return <PackingLists detail={detail} />;
  const title = documentTitles[kind];
  const code = documentCode(detail, kind);
  const columns = documentColumns[kind];
  const contact = [detail.customerPhone, detail.customerEmail].filter((line) => line !== null && line !== "");
  return <>
    <PrintHeader title={title} reference={printedNumber(code)} />
    <PrintFacts facts={[{ label: "To", value: <Addressee detail={detail} /> },
      ...(contact.length > 0 ? [{ label: "Contact", value: contact.map((line) => <span key={line} style={{ display: "block" }}>{line}</span>) }] : []),
      { label: "Date", value: formatDate(kind === "pfi" ? detail.pfiGeneratedAt : detail.invoiceGeneratedAt) },
      { label: "Commercial transaction", value: detail.code }]} />
    <PrintTable columns={columns} rows={detail.lines} rowKey={(row) => row.lineId ?? `${row.packingListId}|${row.productPackingId}`} empty="No products."
      footer={<tr><td colSpan={columns.length - 1} style={{ textAlign: "right" }}>Total FOB</td><td style={{ textAlign: "right" }}><CurrencyTotals totals={detail.totals} /></td></tr>} />
    {detail.paymentTerms ? <p className="print-note"><strong>Terms of payment:</strong> {detail.paymentTerms}</p> : null}
    <PrintSignatures signers={signerLines(commercialLines, kind === "pfi" ? detail.pfiSigners : detail.invoiceSigners)} />
  </>;
}

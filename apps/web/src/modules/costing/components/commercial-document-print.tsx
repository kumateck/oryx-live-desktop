import { useMemo } from "react";
import { formatDate, formatMonthYear } from "@/shared/format/dates";
import { PrintPreviewDialog } from "@/shared/print/print-preview-dialog";
import { PrintFacts, PrintHeader, PrintSignatures, PrintTable, type PrintColumn } from "@/shared/print/print-sheet";
import { formatQuantityNumber } from "@/shared/units/quantity";
import { useCommercialTransactionQuery } from "../api/commercial-transaction-api";
import { commercialAudit, detailSchema, type CommercialLine, type TransactionDetail } from "../lib/commercial-transactions";
import { CurrencyTotals, linePrice } from "./commercial-cells";

/** The packing list here is the customer's copy: batches and packs, never prices. */
export type CommercialDocument = "pfi" | "invoice" | "packing";
export const documentTitles: Record<CommercialDocument, string> = { pfi: "Proforma Invoice", invoice: "Invoice", packing: "Packing List" };

const columns: readonly PrintColumn<CommercialLine>[] = [
  { id: "no", header: "#", cell: (_row, index) => index + 1, width: "4%" },
  { id: "pl", header: "PL Ref", cell: (row) => row.packingListReference, width: "13%" },
  { id: "product", header: "Product", cell: (row) => <>{row.productName}<br /><small>{row.productCode}</small></>, width: "22%" },
  { id: "packing", header: "Packing style", cell: (row) => row.packingStyle, width: "14%" },
  { id: "batches", header: "Batches", cell: (row) => row.batches.map((batch) => `${batch.batchNumber ?? ""} (exp. ${formatMonthYear(batch.expiryDate) ?? "–"})`).join(", "), width: "17%" },
  { id: "packs", header: "Packs", cell: (row) => formatQuantityNumber(row.packs, "entered"), align: "right", width: "7%" },
  { id: "price", header: "Price per pack", cell: (row) => `${linePrice(row)}${row.discountPercent > 0 ? ` less ${row.discountPercent}%` : ""}`, align: "right", width: "11%" },
  { id: "amount", header: "Amount", cell: (row) => row.amount === null ? "–" : linePrice({ ...row, unitPrice: row.amount }), align: "right", width: "12%" },
];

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
      <PrintFacts facts={[{ label: "Customer", value: detail.customerName }, { label: "Address", value: detail.customerAddress ?? "–" }, { label: "PFI", value: detail.pfiCode ?? "–" },
        { label: "Date", value: formatDate(detail.pfiGeneratedAt) }, { label: "Total packs", value: formatQuantityNumber(list.totalPacks, "entered") }]} />
      <PrintTable columns={batchColumns} rows={rows} rowKey={(row) => row.key} empty="No lines." />
      <PrintSignatures signers={[{ role: "Prepared by" }, { role: "Checked by" }]} />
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

/** The document itself, as printed and as shown on the customer order page. */
export function CommercialDocumentBody({ detail, kind }: { detail: TransactionDetail; kind: CommercialDocument }) {
  if (kind === "packing") return <PackingLists detail={detail} />;
  const title = documentTitles[kind];
  const code = documentCode(detail, kind);
  return <>
    <PrintHeader title={title} reference={code} />
    <PrintFacts facts={[{ label: "Customer", value: detail.customerName }, { label: "Address", value: detail.customerAddress ?? "–" },
      { label: "Contact", value: [detail.customerPhone, detail.customerEmail].filter(Boolean).join(" · ") || "–" },
      { label: "Date", value: formatDate(kind === "pfi" ? detail.pfiGeneratedAt : detail.invoiceGeneratedAt) },
      { label: "Commercial transaction", value: detail.code }, { label: "Priced on", value: formatDate(detail.pricedAt) },
      ...(kind === "invoice" && detail.pfiCode ? [{ label: "PFI", value: detail.pfiCode }] : []),
      ...(detail.customerPoNumber ? [{ label: "Customer PO", value: `${detail.customerPoNumber} (${formatDate(detail.customerPoDate) ?? ""})` }] : [])]} />
    <PrintTable columns={columns} rows={detail.lines} rowKey={(row) => row.lineId ?? `${row.packingListId}|${row.productPackingId}`} empty="No lines."
      footer={<tr><td colSpan={7} style={{ textAlign: "right" }}>Total</td><td style={{ textAlign: "right" }}><CurrencyTotals totals={detail.totals} /></td></tr>} />
    <PrintSignatures signers={[{ role: "Prepared by", name: kind === "pfi" ? detail.pfiGeneratedBy : detail.invoiceGeneratedBy }, { role: "Authorised by" }]} />
  </>;
}

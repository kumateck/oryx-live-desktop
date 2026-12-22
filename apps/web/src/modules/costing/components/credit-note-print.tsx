import { formatDate } from "@/shared/format/dates";
import { PrintPreviewDialog } from "@/shared/print/print-preview-dialog";
import { PrintFacts, PrintHeader, PrintSignatures, PrintTable, type PrintColumn } from "@/shared/print/print-sheet";
import { formatMoney } from "@/shared/procurement/price";
import { signerLines, signerRole } from "@/shared/reviews/document-signers";
import { formatQuantityNumber } from "@/shared/units/quantity";
import { creditNoteStatus, priceText, printedLines, typeLabel, unitLabel, type CreditNoteDetail, type PrintedLine } from "../lib/credit-notes";

/** The columns of the client's own credit note. */
const columns = (currency: string): readonly PrintColumn<PrintedLine>[] => [
  { id: "no", header: "SR.N", cell: (_row, index) => index + 1, width: "6%" },
  { id: "invoiced", header: "Invoice date", cell: (row) => formatDate(row.invoicedAt) ?? "–", width: "10%" },
  { id: "batch", header: "Batch no.", cell: (row) => row.batches.join(", "), width: "15%" },
  { id: "product", header: "Description", cell: (row) => <>{row.productName}{row.packingStyle ? <><br /><small>{row.packingStyle}</small></> : null}</> },
  { id: "type", header: "Type of C/Note", cell: (row) => typeLabel(row.type), width: "11%" },
  { id: "quantity", header: "Qty", cell: (row) => formatQuantityNumber(row.quantity, "entered"), align: "right", width: "7%" },
  { id: "unit", header: "Unit", cell: (row) => unitLabel(row.unit), width: "8%" },
  { id: "price", header: `Unit price ${currency}`.trim(), cell: (row) => priceText(row.unitPrice), align: "right", width: "10%" },
  { id: "amount", header: `Amount ${currency}`.trim(), cell: (row) => formatMoney(row.amount, null), align: "right", width: "11%" },
];
/** The manager's signature is the approval. */
const signatureLines = [{ label: "Manager's signature", role: signerRole.approved }];

/** The credit note itself, as printed and as shown on its page. */
export function CreditNoteBody({ note }: { note: CreditNoteDetail }) {
  const shown = columns(note.currency ?? "");
  return <>
    <PrintHeader title="Credit Note" reference={`CREDIT NOTE NO.: ${note.number ?? "given on approval"}`} aside={note.approvedAt ? <p>DATE: {formatDate(note.approvedAt)}</p> : null} />
    <PrintFacts facts={[{ label: "To", value: <>{note.customerName}{note.customerAddress?.split("\n").map((line, index) =>
      <span key={index} style={{ display: "block", fontWeight: 400 }}>{line}</span>)}</> }]} />
    <PrintTable columns={shown} rows={printedLines(note.lines)} rowKey={(row) => row.id} empty="No goods."
      footer={<tr><td colSpan={shown.length - 1} style={{ textAlign: "right" }}>Total</td><td style={{ textAlign: "right" }}>{formatMoney(note.totalAmount, note.currency)}</td></tr>} />
    <p className="print-note"><strong>Description:</strong> Goods return as per waybill no: {note.waybillNumbers}</p>
    <PrintSignatures signers={signerLines(signatureLines, note.signers)} />
    <p className="print-note">PARTY COPY: ACCOUNTS, AUDIT, W/HSE, CONTROL</p>
  </>;
}

export function CreditNotePrint({ note, onClose }: { note: CreditNoteDetail; onClose: () => void }) {
  return <PrintPreviewDialog title={`Credit note · ${note.number ?? "not approved"}`} landscape ready onClose={onClose}
    note={note.status === creditNoteStatus.cancelled ? "This credit note was cancelled and is void." : note.status === creditNoteStatus.rejected ? "This credit note was rejected and is void."
      : note.status === creditNoteStatus.awaitingApproval ? "This credit note is not approved yet. Its number is given on approval." : null}>
    <CreditNoteBody note={note} />
  </PrintPreviewDialog>;
}

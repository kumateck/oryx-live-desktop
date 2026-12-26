import { KeyFact, KeyFacts } from "@/shared/detail/key-facts";
import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import { formatDate } from "@/shared/format/dates";
import { PageHeader } from "@/shared/navigation/page-header";
import { PrintButton } from "@/shared/print/print-button";
import { PrintPreviewDialog } from "@/shared/print/print-preview-dialog";
import { money } from "./money";
import type { Payslip } from "./payslip-contract";
import { PayslipDocument, daysPaid, payslipLineTypes, payslipTotals } from "./payslip-document";
const c = dataTableColumns<Payslip["lineItems"][number] & { id: string }>();
const columns = c.columns([
  c.accessor((row) => payslipLineTypes[row.type], { id: "type", header: "Type" }),
  c.accessor("description", { header: "Description" }),
  c.accessor("amount", { header: "Amount (GHS)" }),
]);
/** One payslip on screen, with its printout. `list` is the page it was opened from. */
export function PayslipView({ row, title, list }: { row: Payslip; title: string; list: { label: string; to: string } }) {
  return (
    <article className="space-y-4">
      <PageHeader
        title={title}
        crumbs={[list, { label: "Payslip" }]}
        actions={
          <PrintButton
            preview={(close) => (
              <PrintPreviewDialog title="Payslip" onClose={close}>
                <PayslipDocument row={row} />
              </PrintPreviewDialog>
            )}
          />
        }
      />
      <KeyFacts>
        <KeyFact label="Staff ID" value={row.staffNumber} />
        <KeyFact label="Department" value={row.department} />
        <KeyFact label="Designation" value={row.designation} />
        <KeyFact label="Period starts" value={formatDate(row.periodStart)} />
        <KeyFact label="Period ends" value={formatDate(row.periodEnd)} />
        <KeyFact label="Days paid" value={daysPaid(row)} />
        {row.leftOn ? <KeyFact label="Left on" value={formatDate(row.leftOn)} /> : null}
      </KeyFacts>
      <dl className="grid gap-4 rounded-md border p-4 sm:grid-cols-2 lg:grid-cols-3">
        {payslipTotals.map(([key, label]) => (
          <div key={key}>
            <dt className="text-sm text-muted-foreground">{label} (GHS)</dt>
            <dd className="font-medium">{money(row[key])}</dd>
          </div>
        ))}
      </dl>
      <ClientDataTable
        label="Payslip line items"
        columns={columns}
        rows={row.lineItems.map((item, index) => ({ ...item, id: String(index) }))}
        getRowId={(item) => item.id}
        initialPageSize={30}
        emptyTitle="No payslip line items"
        emptyDescription="This payslip has no line-item breakdown."
      />
    </article>
  );
}

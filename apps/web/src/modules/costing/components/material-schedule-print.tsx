import { PrintPreviewDialog } from "@/shared/print/print-preview-dialog";
import { PrintFacts, PrintHeader, PrintSignatures, PrintTable, type PrintColumn } from "@/shared/print/print-sheet";
import { formatQuantityNumber } from "@/shared/units/quantity";
import { dollars } from "../lib/landed-costs";
import { noBatch, scheduleGroups, unitUsd, usd, type MaterialSchedule, type ScheduleLine, type ScheduleTopUp } from "../lib/material-schedule";

const columns: readonly PrintColumn<ScheduleLine>[] = [
  { id: "material", header: "Material", cell: (row) => <>{row.materialName}{row.materialCode ? <><br /><small>{row.materialCode}</small></> : null}</> },
  { id: "batch", header: "Batch no.", cell: (row) => row.batchNumber ?? noBatch, width: "11%" },
  { id: "invoice", header: "Supplier invoice", cell: (row) => <>{row.invoiceCode}<br /><small>{row.supplierName}</small></>, width: "14%" },
  { id: "quantity", header: "Quantity", cell: (row) => `${formatQuantityNumber(row.quantity, "calculated")} ${row.unit ?? ""}`, align: "right", width: "9%" },
  { id: "rate", header: "Rate ($)", cell: (row) => unitUsd(row.rateUsd), align: "right", width: "8%" },
  { id: "amount", header: "Amount ($)", cell: (row) => usd(row.amountUsd), align: "right", width: "10%" },
  { id: "allocation", header: "Cost allocation ($)", cell: (row) => usd(row.allocationUsd), align: "right", width: "9%" },
  { id: "perUnit", header: "Allocation per unit ($)", cell: (row) => unitUsd(row.allocationPerUnitUsd), align: "right", width: "8%" },
  { id: "cost", header: "New unit price ($)", cell: (row) => unitUsd(row.unitCostUsd), align: "right", width: "8%" },
  { id: "total", header: "Total cost ($)", cell: (row) => usd(row.totalUsd), align: "right", width: "10%" },
];
const topUpColumns: readonly PrintColumn<ScheduleTopUp>[] = [
  { id: "material", header: "Material", cell: (row) => row.materialName },
  { id: "batch", header: "Batch no.", cell: (row) => row.batchNumber ?? noBatch, width: "14%" },
  { id: "invoice", header: "Supplier invoice", cell: (row) => row.invoiceCode, width: "14%" },
  { id: "onHand", header: "On hand cost ($)", cell: (row) => usd(row.onHandUsd), align: "right", width: "13%" },
  { id: "used", header: "Used cost ($)", cell: (row) => usd(row.usedUsd), align: "right", width: "13%" },
  { id: "total", header: "Total ($)", cell: (row) => usd(row.totalUsd), align: "right", width: "13%" },
];
const right = { textAlign: "right" } as const;
const waitingNote = (count: number) => `${count} supplier invoice${count === 1 ? " is" : "s are"} still to be costed, so this schedule is not complete.`;

export function MaterialSchedulePrint({ schedule, month, onClose }: { schedule: MaterialSchedule; month: string; onClose: () => void }) {
  return <PrintPreviewDialog title={`Material Cost Schedule · ${month}`} landscape ready onClose={onClose}>
    <PrintHeader title="Material Cost Schedule" reference={month} />
    <PrintFacts facts={[{ label: "Materials costed", value: dollars(schedule.totalUsd) }, { label: "Top-ups", value: schedule.topUps.length ? dollars(schedule.topUpUsd) : null }, { label: "Currency", value: "US dollars" }]} />
    {schedule.invoicesToCost ? <p className="print-note">{waitingNote(schedule.invoicesToCost)}</p> : null}
    {scheduleGroups(schedule.lines).map((group) => <PrintTable key={group.label} caption={group.label} columns={columns} rows={group.lines} rowKey={(_row, index) => String(index)} empty="None."
      footer={<tr><td colSpan={5}>Total</td><td style={right}>{usd(group.amountUsd)}</td><td style={right}>{usd(group.allocationUsd)}</td><td colSpan={2} /><td style={right}>{usd(group.totalUsd)}</td></tr>} />)}
    {schedule.topUps.length ? <PrintTable caption="Top-ups posted this month" columns={topUpColumns} rows={schedule.topUps} rowKey={(_row, index) => String(index)} empty="None."
      footer={<tr><td colSpan={topUpColumns.length - 1}>Total</td><td style={right}>{usd(schedule.topUpUsd)}</td></tr>} /> : null}
    <PrintSignatures roles={["Prepared by", "Checked by"]} />
  </PrintPreviewDialog>;
}

import type { ReportBook } from "@/shared/reports/report-data";
import { plannedState, type PlannedOutputData, type PlannedProduct, type PlannedRow } from "../schemas/planned-output";
import { amountCell, batchCount, batchFigures, commonFilters, counted, dayText, figureSheet, formulaSheet, has, is, missing, percentCell, percentText, remarks, styleFigures, summarySheet, type Figure, type Formula, type SummaryFact } from "./production-report";

const stateNames = ["Packed on time", "Packed late", "Overdue", "Not due yet", "Cancelled"] as const;
const formulas: readonly Formula[] = [
  { name: "Batches", text: "Batches whose schedule was planned to end on these days (UTC). A plan that was changed counts with its latest dates, because the earlier ones are not kept. Stock brought in from the old system is left out." },
  { name: "Planned", text: "The expected yield of the packing style, half of it for a half batch. For a packed batch the style as it was then, for others as it is now." },
  { name: "Made", text: "Everything counted at final packing, samples included. A batch that is made but not packed yet counts as not packed." },
  { name: "On time", text: "Final packing recorded on or before the last planned day of the schedule." },
  { name: "Packed on time %", text: "Batches packed on time ÷ batches packed or overdue × 100. Cancelled batches and batches not due yet are left out." },
  { name: "Days late", text: "From the planned end to packing, or to the day of the report when the batch is not packed. Below zero is early." },
  { name: "Where the plan went", text: "Planned = made + overdue + not due yet + cancelled + below plan. Below plan is planned − made of the packed batches; below zero they gave more than planned." },
  { name: "Output %", text: "Made ÷ planned × 100, without the batches that are not due yet." },
];

const rowRemarks = (row: PlannedRow) => remarks([
  row.state === plannedState.overdue && (row.startedAt ? "Started, not packed" : "Not started"), row.planned === null && "No packing style with an expected yield", row.packedAt !== null && row.made === null && "No packed count recorded",
  row.state === plannedState.cancelled && `Cancelled: ${row.cancelReason ?? "no reason given"}`, row.state !== plannedState.cancelled && row.cancelReason !== null && `Cancelled after packing: ${row.cancelReason}`,
]);
const lateness = (row: PlannedRow) => row.daysLate === null ? row.state === plannedState.notDue ? "Not due" : "Cancelled" : row.daysLate;

const rowFigures: readonly Figure<PlannedRow>[] = [
  ...batchFigures<PlannedRow>(),
  { label: "Schedule", under: "Plan", read: (row) => row.scheduleCode }, { label: "Planned start", under: "Plan", named: "From", read: (row) => dayText(row.plannedStart) }, { label: "Planned end", under: "Plan", named: "To", read: (row) => dayText(row.plannedEnd) },
  { label: "Started on", under: "Done", named: "Started", read: (row) => dayText(row.startedAt) ?? "No" }, { label: "Packed on", under: "Done", named: "Packed", read: (row) => dayText(row.packedAt) ?? "No" },
  { label: "State", read: (row) => stateNames[row.state] ?? "Unknown" }, { label: "Days late", read: lateness },
  { label: "Packing style", sheetOnly: true, read: (row) => row.packingStyle }, { label: "Planned", read: (row) => amountCell(row.planned, row.unit) },
  { label: "Made", read: (row) => row.packedAt === null ? "Not packed" : amountCell(row.made, row.unit) }, { label: "Remarks", read: rowRemarks },
];
const quantity = (label: string, read: (row: PlannedProduct) => number | null): Figure<PlannedProduct> => ({ label, read: (row) => amountCell(read(row), row.unit) });
const productFigures: readonly Figure<PlannedProduct>[] = [
  ...styleFigures<PlannedProduct>(),
  { label: "Batches", read: (row) => row.batches }, { label: "Packed batches", under: "Batches", named: "Packed", read: (row) => row.packed }, { label: "Overdue batches", under: "Batches", named: "Overdue", read: (row) => row.overdue },
  { label: "Batches not due", sheetOnly: true, read: (row) => row.notDue }, { label: "Cancelled batches", sheetOnly: true, read: (row) => row.cancelled }, { label: "Batches in no quantity", sheetOnly: true, read: (row) => row.notCounted },
  quantity("Planned", (row) => row.planned), quantity("Made", (row) => row.made), quantity("Overdue", (row) => row.missingOverdue), quantity("Not due yet", (row) => row.stillToCome), quantity("Cancelled", (row) => row.missingCancelled), quantity("Below plan", (row) => row.belowPlan),
  { label: "Output %", read: (row) => percentCell(row.outputPercent) },
];

export function plannedSummary({ totals }: PlannedOutputData): SummaryFact[] {
  const due = totals.packedOnTime + totals.packedLate + totals.overdue;
  return [
    { label: "Packed on time", value: percentText(totals.onTimePercent), note: due ? `${totals.packedOnTime} of ${batchCount(due)} that were due` : "No batch was due in these days" },
    { label: "Packed late", value: batchCount(totals.packedLate), note: "Packed after the last planned day" },
    { label: "Overdue", value: batchCount(totals.overdue), note: `Not packed; ${totals.overdueNotStarted} not started` },
    { label: "Median delay", value: totals.medianDaysLate === null ? missing : counted(totals.medianDaysLate, "day"), note: totals.medianDaysLate === null ? "No batch is late" : "The middle of the late and overdue batches" },
    { label: "Not due yet", value: batchCount(totals.notDue), note: "The planned end has not passed" },
    { label: "Cancelled", value: batchCount(totals.cancelled), note: "Cancelled and never packed" },
  ];
}

/** The snapshot for the screen, paper and the spreadsheet. */
export function plannedBook(report: PlannedOutputData): ReportBook {
  const unplanned = report.totals.noPlannedQuantity;
  return {
    title: "Planned and actual output", generatedAt: report.generatedAt, filters: [...commonFilters(report), { label: "Late counted to", value: dayText(report.asOf) ?? report.asOf }],
    warnings: unplanned ? [`${batchCount(unplanned)} ${has(unplanned)} no packing style with an expected yield. ${unplanned === 1 ? "It" : "They"} ${is(unplanned)} counted, but in no quantity.`] : [],
    sheets: [summarySheet(plannedSummary(report)), figureSheet("Products", productFigures, report.byProduct), figureSheet("Batches", rowFigures, report.rows), formulaSheet(formulas)],
  };
}

import { formatDateTime } from "@/shared/format/dates";
import type { ReportBook } from "@/shared/reports/report-data";
import { timeRecord, type BatchTimeData, type TimeOpen, type TimeOperation, type TimeRow, type TimeStep } from "../schemas/batch-time";
import { batchCount, batchFigures, commonFilters, figureSheet, formulaSheet, has, hoursCell, hoursText, percentCell, percentText, summarySheet, type Figure, type Formula, type SummaryFact } from "./production-report";

const formulas: readonly Formula[] = [
  { name: "Time", text: "Clock time, with nights and weekends, from the start of the batch to the end of its last step. ORYX sets these times when a step is started and completed." },
  { name: "Waiting", text: "From the end of what came before to the start of a step." },
  { name: "In progress", text: "From the start of a step to its end. It does not mean that people worked all that time: the stock requisition step is in progress while the store issues, for example. Time that an earlier step already covers is not counted again." },
  { name: "Cannot be split", text: "Time before the end of a step whose start was not recorded, or after a step whose end was not recorded. It may be waiting or progress." },
  { name: "Total", text: "Waiting + in progress + cannot be split." },
  { name: "Median", text: "The middle batch or step when they are put in order, so one very long one does not move it." },
  { name: "Batches", text: "Finished batches are those whose last step ended on these days (UTC). Batches in production are shown as they are now, whatever the days. Cancelled batches and stock brought in from the old system are left out." },
  { name: "Reopened steps", text: "A step that was started again keeps only its latest start, so its earlier time shows as waiting." },
];

const rowFigures: readonly Figure<TimeRow>[] = [
  ...batchFigures<TimeRow>(), { label: "Started", under: "From and to", read: (row) => formatDateTime(row.startedAt) }, { label: "Finished", under: "From and to", read: (row) => formatDateTime(row.completedAt) },
  { label: "Total", read: (row) => hoursCell(row.hours) }, { label: "Waiting", read: (row) => hoursCell(row.waitingHours) }, { label: "In progress", read: (row) => hoursCell(row.runningHours) }, { label: "Cannot be split", read: (row) => hoursCell(row.notSplitHours) },
  { label: "Longest wait before", under: "Longest wait", read: (row) => row.longestWaitBefore ? `Before ${row.longestWaitBefore}` : "No wait recorded" }, { label: "Longest wait", read: (row) => row.longestWaitHours === null ? null : hoursCell(row.longestWaitHours) },
];
const openFigures: readonly Figure<TimeOpen>[] = [
  ...batchFigures<TimeOpen>(), { label: "Step", read: (row) => row.operation }, { label: "Step number", under: "Step", read: (row) => `Step ${row.step} of ${row.steps}` }, { label: "State", read: (row) => row.running ? "In progress" : "Waiting to start" },
  { label: "Since", read: (row) => formatDateTime(row.since) }, { label: "Time in this state", read: (row) => hoursCell(row.hoursInStep) }, { label: "Time in production", read: (row) => hoursCell(row.hoursInProduction) },
];
const operationFigures: readonly Figure<TimeOperation>[] = [
  { label: "Operation", read: (row) => row.operation }, { label: "Steps", read: (row) => row.steps }, { label: "Steps with both times", under: "Steps", named: "With both times", read: (row) => row.split },
  { label: "Median wait before it", read: (row) => hoursCell(row.medianWaitingHours) }, { label: "Longest wait before it", read: (row) => hoursCell(row.longestWaitingHours) }, { label: "Share of all waiting %", read: (row) => percentCell(row.shareOfWaitingPercent) },
  { label: "Median in progress", read: (row) => hoursCell(row.medianRunningHours) }, { label: "Cannot be split", read: (row) => hoursCell(row.notSplitHours) },
];
type StepRow = TimeStep & { batchNumber: string | null; productName: string | null };
const recordNames: Record<number, string> = { [timeRecord.complete]: "Complete", [timeRecord.noStart]: "Start not recorded", [timeRecord.noEnd]: "End not recorded" };
const stepFigures: readonly Figure<StepRow>[] = [
  { label: "Batch", read: (row) => row.batchNumber ?? "No number" }, { label: "Product", under: "Batch", read: (row) => row.productName }, { label: "Step", read: (row) => row.order }, { label: "Operation", read: (row) => row.operation },
  { label: "Started", under: "From and to", read: (row) => formatDateTime(row.startedAt) ?? "Start not recorded" }, { label: "Finished", under: "From and to", read: (row) => formatDateTime(row.completedAt) ?? "End not recorded" },
  { label: "Waiting", read: (row) => hoursCell(row.waitingHours) }, { label: "In progress", read: (row) => hoursCell(row.runningHours) }, { label: "Cannot be split", read: (row) => row.notSplitHours === null ? null : hoursCell(row.notSplitHours) },
  { label: "Record", read: (row) => recordNames[row.record] ?? "Unknown" },
];

export function timeSummary({ totals }: BatchTimeData): SummaryFact[] {
  const none = totals.batches === 0 ? "No batch finished in these days" : null;
  return [
    { label: "Median time", value: hoursText(totals.medianHours), note: none ?? `The middle of ${batchCount(totals.batches)}, start to last step` },
    { label: "Waiting", value: percentText(totals.waitingPercent), note: none ?? "Of all time of the finished batches" },
    { label: "In progress", value: percentText(totals.runningPercent), note: none ?? "Of all time of the finished batches" },
    { label: "Cannot be split", value: percentText(totals.notSplitPercent), note: none ?? "Time around steps without a start or an end" },
    { label: "In production now", value: batchCount(totals.open), note: "Whatever the days chosen" },
  ];
}

/** The snapshot for the screen, paper and the spreadsheet. */
export function timeBook(report: BatchTimeData): ReportBook {
  const { incomplete } = report.totals;
  return {
    title: "Batch time and waiting", generatedAt: report.generatedAt, filters: commonFilters(report),
    warnings: incomplete ? [`${batchCount(incomplete)} ${has(incomplete)} at least one step without a recorded start or end. That time is shown apart, because it cannot be split.`] : [],
    sheets: [
      summarySheet(timeSummary(report)), figureSheet("In production now", openFigures, report.open), figureSheet("Operations", operationFigures, report.byOperation), figureSheet("Finished batches", rowFigures, report.rows),
      figureSheet("Steps", stepFigures, report.rows.flatMap((row) => row.steps.map((step) => ({ ...step, batchNumber: row.batchNumber, productName: row.productName })))), formulaSheet(formulas),
    ],
  };
}

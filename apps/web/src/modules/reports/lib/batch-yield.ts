import { formatMonthYear } from "@/shared/format/dates";
import type { ReportBook } from "@/shared/reports/report-data";
import { yieldBulk, yieldReviewNames, type BatchYieldData, type YieldProduct, type YieldRow } from "../schemas/batch-yield";
import { amountCell, batchCount, batchFigures, commonFilters, dayText, figureSheet, formulaSheet, has, is, percentCell, percentText, remarks, styleFigures, summarySheet, type Figure, type Formula, type SummaryFact } from "./production-report";

const formulas: readonly Formula[] = [
  { name: "Expected", text: "The expected yield of the packing style as it was on the day of packing. Half of it for a half batch." },
  { name: "Bulk is enough for", text: "The bulk weight received for packing ÷ the average fill, as worked out by final packing. Syrup is not weighed there, and older records did not keep this count." },
  { name: "Packed", text: "Everything counted at final packing, with quality, retained and stability samples." },
  { name: "Before packing", text: "What the bulk is enough for − expected. Below zero, units were lost before packing." },
  { name: "In packing", text: "Packed − what the bulk is enough for. Below zero, units were lost while packing." },
  { name: "Difference", text: "Packed − expected. It is before packing + in packing." },
  { name: "Yield", text: "Packed ÷ expected × 100. For a product, all packed units ÷ all expected units of its compared batches." },
  { name: "Median", text: "The middle batch when they are put in order, so one bad batch does not move it. Units of different products are never added up." },
  { name: "Days", text: "A batch belongs to the day (UTC) its final packing was recorded. Batches made but not packed yet are not in this report." },
];

/** Why a figure is missing or needs a second look, and what people wrote about it. */
const rowRemarks = (row: YieldRow, limit: number) => remarks([
  row.rejected && "Rejected by quality control", row.outsideLimit && `More than ${limit}% from expected`,
  row.expected === null && "The packing style has no expected yield", row.packed === null && "No packed count recorded",
  row.expected !== null && row.packed !== null && row.bulk === yieldBulk.notWeighed && "Bulk not weighed, so the loss cannot be split", row.expected !== null && row.packed !== null && row.bulk === yieldBulk.notRecorded && "Bulk count not recorded, so the loss cannot be split",
  row.countsDisagree && "The packed count and the whole packs do not agree", row.reason && `Reason: ${row.reason}`, row.review > 0 && [yieldReviewNames[row.review], row.reviewComment].filter(Boolean).join(": "),
]);

const rowFigures = (limit: number): Figure<YieldRow>[] => [
  ...batchFigures<YieldRow>(),
  { label: "Packed on", under: "Batch", read: (row) => dayText(row.packedAt) }, { label: "Packing style", sheetOnly: true, read: (row) => row.packingStyle },
  { label: "Expected", read: (row) => amountCell(row.expected, row.unit) }, { label: "Bulk is enough for", read: (row) => amountCell(row.bulkUnits, row.unit) },
  { label: "Packed", read: (row) => amountCell(row.packed, row.unit) },
  { label: "Quality samples", sheetOnly: true, read: (row) => amountCell(row.qualitySamples, row.unit) }, { label: "Retained samples", sheetOnly: true, read: (row) => amountCell(row.retainedSamples, row.unit) },
  { label: "Stability samples", sheetOnly: true, read: (row) => amountCell(row.stabilitySamples, row.unit) }, { label: "After samples", sheetOnly: true, read: (row) => amountCell(row.afterSamples, row.unit) }, { label: "Loose units", sheetOnly: true, read: (row) => amountCell(row.loose, row.unit) },
  { label: "Before packing", read: (row) => amountCell(row.beforePacking, row.unit) }, { label: "In packing", read: (row) => amountCell(row.inPacking, row.unit) }, { label: "Difference", read: (row) => amountCell(row.difference, row.unit) },
  { label: "Yield %", read: (row) => percentCell(row.yieldPercent) }, { label: "Packing yield %", sheetOnly: true, read: (row) => percentCell(row.packingPercent) },
  { label: "Remarks", read: (row) => rowRemarks(row, limit) },
];
const productFigures: readonly Figure<YieldProduct>[] = [
  ...styleFigures<YieldProduct>(),
  { label: "Batches", read: (row) => row.batches }, { label: "Compared", under: "Batches", named: "Compared", read: (row) => row.compared },
  { label: "Expected", read: (row) => amountCell(row.expected, row.unit) }, { label: "Packed", read: (row) => amountCell(row.packed, row.unit) }, { label: "Difference", read: (row) => amountCell(row.difference, row.unit) },
  { label: "Before packing", read: (row) => amountCell(row.beforePacking, row.unit) }, { label: "In packing", read: (row) => amountCell(row.inPacking, row.unit) }, { label: "Batches that could be split", sheetOnly: true, read: (row) => row.split },
  { label: "Yield %", read: (row) => percentCell(row.yieldPercent) }, { label: "Lowest yield %", under: "Yield %", named: "Lowest", read: (row) => percentCell(row.lowestPercent) }, { label: "Highest yield %", under: "Yield %", named: "Highest", read: (row) => percentCell(row.highestPercent) },
  { label: "Outside the limit", read: (row) => row.outsideLimit }, { label: "Rejected", read: (row) => row.rejected }, { label: "Packed but rejected", sheetOnly: true, read: (row) => amountCell(row.rejectedPacked, row.unit) },
];

export function yieldSummary({ totals, limit }: BatchYieldData): SummaryFact[] {
  return [
    { label: "Median yield", value: percentText(totals.medianYieldPercent), note: totals.compared ? `The middle of ${batchCount(totals.compared)}: packed ÷ expected` : "No packed batch has both an expected and a packed count" },
    { label: "Median packing yield", value: percentText(totals.medianPackingPercent), note: totals.medianPackingPercent === null ? "No batch has a bulk count" : "Packed ÷ what the bulk was enough for" },
    { label: "Outside the limit", value: batchCount(totals.outsideLimit), note: `More than ${limit}% above or below expected` },
    { label: "Rejected", value: batchCount(totals.rejected), note: "Packed, then rejected by quality control" },
  ];
}

function warnings({ totals }: BatchYieldData): string[] {
  const alone = totals.batches - totals.compared, found: string[] = [];
  if (alone) found.push(`${batchCount(alone)} ${has(alone)} no expected or no packed count and ${is(alone)} in no yield.`);
  if (totals.notSplit) found.push(`The loss of ${batchCount(totals.notSplit)} cannot be split into before and in packing, because the bulk was not weighed or its count was not kept.`);
  if (totals.countsDisagree) found.push(`${batchCount(totals.countsDisagree)} ${has(totals.countsDisagree)} a packed count that does not agree with the whole packs. Check the final packing record.`);
  return found;
}

/** The snapshot for the screen, paper and the spreadsheet. */
export function yieldBook(report: BatchYieldData): ReportBook {
  return {
    title: "Batch yield and losses", generatedAt: report.generatedAt, filters: [...commonFilters(report), { label: "Limit", value: `${report.limit}%` }], warnings: warnings(report),
    sheets: [
      summarySheet(yieldSummary(report)),
      figureSheet("Products", productFigures, report.byProduct),
      figureSheet<BatchYieldData["months"][number]>("Months", [{ label: "Month", read: (row) => formatMonthYear(row.month) }, { label: "Batches", read: (row) => row.batches }, { label: "Compared", read: (row) => row.compared }, { label: "Median yield %", read: (row) => percentCell(row.medianYieldPercent) }, { label: "Outside the limit", read: (row) => row.outsideLimit }], report.months),
      figureSheet("Batches", rowFigures(report.limit), report.rows),
      formulaSheet(formulas),
    ],
  };
}

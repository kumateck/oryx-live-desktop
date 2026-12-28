import type { ReportBook } from "@/shared/reports/report-data";
import type { PackagingMaterialUse, PackagingUseData, PackagingUseRow } from "../schemas/packaging-use";
import { amountCell, batchCount, commonFilters, counted, dayText, figureSheet, formulaSheet, has, percentCell, remarks, summarySheet, type Figure, type Formula, type SummaryFact } from "./production-report";

const formulas: readonly Formula[] = [
  { name: "Received", text: "What final packing recorded as issued to the batch, plus extra deliveries." },
  { name: "Used, rejected, sampled", text: "What production entered at final packing." },
  { name: "Returned", text: "What was left over, as final packing worked it out: received − used − rejected − sampled." },
  { name: "Not accounted for", text: "Received − used − rejected − sampled − returned. It should be zero. Below zero, more was reported than received." },
  { name: "Used % and rejected %", text: "Used or rejected ÷ received × 100. A line is marked when more than the limit was rejected." },
  { name: "Store issued", text: "What the bin cards say the store issued on the batch's stock requisition. The difference is received without extra deliveries − store issued." },
  { name: "On return notes", text: "What stands on the batch's material return notes. What is returned by packing but on no note is marked." },
  { name: "Days", text: "A batch belongs to the day (UTC) its final packing was recorded." },
];

type Figures = Pick<PackagingUseRow, "materialName" | "materialCode" | "unit" | "received" | "extra" | "total" | "used" | "rejected" | "sampled" | "returned" | "notAccounted" | "usedPercent" | "rejectedPercent">;
const material = <T extends Figures>(under?: string): Figure<T>[] => [
  { label: "Material", ...(under ? { under } : {}), read: (row) => row.materialName }, { label: "Material code", sheetOnly: true, read: (row) => row.materialCode },
];
const quantities = <T extends Figures>(): Figure<T>[] => [
  { label: "Received", read: (row) => amountCell(row.total, row.unit) }, { label: "Issued at first", sheetOnly: true, read: (row) => amountCell(row.received, row.unit) }, { label: "Extra deliveries", sheetOnly: true, read: (row) => amountCell(row.extra, row.unit) },
  { label: "Used", read: (row) => amountCell(row.used, row.unit) }, { label: "Used %", under: "Used", named: "%", read: (row) => percentCell(row.usedPercent) },
  { label: "Rejected", read: (row) => amountCell(row.rejected, row.unit) }, { label: "Rejected %", under: "Rejected", named: "%", read: (row) => percentCell(row.rejectedPercent) },
  { label: "Sampled", read: (row) => amountCell(row.sampled, row.unit) }, { label: "Returned", read: (row) => amountCell(row.returned, row.unit) }, { label: "Not accounted for", read: (row) => amountCell(row.notAccounted, row.unit) },
];

const rowRemarks = (row: PackagingUseRow, limit: number) => remarks([
  row.overLimit && `More than ${limit}% rejected`, row.notAccounted > 0 && "Part of it is not accounted for", row.notAccounted < 0 && "More was reported than received", row.unit === null && "No requisition line says the unit",
  row.unit !== null && row.storeIssued === null && "No bin card to compare with", row.storeDifference !== null && row.storeDifference !== 0 && "Differs from the store's bin cards", (row.notReturned ?? 0) > 0 && "Leftover not on a return note",
  row.reason && `Reason: ${row.reason}`, row.issueReason && `Store: ${row.issueReason}`,
]);
const rowFigures = (limit: number): Figure<PackagingUseRow>[] => [
  ...material<PackagingUseRow>(), { label: "Batch", under: "Material", named: "Batch", read: (row) => row.batchNumber ?? "No number" }, { label: "Product", under: "Material", read: (row) => row.productName }, { label: "Product code", sheetOnly: true, read: (row) => row.productCode },
  { label: "Department", sheetOnly: true, read: (row) => row.departmentName }, { label: "Packed on", under: "Material", read: (row) => dayText(row.packedAt) }, { label: "Required", sheetOnly: true, read: (row) => amountCell(row.required, row.unit) },
  ...quantities<PackagingUseRow>(),
  { label: "Store issued", under: "Store", named: "Issued", read: (row) => amountCell(row.storeIssued, row.unit) }, { label: "Difference with the store", sheetOnly: true, read: (row) => amountCell(row.storeDifference, row.unit) },
  { label: "On return notes", under: "Store", named: "Return notes", read: (row) => amountCell(row.returnNote, row.unit) }, { label: "Returned but on no note", sheetOnly: true, read: (row) => amountCell(row.notReturned, row.unit) },
  { label: "Remarks", read: (row) => rowRemarks(row, limit) },
];
const materialFigures: readonly Figure<PackagingMaterialUse>[] = [
  ...material<PackagingMaterialUse>(), { label: "Batches", read: (row) => row.batches }, ...quantities<PackagingMaterialUse>(), { label: "Over the limit", read: (row) => row.overLimit },
];

export function packagingSummary({ totals, limit }: PackagingUseData): SummaryFact[] {
  const lines = (count: number) => counted(count, "line"), all = `Of ${lines(totals.lines)} in ${batchCount(totals.batches)}`;
  return [
    { label: "Too much rejected", value: lines(totals.overLimit), note: `${all}: more than ${limit}% of what was received` },
    { label: "Not accounted for", value: lines(totals.notAccounted), note: "Received is not used + rejected + sampled + returned" },
    { label: "Differs from the store", value: lines(totals.differsFromStore), note: "Received is not what the bin cards say was issued" },
    { label: "Not on a return note", value: lines(totals.notReturned), note: "Left over according to packing" },
  ];
}

/** The snapshot for the screen, paper and the spreadsheet. */
export function packagingBook(report: PackagingUseData): ReportBook {
  const bare = report.totals.batchesWithoutMaterials;
  return {
    title: "Packaging used and issued", generatedAt: report.generatedAt, filters: [...commonFilters(report), { label: "Limit", value: `${report.limit}%` }],
    warnings: bare ? [`${batchCount(bare)} ${has(bare)} no packaging material on the final packing record and ${bare === 1 ? "is" : "are"} not in the tables.`] : [],
    sheets: [summarySheet(packagingSummary(report)), figureSheet("Materials", materialFigures, report.byMaterial), figureSheet("Batches", rowFigures(report.limit), report.rows), formulaSheet(formulas)],
  };
}

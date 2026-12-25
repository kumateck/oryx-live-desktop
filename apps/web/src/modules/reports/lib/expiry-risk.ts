import { formatDate, formatMonthYear } from "@/shared/format/dates";
import { reportQuantity, type ReportBook, type ReportCell, type ReportSheet } from "@/shared/reports/report-data";
import { convertUnit, toLargestUnit } from "@/shared/units/quantity";
import { riskBasis, riskGroup, type ExpiryRiskData, type RiskRow, type RiskStock, type RiskTotal, type UsePeriod } from "../schemas/expiry-risk";

export const expiryRiskTitle = "Expiry risk";
export const kindNames = ["Raw material", "Packaging material", "Finished goods"] as const;
export const groupNames = ["Already expired", "Within 3 months", "3 to 6 months", "6 to 12 months", "No expiry date"] as const;
export const groupName = (group: number) => groupNames[group] ?? "Unknown";
export const kindName = (kind: number) => kindNames[kind] ?? "Unknown";

export const money = (value: number) => value.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
/** A cost per kg or per piece can be far below one cent, so it keeps four figures. */
const price = (value: number) => Math.abs(value) >= 1 ? money(value) : value.toLocaleString("en-GB", { maximumSignificantDigits: 4 });
export const quantityText = (value: number | null, unit: string | null) => toLargestUnit(value, unit, "calculated")?.text ?? "–";
export const batches = (count: number) => `${count.toLocaleString("en-GB")} ${count === 1 ? "batch" : "batches"}`;

/** The unit cost per the unit the quantity is shown in: per kg beside "100 kg", though stock is kept in mg. */
export function shownCost(row: RiskStock): { cost: number; unit: string } | null {
  if (row.unitCost === null) return null;
  const unit = toLargestUnit(row.quantity, row.unit, "calculated")?.unit ?? row.unit ?? "";
  const size = convertUnit(1, unit, row.unit);
  return size === null ? { cost: row.unitCost, unit: row.unit ?? "" } : { cost: Number((row.unitCost * size).toPrecision(12)), unit };
}
export const costText = (row: RiskStock) => { const shown = shownCost(row); return shown ? `${price(shown.cost)}${shown.unit ? ` per ${shown.unit}` : ""}` : null; };

export const expiryText = (row: RiskStock) => formatMonthYear(row.expiryDate) ?? "No date";
export function daysText(days: number | null): string | null {
  if (days === null) return null;
  const count = `${Math.abs(days).toLocaleString("en-GB")} ${Math.abs(days) === 1 ? "day" : "days"}`;
  return days < 0 ? `${count} ago` : days === 0 ? "today" : `${count} left`;
}
export const placeText = (row: RiskStock) => [row.warehouseName ?? "No store", row.issuedToProduction ? "issued to production" : null].filter(Boolean).join(", ");

/** Why there is no estimate, or null when there is one. */
export function noEstimate(row: RiskRow): string | null {
  switch (row.basis) {
    case riskBasis.noUse: return "No use recorded in the period";
    case riskBasis.shortRecords: return "Too few days of records";
    case riskBasis.units: return "Stock and use are in units that cannot be compared";
    case riskBasis.noDate: return "No expiry date";
    default: return null;
  }
}

const sum = (values: readonly (number | null)[]) => values.some((value) => value !== null) ? Math.round(values.reduce<number>((all, value) => all + (value ?? 0), 0) * 100) / 100 : null;
/** All groups together. An amount nobody knows stays unknown. Groups without batches are left out, so their zero does not hide that. */
export function allGroups(groups: readonly RiskTotal[]): Omit<RiskTotal, "group"> {
  const filled = groups.filter((group) => group.batches > 0), count = (read: (group: RiskTotal) => number) => groups.reduce((all, group) => all + read(group), 0);
  return {
    batches: count((group) => group.batches), notCosted: count((group) => group.notCosted), leftNotCosted: count((group) => group.leftNotCosted), notEstimated: count((group) => group.notEstimated),
    value: filled.length ? sum(filled.map((group) => group.value)) : 0, leftValue: filled.length ? sum(filled.map((group) => group.leftValue)) : 0,
    notEstimatedValue: sum(filled.filter((group) => group.notEstimated > 0).map((group) => group.notEstimatedValue)),
  };
}
/** An amount, or that it is not known. It is never shown as zero. */
export const amountText = (value: number | null) => value === null ? "Not known" : money(value);

export const periodName = (period: UsePeriod) => `${period.departmentName ?? "No department"}, ${period.finishedGoods ? "finished goods" : "materials"}`;
export function periodText(period: UsePeriod): string {
  if (!period.from) return `${period.finishedGoods ? "No goods were ever dispatched" : "No use was ever recorded"}, so there is no estimate.`;
  const days = `${period.days} ${period.days === 1 ? "day" : "days"} from ${formatDate(period.from) ?? period.from}`;
  return period.tooShort ? `Only ${days}, too few for an estimate.` : period.shortened ? `${days}, when its records start.` : `${days}.`;
}

/** What the reader must know before trusting the totals. */
export function riskWarnings(report: ExpiryRiskData): string[] {
  const total = allGroups(report.groups), warnings: string[] = [];
  if (total.notCosted) warnings.push(`${batches(total.notCosted)} ${total.notCosted === 1 ? "has" : "have"} no recorded cost and ${total.notCosted === 1 ? "is" : "are"} in no amount. Finished goods never have one.`);
  if (total.notEstimated) warnings.push(`${batches(total.notEstimated)} ${total.notEstimated === 1 ? "has" : "have"} no estimate of what will be left${total.notEstimatedValue === null ? "" : `, with a cost of ${report.currency} ${money(total.notEstimatedValue)}`}. The value at risk leaves ${total.notEstimated === 1 ? "it" : "them"} out, so the real figure can be higher.`);
  const short = report.usePeriods.filter((period) => period.shortened || period.tooShort).length;
  if (short) warnings.push(`${short === 1 ? "One use period is" : `${short} use periods are`} shorter than ${report.useMonths} months. See the use periods below the batches.`);
  if (report.notReleased.length) warnings.push(`${report.notReleased.length === 1 ? "One line" : `${report.notReleased.length} lines`} of stock cannot be used now (waiting for release, on hold or rejected). ${report.notReleased.length === 1 ? "It is" : "They are"} listed apart and in no total.`);
  if (report.unlimitedMaterials) warnings.push(`${report.unlimitedMaterials === 1 ? "One material" : `${report.unlimitedMaterials} materials`} supplied without limit, such as water, ${report.unlimitedMaterials === 1 ? "is" : "are"} left out.`);
  return warnings;
}

/** How each figure is worked out, on the screen, on paper and in the spreadsheet. */
export const riskFormulas: readonly { name: string; text: string }[] = [
  { name: "Value", text: "Quantity × unit cost. The unit cost is the landed cost of that batch in US dollars: its supplier invoice plus freight, duty and other charges. A batch without one is counted as not costed, never as zero." },
  { name: "Use per 30 days", text: "What the department used of the item in its use period ÷ days in the period × 30. For materials that is production less returned leftovers, plus trials. For finished goods it is what was dispatched, by packing style; goods that came back are not taken off." },
  { name: "Left at expiry", text: "Quantity − what will be used before the batch expires, if use goes on at that rate. The batch that expires first is used first, across all released batches of the item in its department, also those in stores or months not shown. All of an expired batch is left." },
  { name: "Value at risk", text: "Quantity left at expiry × unit cost." },
  { name: "Groups", text: "Calendar months from the day of the report to the expiry date, or to the retest date where the material has only that." },
  { name: "Not counted", text: "Stock waiting for release is not in the estimate, so more can be left than shown. Use of an item in another department is not counted, and an item first used recently looks slower than it is." },
];

export function riskFilters(report: ExpiryRiskData): { label: string; value: string }[] {
  return [
    { label: "Department", value: report.departmentName ?? "All departments" }, { label: "Store", value: report.warehouseName ?? "All stores" }, { label: "Kind", value: report.kind === null ? "All kinds" : kindName(report.kind) },
    { label: "Expires within", value: `${report.months} months` }, { label: "Use taken from", value: `Last ${report.useMonths} months` }, { label: "Counted from", value: formatDate(report.asOf) ?? report.asOf }, { label: "Currency", value: report.currency },
  ];
}

const stockColumns = (currency: string) => ["Expires", "Kind", "Code", "Item", "Packing style", "Batch", "Department", "Store", "Issued to production", "Expiry or retest", "Date is", "Days left", "Quantity", `Unit cost (${currency})`, "Cost is per", `Value (${currency})`, "Why no cost"];
const stockCells = (row: RiskStock): ReportCell[] => {
  const cost = shownCost(row);
  return [groupName(row.group), kindName(row.kind), row.code, row.name, row.packingStyle, row.batchNumber, row.departmentName, row.warehouseName, row.issuedToProduction, formatMonthYear(row.expiryDate), row.expiryDate ? row.retest ? "Retest" : "Expiry" : null, row.daysLeft,
    reportQuantity(row.quantity, row.unit), cost?.cost ?? null, cost?.unit ?? null, row.value, row.notCosted];
};
const sheet = <T,>(name: string, columns: readonly string[], rows: readonly T[], cells: (row: T) => ReportCell[], printLayout?: ReportSheet["printLayout"]): ReportSheet => ({ name, columns, ...(printLayout ? { printLayout } : {}), rows: rows.map((row, index) => ({ id: String(index), cells: cells(row) })) });

/** The snapshot on the screen, for the spreadsheet. An amount that is not known stays empty. */
export function riskBook(report: ExpiryRiskData): ReportBook {
  const { currency } = report, totals = [...report.groups.map((group) => ({ ...group, name: groupName(group.group) as string })), { ...allGroups(report.groups), name: "All" }];
  return {
    title: expiryRiskTitle, generatedAt: report.generatedAt, filters: riskFilters(report), warnings: riskWarnings(report),
    sheets: [
      sheet("Totals", ["Expires", "Batches", `Value (${currency})`, "Batches without cost", `Value at risk (${currency})`, "Left but without cost", "Batches without estimate", `Value without estimate (${currency})`], totals,
        (total) => [total.name, total.batches, total.value, total.notCosted, total.leftValue, total.leftNotCosted, total.notEstimated, total.notEstimatedValue]),
      sheet("Batches", [...stockColumns(currency), "Used in the period", "Days in the period", "Use per 30 days", "Left at expiry", `Value at risk (${currency})`, "Why no estimate"], report.rows,
        (row) => [...stockCells(row), reportQuantity(row.usedInPeriod, row.unit), row.useDays, reportQuantity(row.usePer30Days, row.unit), reportQuantity(row.leftQuantity, row.unit), row.leftValue, noEstimate(row)], { orientation: "landscape" }),
      ...(report.notReleased.length ? [sheet("Cannot be used now", [...stockColumns(currency), "Reason"], report.notReleased, (row) => [...stockCells(row), row.reason])] : []),
      sheet("Use periods", ["Department", "Goods", "From", "Days", "Remark"], report.usePeriods, (period) => [period.departmentName, period.finishedGoods ? "Finished goods" : "Materials", formatDate(period.from), period.days, periodText(period)]),
      sheet("How it is worked out", ["Figure", "How"], riskFormulas, (formula) => [formula.name, formula.text]),
    ],
  };
}
export const isExpired = (row: RiskStock) => row.group === riskGroup.expired;

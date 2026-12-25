import { roleLabel } from "@/modules/finance-ledger/lib/ledger";
import { formatDate, formatDateTime } from "@/shared/format/dates";
import type { ReportBook, ReportCell } from "@/shared/reports/report-data";
import type { Profitability, ProfitFigures, ProfitProduct } from "../schemas/product-profitability";

export const profitTitle = "Product profitability";
const number = (value: number, least: number, most: number) => value.toLocaleString("en-GB", { minimumFractionDigits: least, maximumFractionDigits: most });
export const moneyText = (value: number) => number(value, 2, 2);
/** A price or cost of one unit can be less than a cent, so it keeps up to four decimals. */
export const unitText = (value: number | null) => value === null ? "N/A" : number(value, 2, 4);
/** Without sales there is no margin. It is never shown as zero. */
export const percentText = (value: number | null) => value === null ? "N/A" : `${number(value, 0, 1)}%`;
export const amountText = (value: number, unit: string | null) => `${number(value, 0, 4)}${unit ? ` ${unit}` : ""}`;
export const signedText = (value: number) => `${value > 0 ? "+" : ""}${moneyText(value)}`;

const day = (value: string) => formatDate(value) ?? value;
export const profitPeriods = (report: Profitability) => ({ now: `${day(report.from)} – ${day(report.to)}`, before: `${day(report.compareFrom)} – ${day(report.compareTo)}` });
export const generatedText = (report: Profitability) => formatDateTime(report.generatedAt) ?? report.generatedAt;

/** The parts of a change that say something. They add up to the whole change. */
export const changeParts = ({ change }: ProfitFigures) => [
  { label: "Units sold", value: change.volume, help: "More or fewer units, at the earlier profit for a unit" },
  { label: "Price", value: change.price, help: "Another price for a unit, on the units of this period" },
  { label: "Cost", value: change.cost, help: "Another cost of a unit, on the units of this period" },
  { label: "Not sold before", value: change.newlySold, help: "Products without sales in the earlier period" },
  { label: "No longer sold", value: change.noLongerSold, help: "Products sold only in the earlier period" },
].filter((part) => part.value !== 0);
export const costParts = ({ madeOf }: ProfitFigures) => [
  { label: "Materials or goods bought", value: madeOf.materials }, { label: "Labour", value: madeOf.labour }, { label: "Overhead", value: madeOf.overhead },
  { label: "Bills or rebates that came later", value: madeOf.lateCosts }, { label: "Not known", value: madeOf.notKnown },
].filter((part) => part.value !== 0);

export const profitNotes = [
  "Profit is sales less the actual cost of the goods sold. Selling, office and finance costs belong to no product and are not taken off.",
  "Goods refused or lost stand beside the profit and are not taken off.",
  "What a cost is made of follows the whole batch on the day it was delivered. The cost for a customer leaves out bills that came after the delivery.",
];
export const checkRows = (report: Profitability) => report.checks.map((check) => ({ ...check, label: roleLabel(check.role) }));

/** The same snapshot for the spreadsheet, with every amount as a number. */
export function profitBook(report: Profitability): ReportBook {
  const periods = profitPeriods(report), { total } = report;
  const product = (row: ProfitProduct): ReportCell[] => [row.name, row.unit, row.quantity, row.sales, row.cost, row.profit, row.margin, row.shareOfSales, row.unitPrice, row.unitCost, row.unitProfit,
    row.previousQuantity, row.previousSales, row.previousCost, row.previousProfit, row.previousMargin, row.change.volume, row.change.price, row.change.cost, row.change.newlySold, row.change.noLongerSold,
    row.madeOf.materials, row.madeOf.labour, row.madeOf.overhead, row.madeOf.lateCosts, row.madeOf.notKnown, row.lost];
  const whole: ReportCell[] = ["All products", null, null, total.sales, total.cost, total.profit, total.margin, null, null, null, null, null, total.previousSales, total.previousCost, total.previousProfit, total.previousMargin,
    total.change.volume, total.change.price, total.change.cost, total.change.newlySold, total.change.noLongerSold, total.madeOf.materials, total.madeOf.labour, total.madeOf.overhead, total.madeOf.lateCosts, total.madeOf.notKnown, total.lost];
  return {
    title: profitTitle, generatedAt: report.generatedAt, warnings: report.warnings,
    filters: [{ label: "Finance company", value: report.company }, { label: "Period", value: periods.now }, { label: "Compared with", value: periods.before }, ...(report.currency ? [{ label: "Currency", value: report.currency }] : [])],
    sheets: [
      { name: "Products", columns: ["Product", "Unit", "Sold", "Sales", "Actual cost", "Profit", "Margin %", "Share of sales %", "Price per unit", "Cost per unit", "Profit per unit", "Sold before", "Sales before", "Cost before", "Profit before", "Margin before %",
        "Change by units sold", "Change by price", "Change by cost", "Not sold before", "No longer sold", "Materials or goods bought", "Labour", "Overhead", "Bills or rebates that came later", "Cost not known", "Lost or refused"],
      rows: [...report.products.map((row) => ({ id: row.key, cells: product(row) })), { id: "total", cells: whole, total: true as const }] },
      { name: "Customers", columns: ["Product", "Customer", "Unit", "Sold", "Sales", "Cost", "Profit", "Margin %"],
        rows: report.products.flatMap((row) => row.customers.map((customer, index) => ({ id: `${row.key}:${index}`, cells: [row.name, customer.name, row.unit, customer.quantity, customer.sales, customer.cost, customer.profit, customer.margin] }))) },
      { name: "Agrees with the ledger", columns: ["Account", "In the products", "Names no product", "Ledger"], rows: checkRows(report).map((row) => ({ id: String(row.role), cells: [row.label, row.batches, row.withoutBatch, row.ledger] })) },
      { name: "How it is worked out", columns: ["Rule"], rows: profitNotes.map((note, index) => ({ id: String(index), cells: [note] })) },
    ],
  };
}

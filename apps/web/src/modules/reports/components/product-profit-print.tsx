import { PrintFacts, PrintHeader, PrintTable, type PrintColumn } from "@/shared/print/print-sheet";
import { amountText, changeParts, checkRows, costParts, generatedText, moneyText, percentText, profitBook, profitNotes, profitTitle, signedText, unitText } from "../lib/product-profitability";
import type { Profitability, ProfitProduct } from "../schemas/product-profitability";

const right = <T,>(id: string, header: string, cell: (row: T) => string, width?: string): PrintColumn<T> => ({ id, header, align: "right", cell, ...(width ? { width } : {}) });

interface CustomerRow { id: string; product: string; unit: string | null; name: string; quantity: number; sales: number; cost: number; profit: number; margin: number | null }
type CheckRow = ReturnType<typeof checkRows>[number];

/** The report on paper, in landscape: the totals, every product, its customers, and the proof against the ledger. */
export function ProductProfitPrint({ report }: { report: Profitability }) {
  const { total } = report;
  const customers: CustomerRow[] = report.products.flatMap((product) => product.customers.map((customer, index) => ({ id: `${product.key}:${index}`, product: product.name, unit: product.unit, ...customer })));
  return <><PrintHeader title={profitTitle} aside={<p>Generated {generatedText(report)}</p>} />
    <PrintFacts facts={profitBook(report).filters} />
    {report.warnings.length ? <ul className="mt-2 list-disc pl-5">{report.warnings.map((warning) => <li key={warning}>{warning}</li>)}</ul> : null}
    <PrintFacts facts={[{ label: "Sales", value: moneyText(total.sales) }, { label: "Actual cost", value: moneyText(total.cost) }, { label: "Profit", value: moneyText(total.profit) }, { label: "Margin", value: percentText(total.margin) },
      { label: "Profit before", value: moneyText(total.previousProfit) }, ...changeParts(total).map((part) => ({ label: `Change: ${part.label.toLowerCase()}`, value: signedText(part.value) })), { label: "Lost or refused", value: moneyText(total.lost) }]} />
    <section className="mt-4"><h2 className="mb-1 font-semibold">Products</h2><PrintTable<ProfitProduct> rows={report.products} rowKey={(row) => row.key} empty="Nothing was sold" columns={[
      { id: "name", header: "Product", width: "24%", cell: (row) => <><strong>{row.name}</strong>{costParts(row).map((part) => <div key={part.label}>{part.label}: {moneyText(part.value)}</div>)}</> },
      right("sold", "Sold", (row) => amountText(row.quantity, row.unit), "9%"), right("sales", "Sales", (row) => moneyText(row.sales), "11%"), right("cost", "Actual cost", (row) => moneyText(row.cost), "11%"),
      { id: "profit", header: "Profit", align: "right", width: "12%", cell: (row) => <><strong className="whitespace-nowrap">{moneyText(row.profit)}</strong><div>{unitText(row.unitProfit)} a unit</div></> },
      { id: "margin", header: "Margin", align: "right", width: "9%", cell: (row) => <>{percentText(row.margin)}<div>{percentText(row.shareOfSales)} of sales</div></> },
      { id: "why", header: "Why it changed", width: "15%", cell: (row) => <><div className="whitespace-nowrap">Before: {moneyText(row.previousProfit)}</div>{changeParts(row).map((part) => <div key={part.label}>{part.label}: {signedText(part.value)}</div>)}</> },
      right("lost", "Lost", (row) => moneyText(row.lost), "9%"),
    ]} /></section>
    <section className="mt-4"><h2 className="mb-1 font-semibold">Customers</h2><PrintTable<CustomerRow> rows={customers} rowKey={(row) => row.id} empty="Nothing was delivered" columns={[
      { id: "product", header: "Product", width: "25%", cell: (row) => row.product }, { id: "customer", header: "Customer", width: "27%", cell: (row) => row.name }, right("sold", "Sold", (row) => amountText(row.quantity, row.unit)), right("sales", "Sales", (row) => moneyText(row.sales)),
      right("cost", "Cost", (row) => moneyText(row.cost)), right("profit", "Profit", (row) => moneyText(row.profit)), right("margin", "Margin", (row) => percentText(row.margin)),
    ]} /></section>
    <section className="mt-4"><h2 className="mb-1 font-semibold">Agrees with the ledger</h2><PrintTable<CheckRow> rows={checkRows(report)} rowKey={(row) => String(row.role)} empty="No accounts" columns={[
      { id: "account", header: "Account", cell: (row) => row.label }, right("in", "In the products", (row) => moneyText(row.batches)), right("without", "Names no product", (row) => moneyText(row.withoutBatch)), right("ledger", "Ledger", (row) => moneyText(row.ledger)),
    ]} /></section>
    <ul className="mt-3 list-disc pl-5">{profitNotes.map((note) => <li key={note}>{note}</li>)}</ul>
  </>;
}

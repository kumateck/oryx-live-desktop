import { formatDateTime } from "@/shared/format/dates";
import { PrintFacts, PrintHeader, PrintTable, type PrintColumn } from "@/shared/print/print-sheet";
import { allGroups, amountText, costText, daysText, expiryRiskTitle, expiryText, groupName, money, noEstimate, periodName, periodText, placeText, quantityText, riskFilters, riskFormulas, riskWarnings } from "../lib/expiry-risk";
import type { ExpiryRiskData, RiskStock } from "../schemas/expiry-risk";

/** A figure broken over two lines can be read as another figure. */
const whole = (text: string | null) => <span className="whitespace-nowrap">{text}</span>;
const stockColumns = <T extends RiskStock>(): PrintColumn<T>[] => [
  { id: "item", header: "Item and batch", width: "24%", cell: (row) => <><strong>{row.name}</strong><div>{[row.code, row.packingStyle].filter(Boolean).join(" · ")}</div><div>Batch {row.batchNumber ?? "–"}</div></> },
  { id: "place", header: "Store", width: "14%", cell: (row) => <>{placeText(row)}<div>{row.departmentName}</div></> },
  { id: "expiry", header: "Expires", width: "10%", cell: (row) => <>{whole(expiryText(row))}{row.retest ? <div>Retest date</div> : null}<div>{whole(daysText(row.daysLeft))}</div></> },
  { id: "quantity", header: "Quantity", align: "right", cell: (row) => whole(quantityText(row.quantity, row.unit)) },
];
const valueColumn = <T extends RiskStock>(currency: string): PrintColumn<T> => ({ id: "value", header: `Value (${currency})`, align: "right", cell: (row) => row.value === null ? row.notCosted ?? "No cost" : <>{whole(money(row.value))}<div>{whole(costText(row))}</div></> });

/** The report on paper, from the snapshot on the screen. */
export function ExpiryRiskPrint({ report }: { report: ExpiryRiskData }) {
  const { currency } = report, warnings = riskWarnings(report), totals = [...report.groups.map((group) => ({ ...group, name: groupName(group.group) as string })), { ...allGroups(report.groups), name: "All" }];
  return <><PrintHeader title={expiryRiskTitle} aside={<p>Generated {formatDateTime(report.generatedAt)}</p>} />
    <PrintFacts facts={riskFilters(report)} />
    {warnings.length ? <ul className="mt-2 list-disc pl-5">{warnings.map((warning) => <li key={warning}>{warning}</li>)}</ul> : null}
    <section className="mt-4"><h2 className="mb-1 font-semibold">Totals</h2><PrintTable rows={totals} rowKey={(total) => total.name} empty="Nothing" columns={[
      { id: "group", header: "Expires", cell: (total) => total.name }, { id: "batches", header: "Batches", align: "right", cell: (total) => total.batches },
      { id: "value", header: `Value (${currency})`, align: "right", cell: (total) => amountText(total.value) }, { id: "cost", header: "Without cost", align: "right", cell: (total) => total.notCosted },
      { id: "left", header: `Value at risk (${currency})`, align: "right", cell: (total) => amountText(total.leftValue) }, { id: "estimate", header: "Without estimate", align: "right", cell: (total) => total.notEstimated },
    ]} /></section>
    <section className="mt-4"><h2 className="mb-1 font-semibold">Batches</h2><PrintTable rows={report.rows} rowKey={(row, index) => `${row.batchId}:${index}`} empty="No stock expires in this time." columns={[
      ...stockColumns<ExpiryRiskData["rows"][number]>(), valueColumn(currency),
      { id: "use", header: "Use per 30 days", align: "right", cell: (row) => whole(quantityText(row.usePer30Days, row.unit)) },
      { id: "left", header: "Left at expiry", align: "right", cell: (row) => noEstimate(row) ?? whole(quantityText(row.leftQuantity, row.unit)) },
      { id: "risk", header: `Value at risk (${currency})`, align: "right", cell: (row) => row.leftValue === null ? "–" : whole(money(row.leftValue)) },
    ]} /></section>
    {report.notReleased.length ? <section className="mt-4"><h2 className="mb-1 font-semibold">Cannot be used now</h2><PrintTable rows={report.notReleased} rowKey={(row, index) => `${row.batchId}:${index}`} empty="Nothing" columns={[
      ...stockColumns<ExpiryRiskData["notReleased"][number]>(), valueColumn(currency), { id: "reason", header: "Why", cell: (row) => row.reason },
    ]} /></section> : null}
    <section className="mt-4"><h2 className="mb-1 font-semibold">Use periods</h2><ul className="list-disc pl-5">{report.usePeriods.map((period) => <li key={periodName(period)}>{periodName(period)}: {periodText(period)}</li>)}</ul></section>
    <section className="mt-4"><h2 className="mb-1 font-semibold">How it is worked out</h2><dl>{riskFormulas.map((formula) => <div key={formula.name} className="mb-1"><dt className="font-semibold">{formula.name}</dt><dd>{formula.text}</dd></div>)}</dl></section>
  </>;
}

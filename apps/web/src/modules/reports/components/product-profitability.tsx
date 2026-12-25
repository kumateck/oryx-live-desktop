import { useMemo, useState } from "react";
import { skipToken } from "@reduxjs/toolkit/query";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { reportsApi } from "@/shared/api/generated/reports";
import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import type { SelectOption } from "@/shared/forms/form-wizard-types";
import { InputTypes } from "@/shared/forms/input-types";
import { ReportResults } from "@/shared/reports/report-results";
import { Skeleton, SkeletonRegion } from "@/shared/skeleton/skeleton";
import { amountText, checkRows, moneyText, percentText, profitBook, profitNotes, profitPeriods, signedText } from "../lib/product-profitability";
import { reportsAudit } from "../lib/report-model";
import { chosenPeriod, periodDefaults, periodFields, snapshot, type PeriodFilters } from "../lib/report-period";
import { profitabilitySchema, profitCompaniesSchema, type Profitability, type ProfitProduct } from "../schemas/product-profitability";
import { CostMadeOf, ProductProfitDetails, ProfitChange } from "./product-profit-details";
import { ProductProfitPrint } from "./product-profit-print";
import { ReportProblem } from "./report-problem";

interface Filters extends PeriodFilters { company: SelectOption | null }
const loading = <SkeletonRegion label="Loading product profitability"><Skeleton className="h-64 w-full" /></SkeletonRegion>;
const column = dataTableColumns<ProfitProduct>();
const right = (value: string) => <div className="text-right tabular-nums">{value}</div>;
const money = (key: "sales" | "cost" | "profit", header: string) => column.accessor(key, { header: () => right(header), size: 115, cell: ({ row }) => right(moneyText(row.original[key])) });
// Together at most 885 wide, so that the last column shows at 1280. Products without a margin sort below every other one.
const columns = column.columns([
  column.accessor("name", { header: "Product", size: 200, cell: ({ row }) => <span className="break-words">{row.original.name}</span> }),
  column.accessor("quantity", { header: () => right("Sold"), size: 110, cell: ({ row }) => right(amountText(row.original.quantity, row.original.unit)) }),
  money("sales", "Sales"), money("cost", "Actual cost"), money("profit", "Profit"),
  column.accessor((row) => row.margin ?? Number.NEGATIVE_INFINITY, { id: "margin", header: () => right("Margin"), size: 95, cell: ({ row }) => right(percentText(row.original.margin)) }),
  column.accessor((row) => row.profit - row.previousProfit, { id: "change", header: () => right("Change"), size: 115, cell: ({ row }) => right(signedText(row.original.profit - row.original.previousProfit)) }),
]);

function Totals({ report }: { report: Profitability }) {
  const { total, currency } = report, unit = currency ? `${currency} ` : "";
  const cards = [
    { label: "Sales", value: `${unit}${moneyText(total.sales)}`, before: moneyText(total.previousSales) }, { label: "Actual cost", value: `${unit}${moneyText(total.cost)}`, before: moneyText(total.previousCost) },
    { label: "Profit", value: `${unit}${moneyText(total.profit)}`, before: moneyText(total.previousProfit) }, { label: "Margin", value: percentText(total.margin), before: percentText(total.previousMargin) },
    { label: "Products that lost money", value: `${total.atALoss}`, before: null }, { label: "Lost or refused goods", value: `${unit}${moneyText(total.lost)}`, before: null },
  ];
  return <ul aria-label="Totals" className="grid grid-cols-2 gap-3 md:grid-cols-3">{cards.map((card) => <li key={card.label} aria-label={card.label} className="min-w-0 rounded-xl border bg-card p-4">
    <p className="text-xs text-muted-foreground">{card.label}</p><p className="break-words text-xl font-semibold">{card.value}</p>{card.before ? <p className="text-xs text-muted-foreground">Before: {card.before}</p> : null}</li>)}</ul>;
}

function Results({ report, busy, refresh }: { report: Profitability; busy: boolean; refresh: () => void }) {
  const [open, setOpen] = useState<ProfitProduct | null>(null);
  const book = useMemo(() => ({ ...profitBook(report), sheets: profitBook(report).sheets.map((sheet, index) => index ? sheet : { ...sheet, printLayout: { orientation: "landscape" as const } }) }), [report]);
  const periods = profitPeriods(report);
  return <ReportResults book={book} printContent={<ProductProfitPrint report={report} />} actions={<Button type="button" variant="outline" disabled={busy} onClick={refresh}>{busy ? "Refreshing…" : "Refresh"}</Button>}>
    <div className="space-y-5">
      <p className="text-sm text-muted-foreground"><span className="font-medium text-foreground">{report.company}</span> · {periods.now}, compared with {periods.before}{report.currency ? ` · amounts in ${report.currency}` : ""}</p>
      <Totals report={report} />
      <div className="grid gap-5 lg:grid-cols-2"><div className="rounded-xl border p-4"><ProfitChange figures={report.total} /></div><div className="rounded-xl border p-4"><CostMadeOf figures={report.total} /></div></div>
      <section className="space-y-2"><h2 className="text-sm font-semibold">Products</h2><p className="text-xs text-muted-foreground">Open a product for its price and cost per unit, why its profit changed, and its customers.</p>
        <ClientDataTable label="Products" columns={columns} rows={report.products} getRowId={(row) => row.key} onRowOpen={setOpen} initialPageSize={20} maxHeight="32rem" emptyTitle="Nothing was sold in either period" /></section>
      <section aria-label="Agrees with the ledger" className="space-y-1"><h2 className="text-sm font-semibold">Agrees with the ledger</h2>
        <div className="overflow-x-auto"><table className="w-full max-w-3xl text-sm"><thead><tr className="border-b text-left text-muted-foreground"><th className="py-1 font-normal">Account</th>{["In the products", "Names no product", "Ledger"].map((label) => <th key={label} className="py-1 pl-3 text-right font-normal">{label}</th>)}</tr></thead>
          <tbody>{checkRows(report).map((row) => <tr key={row.role} className="border-b last:border-0"><td className="py-1">{row.label}</td>{[row.batches, row.withoutBatch, row.ledger].map((value, index) => <td key={index} className="py-1 pl-3 text-right tabular-nums">{moneyText(value)}</td>)}</tr>)}</tbody></table></div></section>
      <ul className="list-disc space-y-1 pl-5 text-xs text-muted-foreground">{profitNotes.map((note) => <li key={note}>{note}</li>)}</ul>
      {open ? <ProductProfitDetails product={open} currency={report.currency} onClose={() => setOpen(null)} /> : null}
    </div>
  </ReportResults>;
}

function ChosenCompany({ companies }: { companies: readonly SelectOption[] }) {
  const form = useForm<Filters>({ defaultValues: { company: companies[0] ?? null, ...periodDefaults() } });
  const [company, month, months, comparison] = useWatch({ control: form.control, name: ["company", "month", "months", "comparison"] });
  const period = chosenPeriod({ month, months, comparison });
  const query = reportsApi.useGetApiV1ReportProductProfitabilityByCompanyIdQuery(company && period ? { ...reportsAudit, ...period, companyId: company.value } : skipToken, snapshot);
  const parsed = useMemo(() => query.currentData ? profitabilitySchema.safeParse(query.currentData) : null, [query.currentData]);
  const error = query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned figures this app could not read." : null;
  const fields: WizardField<Filters>[] = [{ type: InputTypes.SELECT, mode: "single", source: "sync", name: "company", label: "Finance company", options: companies }, ...periodFields<Filters>()];
  return <div className="space-y-4">
    <FormWizard form={form} fields={fields} className="sm:grid-cols-2 lg:grid-cols-4" />
    {!company || !period ? <p role="status" className="text-sm text-muted-foreground">Choose the company, the last month and how many months.</p>
      : error ? <ReportProblem message={error} onRetry={() => void query.refetch()} /> : parsed?.data ? <Results report={parsed.data} busy={query.isFetching} refresh={() => void query.refetch()} /> : loading}
  </div>;
}

/** What each product of a finance company earned. The figures are those of the batch profit page in the finance ledger. */
export function ProductProfitability() {
  const query = reportsApi.useGetApiV1ReportProductProfitabilityCompaniesQuery(reportsAudit);
  const parsed = useMemo(() => query.data ? profitCompaniesSchema.safeParse(query.data) : null, [query.data]);
  if (query.error || (parsed && !parsed.success)) return <ReportProblem message={query.error ? apiErrorMessage(query.error) : "The server returned companies this app could not read."} onRetry={() => void query.refetch()} />;
  if (!parsed?.data) return loading;
  if (!parsed.data.length) return <p role="status" className="text-sm text-muted-foreground">There is no finance company to show. You see the companies you are a member of, and only when the finance ledger is switched on.</p>;
  return <ChosenCompany companies={parsed.data.map((item) => ({ value: item.id, label: item.name }))} />;
}

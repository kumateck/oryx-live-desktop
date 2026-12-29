import { useEffect, useMemo } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { reportsApi } from "@/shared/api/generated/reports";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import type { SelectOption } from "@/shared/forms/form-wizard-types";
import { InputTypes } from "@/shared/forms/input-types";
import { ReportResults } from "@/shared/reports/report-results";
import { Skeleton, SkeletonRegion } from "@/shared/skeleton/skeleton";
import { kindNames, periodName, periodText, riskBook, riskFormulas } from "../lib/expiry-risk";
import { reportsAudit } from "../lib/report-model";
import { expiryRiskSchema, type ExpiryRiskData } from "../schemas/expiry-risk";
import { ExpiryRiskPrint } from "./expiry-risk-print";
import { HeldBatches, RiskBatches, RiskTotals } from "./expiry-risk-tables";

interface Filters { department: SelectOption | null; warehouse: SelectOption | null; kind: SelectOption | null; months: SelectOption | null; useMonths: SelectOption | null }
const all = "all";
const allDepartments: SelectOption = { value: all, label: "All departments" }, allStores: SelectOption = { value: all, label: "All stores" }, allKinds: SelectOption = { value: all, label: "All kinds" };
const kinds: SelectOption[] = [allKinds, ...kindNames.map((label, index) => ({ value: String(index), label }))];
const within: SelectOption[] = [3, 6, 12].map((months) => ({ value: String(months), label: `${months} months` }));
const last: SelectOption[] = [3, 6, 12].map((months) => ({ value: String(months), label: `Last ${months} months` }));
const chosen = (option: SelectOption | null) => option && option.value !== all ? option.value : null;
/** A report is a snapshot: it is read again when somebody asks, not whenever the window comes to the front. */
const snapshot = { refetchOnFocus: false, refetchOnReconnect: false, refetchOnMountOrArgChange: true } as const;

function useExpiryRisk({ department, warehouse, kind, months, useMonths }: Filters) {
  const departmentId = chosen(department), warehouseId = chosen(warehouse), kindId = chosen(kind);
  const query = reportsApi.useGetApiV1ReportExpiryRiskQuery({ ...reportsAudit, months: Number(months?.value ?? 12), useMonths: Number(useMonths?.value ?? 6),
    ...(departmentId ? { departmentId } : {}), ...(warehouseId ? { warehouseId } : {}), ...(kindId ? { kind: Number(kindId) as 0 | 1 | 2 } : {}) }, snapshot);
  // The choices stay while another report loads, so the form keeps its lists.
  const latest = useMemo(() => query.data ? expiryRiskSchema.safeParse(query.data) : null, [query.data]);
  return { choices: latest?.success ? latest.data : null, report: query.currentData && latest?.success ? latest.data : null, busy: query.isFetching, refetch: () => void query.refetch(),
    error: query.error ? apiErrorMessage(query.error) : latest && !latest.success ? "The server returned a report this app could not read." : null };
}

function Results({ report, busy, refresh }: { report: ExpiryRiskData; busy: boolean; refresh: () => void }) {
  const book = useMemo(() => riskBook(report), [report]);
  return <ReportResults book={book} printContent={<ExpiryRiskPrint report={report} />} actions={<Button type="button" variant="outline" disabled={busy} onClick={refresh}>{busy ? "Refreshing…" : "Refresh"}</Button>}>
    <div className="space-y-5">
      <section aria-label="Totals by expiry" className="space-y-2"><h2 className="font-semibold">Totals</h2><RiskTotals groups={report.groups} currency={report.currency} /></section>
      <section aria-label="Batches that expire" className="space-y-2"><h2 className="font-semibold">Batches</h2><RiskBatches rows={report.rows} currency={report.currency} />
        {report.laterBatches ? <p className="text-muted-foreground">{report.laterBatches === 1 ? "One more batch expires" : `${report.laterBatches} more batches expire`} after {report.months} months.</p> : null}</section>
      {report.notReleased.length ? <section aria-label="Stock that cannot be used now" className="space-y-2"><h2 className="font-semibold">Cannot be used now</h2><p className="text-muted-foreground">In no total and not in the estimate.</p><HeldBatches rows={report.notReleased} currency={report.currency} /></section> : null}
      {report.usePeriods.length ? <section aria-label="Use periods" className="space-y-2"><h2 className="font-semibold">Use periods</h2>
        <ul className="divide-y rounded-lg border">{report.usePeriods.map((period) => <li key={periodName(period)} className="px-3 py-2"><span className="font-medium">{periodName(period)}</span> <span className="text-muted-foreground">{periodText(period)}</span></li>)}</ul></section> : null}
      <section aria-label="How it is worked out" className="space-y-2"><h2 className="font-semibold">How it is worked out</h2>
        <dl className="divide-y rounded-lg border">{riskFormulas.map((formula) => <div key={formula.name} className="grid gap-x-4 px-3 py-2 sm:grid-cols-[9rem_1fr]"><dt className="font-medium">{formula.name}</dt><dd className="text-muted-foreground">{formula.text}</dd></div>)}</dl></section>
    </div>
  </ReportResults>;
}

/** Stock that expires within a year, its cost, and what will probably be left of it at the present rate of use. */
export function ExpiryRiskReport() {
  const form = useForm<Filters>({ defaultValues: { department: allDepartments, warehouse: allStores, kind: allKinds, months: within[2] ?? null, useMonths: last[1] ?? null } });
  const [department, warehouse, kind, months, useMonths] = useWatch({ control: form.control, name: ["department", "warehouse", "kind", "months", "useMonths"] });
  // A store of another department would show an empty report.
  const { setValue } = form;
  useEffect(() => { setValue("warehouse", allStores); }, [department?.value, setValue]);
  const { choices, report, busy, error, refetch } = useExpiryRisk({ department, warehouse, kind, months, useMonths });
  const departmentId = chosen(department), ownOnly = !departmentId && choices?.departmentId;
  const departments = [allDepartments, ...(choices?.departments ?? []).map((item) => ({ value: item.id, label: item.name }))];
  const stores = [allStores, ...(choices?.warehouses ?? []).filter((item) => !departmentId || item.departmentId === departmentId).map((item) => ({ value: item.id, label: item.name }))];
  const fields: WizardField<Filters>[] = [
    ...(ownOnly ? [] : [{ type: InputTypes.SELECT, mode: "single", source: "sync", searchable: true, name: "department", label: "Department", options: departments }] satisfies WizardField<Filters>[]),
    { type: InputTypes.SELECT, mode: "single", source: "sync", name: "warehouse", label: "Store", options: stores },
    { type: InputTypes.SELECT, mode: "single", source: "sync", name: "kind", label: "Kind", options: kinds },
    { type: InputTypes.SELECT, mode: "single", source: "sync", name: "months", label: "Expires within", options: within },
    { type: InputTypes.SELECT, mode: "single", source: "sync", name: "useMonths", label: "Use taken from", options: last },
  ];
  return <div className="space-y-4">
    <FormWizard form={form} fields={fields} className="sm:grid-cols-3 lg:grid-cols-5" />
    {ownOnly ? <p className="text-muted-foreground">You see the stock of your own department, {choices.departmentName}.</p> : null}
    {error ? <div role="alert" className="space-y-2"><p>{error}</p><Button type="button" size="sm" variant="outline" onClick={refetch}>Retry</Button></div>
      : report ? <Results report={report} busy={busy} refresh={refetch} /> : <SkeletonRegion label="Loading the report"><Skeleton className="h-64 w-full" /></SkeletonRegion>}
  </div>;
}

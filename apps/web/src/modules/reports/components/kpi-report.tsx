import { useMemo } from "react";
import { skipToken } from "@reduxjs/toolkit/query";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { reportsApi } from "@/shared/api/generated/reports";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import type { SelectOption } from "@/shared/forms/form-wizard-types";
import { InputTypes } from "@/shared/forms/input-types";
import { ReportResults } from "@/shared/reports/report-results";
import { Skeleton, SkeletonRegion } from "@/shared/skeleton/skeleton";
import { kpiBook, kpiPeriods, type KpiReportKind } from "../lib/kpi-report";
import { reportsAudit } from "../lib/report-model";
import { chosenPeriod, periodDefaults, periodFields, snapshot, type PeriodFilters } from "../lib/report-period";
import { kpiChoicesSchema, kpiReportSchema, type KpiChoices, type KpiReportData } from "../schemas/kpi-report";
import { KpiCard } from "./kpi-card";
import { KpiPrint } from "./kpi-print";
import { ReportProblem } from "./report-problem";

interface Filters extends PeriodFilters { scope: SelectOption | null }
const allSites: SelectOption = { value: "all", label: "All sites" };
const loading = <SkeletonRegion label="Loading the KPIs"><Skeleton className="h-64 w-full" /></SkeletonRegion>;

function useKpiReport(kind: KpiReportKind, { scope, month, months, comparison }: Filters) {
  const chosen = chosenPeriod({ month, months, comparison });
  const period = chosen ? { ...reportsAudit, ...chosen } : null;
  const financial = reportsApi.useGetApiV1ReportKpiReportsFinancialByCompanyIdQuery(kind === "financial" && period && scope ? { ...period, companyId: scope.value } : skipToken, snapshot);
  const ehs = reportsApi.useGetApiV1ReportKpiReportsEhsQuery(kind === "ehs" && period ? { ...period, ...(scope && scope.value !== allSites.value ? { siteId: scope.value } : {}) } : skipToken, snapshot);
  const global = reportsApi.useGetApiV1ReportKpiReportsGlobalQuery(kind === "global" && period ? { ...period, ...(scope ? { companyId: scope.value } : {}) } : skipToken, snapshot);
  const query = kind === "financial" ? financial : kind === "ehs" ? ehs : global;
  const parsed = useMemo(() => query.currentData ? kpiReportSchema.safeParse(query.currentData) : null, [query.currentData]);
  return { report: parsed?.success ? parsed.data : null, busy: query.isFetching, ready: period !== null, refetch: () => void query.refetch(),
    error: query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned KPIs this app could not read." : null };
}

function Results({ kind, report, busy, refresh }: { kind: KpiReportKind; report: KpiReportData; busy: boolean; refresh: () => void }) {
  const book = useMemo(() => kpiBook(kind, report), [kind, report]), periods = kpiPeriods(report);
  return <ReportResults book={book} printContent={<KpiPrint kind={kind} report={report} />} actions={<Button type="button" variant="outline" disabled={busy} onClick={refresh}>{busy ? "Refreshing…" : "Refresh"}</Button>}>
    <div className="space-y-5">
      <p className="text-sm text-muted-foreground"><span className="font-medium text-foreground">{report.scope}</span> · {periods.now}, compared with {periods.before}</p>
      {report.groups.map((group) => <section key={group.name} aria-label={group.name} className="space-y-2"><h2 className="text-sm font-semibold">{group.name}</h2>
        {group.kpis.length ? <ul className="grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-3">{group.kpis.map((kpi) => <KpiCard key={kpi.code} kpi={kpi} currency={report.currency} />)}</ul>
          : <p className="text-sm text-muted-foreground">{group.missing ?? "No KPIs."}</p>}
      </section>)}
      {report.gaps.length ? <section aria-label="Not recorded yet" className="space-y-2"><h2 className="text-sm font-semibold">Not recorded yet</h2>
        <p className="text-sm text-muted-foreground">The standards ask for these too, but Oryx holds no records for them.</p>
        <ul className="divide-y rounded-lg border">{report.gaps.map((gap) => <li key={gap.name} className="p-3 text-sm"><span className="font-medium">{gap.name}</span>{gap.standard ? <span className="text-muted-foreground"> · {gap.standard}</span> : null}<p className="text-muted-foreground">{gap.needs}</p></li>)}</ul></section> : null}
    </div>
  </ReportResults>;
}

function ChosenKpis({ kind, choices }: { kind: KpiReportKind; choices: KpiChoices }) {
  const companies = choices.companies.map((item) => ({ value: item.id, label: item.name })), sites = [allSites, ...choices.sites.map((item) => ({ value: item.id, label: item.name }))];
  const form = useForm<Filters>({ defaultValues: { scope: kind === "ehs" ? allSites : companies[0] ?? null, ...periodDefaults() } });
  const [scope, month, months, comparison] = useWatch({ control: form.control, name: ["scope", "month", "months", "comparison"] });
  const { report, busy, ready, error, refetch } = useKpiReport(kind, { scope, month, months, comparison });
  const fields: WizardField<Filters>[] = [
    ...(kind === "ehs" ? [{ type: InputTypes.SELECT, mode: "single", source: "sync", name: "scope", label: "Site", options: sites }] satisfies WizardField<Filters>[]
      : companies.length ? [{ type: InputTypes.SELECT, mode: "single", source: "sync", name: "scope", label: "Finance company", options: companies }] satisfies WizardField<Filters>[] : []),
    ...periodFields<Filters>(),
  ];
  if (kind === "financial" && !companies.length) return <p role="status" className="text-sm text-muted-foreground">There is no finance company to show. You see the companies you are a member of, and only when the finance ledger is switched on.</p>;
  return <div className="space-y-4">
    <FormWizard form={form} fields={fields} className="sm:grid-cols-2 lg:grid-cols-4" />
    {!ready ? <p role="status" className="text-sm text-muted-foreground">Choose the last month and how many months.</p>
      : error ? <ReportProblem message={error} onRetry={refetch} /> : report ? <Results kind={kind} report={report} busy={busy} refresh={refetch} /> : loading}
  </div>;
}

/** The financial, EHS or global KPIs. All three have the same shape, so one view shows them. */
export function KpiReport({ kind }: { kind: KpiReportKind }) {
  const query = reportsApi.useGetApiV1ReportKpiReportsChoicesQuery(reportsAudit);
  const parsed = useMemo(() => query.data ? kpiChoicesSchema.safeParse(query.data) : null, [query.data]);
  if (query.error || (parsed && !parsed.success)) return <ReportProblem message={query.error ? apiErrorMessage(query.error) : "The server returned choices this app could not read."} onRetry={() => void query.refetch()} />;
  return parsed?.data ? <ChosenKpis kind={kind} choices={parsed.data} /> : loading;
}

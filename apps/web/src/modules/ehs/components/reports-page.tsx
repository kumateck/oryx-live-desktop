import { useEffect, useMemo, useState } from "react";
import { ListChecks, Plus } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import type { DateRange } from "react-day-picker";
import { Link, useNavigate } from "react-router";
import { Button } from "@/components/ui/button";
import { useAccess } from "@/shared/auth/use-access";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import type { SelectOption } from "@/shared/forms/form-wizard-types";
import { InputTypes } from "@/shared/forms/input-types";
import { usePageSearch } from "@/shared/search/page-search";
import { useReportsQuery } from "../api/report-api";
import { useEhsOptions } from "../hooks/use-choices";
import { canRecord, incident, newRecordPath, optionsOf, reportKinds, statusLabels, type ReportKind, type ReportStatus } from "../lib/reports";
import { linesSchema, type TypeChoice } from "../schemas/report-schema";
import { EhsHeader } from "./ehs-header";
import { ReportsTable } from "./reports-table";

interface Filters { status: SelectOption | null; type: SelectOption | null; severity: SelectOption | null; site: SelectOption | null; happened: DateRange | null }
const none: Filters = { status: null, type: null, severity: null, site: null, happened: null };
/** Older records can have a choice that is off now, so the filter keeps it. */
const every = (choices: readonly TypeChoice[] = []) => choices.map((choice) => ({ value: choice.id, label: choice.active ? choice.name : `${choice.name} (off)` }));
const nextDay = (day: Date) => new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1);

/** All incidents or observations this person may see. */
export function ReportsPage({ kind }: { kind: ReportKind }) {
  const info = reportKinds[kind];
  const navigate = useNavigate();
  const mayRecord = useAccess().allows(canRecord(info));
  const [busy, setBusy] = useState(false);
  const search = usePageSearch(info.many, busy).trim();
  const { options } = useEhsOptions();
  const form = useForm<Filters>({ defaultValues: none });
  const filters = useWatch({ control: form.control }) as Filters;
  const fields = useMemo<WizardField<Filters>[]>(() => [
    { type: InputTypes.SELECT, name: "status", label: "Status", mode: "single", source: "sync", options: optionsOf(statusLabels), placeholder: "Every status" },
    { type: InputTypes.SELECT, name: "type", label: "Type", mode: "single", source: "sync", options: every(kind === incident ? options?.incidentTypes : options?.observationTypes), placeholder: "Every type" },
    ...(kind === incident ? [{ type: InputTypes.SELECT, name: "severity", label: "Severity", mode: "single", source: "sync", options: every(options?.severities), placeholder: "Every severity" }] satisfies WizardField<Filters>[] : []),
    { type: InputTypes.SELECT, name: "site", label: "Site", mode: "single", source: "sync", options: (options?.sites ?? []).map((site) => ({ value: site.id, label: site.name })), placeholder: "Every site" },
    { type: InputTypes.RANGE, name: "happened", label: "Happened", placeholder: "Any day" },
  ], [kind, options]);
  const from = filters.happened?.from, to = filters.happened?.to ?? from;
  const chosen = {
    ...(search ? { search } : {}), ...(filters.status ? { status: Number(filters.status.value) as ReportStatus } : {}), ...(filters.type ? { typeId: filters.type.value } : {}), ...(filters.severity ? { severityId: filters.severity.value } : {}),
    ...(filters.site ? { siteId: filters.site.value } : {}), ...(from && to ? { from: from.toISOString(), before: nextDay(to).toISOString() } : {}),
  };
  const table = useServerTable({ pageSize: 20, resetKey: JSON.stringify(chosen) });
  const query = useReportsQuery(kind, { ...chosen, page: table.page, pageSize: table.pageSize });
  const parsed = useMemo(() => query.data ? linesSchema.safeParse(query.data.data ?? []) : null, [query.data]);
  const rows = parsed?.success ? parsed.data : [];
  const filtered = Object.values(filters).some(Boolean);
  useEffect(() => { setBusy(query.isFetching); }, [query.isFetching]);
  const error = query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned records this app could not read." : null;
  return <section className="page-fill">
    <EhsHeader title={info.title} description={info.description}><div className="flex flex-wrap gap-2">
      <PermissionGuard require={info.keys.report}><Button asChild size="sm" variant={mayRecord ? "outline" : "default"}><Link to={`${info.root}/new`}><Plus />Report {info.an}</Link></Button></PermissionGuard>
      {mayRecord ? <Button asChild size="sm"><Link to={newRecordPath(info)}><ListChecks />Record {info.an}</Link></Button> : null}</div></EhsHeader>
    <div className="flex flex-wrap items-end gap-2"><div className="min-w-0 flex-1"><FormWizard form={form} fields={fields} className={kind === incident ? "md:grid-cols-3 xl:grid-cols-5" : "md:grid-cols-4"} /></div>
      {filtered ? <Button type="button" size="sm" variant="outline" onClick={() => form.reset(none)}>Clear filters</Button> : null}</div>
    <ReportsTable of={kind} rows={rows} page={table.page} pageSize={table.pageSize} totalRows={pageMeta(query.data, table, rows.length).totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
      loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} error={error} onRetry={() => void query.refetch()} onRowOpen={(row) => void navigate(`${info.root}/${row.id}`)}
      emptyTitle={filtered || search ? `No ${info.many} match` : `No ${info.many} yet`} emptyDescription={filtered || search ? "Try other filters or another search." : "They appear here as soon as somebody reports one."} />
  </section>;
}

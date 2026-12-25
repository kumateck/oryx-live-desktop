import { useMemo } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useNavigate } from "react-router";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MetricGrid, MetricTile } from "@/shared/dashboard/dashboard-kit";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { useAccess } from "@/shared/auth/use-access";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import type { SelectOption } from "@/shared/forms/form-wizard-types";
import { InputTypes } from "@/shared/forms/input-types";
import { formatDateTime } from "@/shared/format/dates";
import { useOverviewQuery, useOverviewRecordsQuery } from "../api/closing-api";
import { reportAudit } from "../api/report-api";
import { recordPath } from "../lib/actions";
import { inspectionsPath } from "../lib/inspections";
import { awaitingClosure, inProgress, optionsOf, reported, reportKinds, reportViewKeys, statusLabels, type ReportKind, type ReportStatus } from "../lib/reports";
import { overviewLinesSchema, overviewSchema, type OverviewLine } from "../schemas/overview-schema";
import { EhsHeader } from "./ehs-header";
import { ReportStatusBadge, ReportWarnings } from "./report-badges";

interface Filters { kind: SelectOption | null; status: SelectOption | null; overdue: boolean }
const none: Filters = { kind: null, status: null, overdue: false };
const openStatuses = optionsOf({ [reported]: statusLabels[reported], [inProgress]: statusLabels[inProgress], [awaitingClosure]: statusLabels[awaitingClosure] });

const column = dataTableColumns<OverviewLine>();
const columns = column.columns([
  column.accessor("number", { header: "Number", size: 140, cell: ({ row }) => <span className="font-medium">{row.original.number}</span> }),
  // Whether somebody was hurt is not in the overview.
  column.accessor("title", { header: "What happened", cell: ({ row }) => <span className="flex min-w-0 flex-wrap items-center gap-1.5"><span className="break-words">{row.original.title}</span><ReportWarnings somebodyHurt={false} stillDangerous={row.original.stillDangerous} /></span> }),
  column.accessor("status", { header: "Status", size: 160, cell: ({ row }) => <ReportStatusBadge status={row.original.status} /> }),
  column.accessor("openActions", { header: "Open actions", size: 150, cell: ({ row }) => <span className="flex flex-wrap items-center gap-1.5">{row.original.openActions}{row.original.overdueActions ? <Badge variant="destructive">{row.original.overdueActions} overdue</Badge> : null}</span> }),
  column.accessor("closedActions", { header: "Closed actions", size: 120 }),
  column.accessor("happenedAt", { header: "Happened", size: 170, cell: ({ row }) => formatDateTime(row.original.happenedAt) ?? "–" }),
  column.accessor((row) => row.site ?? "", { id: "site", header: "Site", size: 130, cell: ({ row }) => row.original.site ?? "–" }),
]);

function Numbers() {
  const query = useOverviewQuery(reportAudit);
  const parsed = useMemo(() => { const result = overviewSchema.safeParse(query.data); return result.success ? result.data : null; }, [query.data]);
  if (!query.isLoading && !parsed) return <div role="alert" className="flex flex-wrap items-center gap-2 text-sm text-destructive"><span>{query.error ? apiErrorMessage(query.error) : "The server returned numbers this app could not read."}</span><Button type="button" size="sm" variant="outline" onClick={() => void query.refetch()}>Retry</Button></div>;
  const loading = !parsed, kinds = parsed?.kinds ?? [];
  const inspections = parsed?.inspections, waiting = kinds.reduce((sum, item) => sum + item.awaitingClosure, inspections?.awaitingClosure ?? 0);
  return <MetricGrid columns="xl:grid-cols-6">
    {kinds.map((item) => <MetricTile key={item.kind} label={`Open ${reportKinds[item.kind].many}`} value={item.reported + item.inProgress + item.awaitingClosure} note={`${item.reported} not started · ${item.inProgress} in progress`} to={reportKinds[item.kind].root} />)}
    {inspections ? <MetricTile label="Open inspections" value={inspections.toDo + inspections.submitted + inspections.awaitingClosure} note={`${inspections.toDo} to do · ${inspections.overdue} overdue · ${inspections.submitted} submitted`} to={inspectionsPath} /> : null}
    <MetricTile label="Waiting to be closed" value={waiting} note="Somebody has to decide" loading={loading} />
    <MetricTile label="Open actions" value={parsed?.openActions ?? 0} note={`${parsed?.actionsToCheck ?? 0} waiting to be checked`} loading={loading} />
    <MetricTile label="Overdue actions" value={parsed?.overdueActions ?? 0} note="Past their due date" loading={loading} tone={parsed?.overdueActions ? "danger" : "none"} />
  </MetricGrid>;
}

/** How the open work stands, over the records this person may see. */
export function OverviewPage() {
  const { can } = useAccess();
  return <section className="page-fill">
    <EhsHeader title="EHS overview" description="Open incidents, observations and inspections with their actions. In the table, records with overdue work come first." />
    <Numbers />
    {can({ kind: "some", permissions: reportViewKeys }) ? <OpenRecords /> : null}
  </section>;
}

function OpenRecords() {
  const navigate = useNavigate();
  const form = useForm<Filters>({ defaultValues: none });
  const filters = useWatch({ control: form.control }) as Filters;
  const fields = useMemo<WizardField<Filters>[]>(() => [
    { type: InputTypes.SELECT, name: "kind", label: "Kind", mode: "single", source: "sync", options: Object.values(reportKinds).map((info) => ({ value: String(info.kind), label: info.title })), placeholder: "Both" },
    { type: InputTypes.SELECT, name: "status", label: "Status", mode: "single", source: "sync", options: openStatuses, placeholder: "Every open status" },
    { type: InputTypes.SWITCH, name: "overdue", label: "Only with overdue actions" },
  ], []);
  const chosen = {
    ...(filters.kind ? { kind: Number(filters.kind.value) as ReportKind } : {}), ...(filters.status ? { status: Number(filters.status.value) as ReportStatus } : {}), ...(filters.overdue ? { overdue: true } : {}),
  };
  const table = useServerTable({ pageSize: 20, resetKey: JSON.stringify(chosen) });
  const query = useOverviewRecordsQuery({ ...reportAudit, ...chosen, page: table.page, pageSize: table.pageSize });
  const parsed = useMemo(() => query.data ? overviewLinesSchema.safeParse(query.data.data ?? []) : null, [query.data]);
  const rows = parsed?.success ? parsed.data : [];
  const filtered = Object.values(filters).some(Boolean);
  const error = query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned records this app could not read." : null;
  return <>
    <div className="flex flex-wrap items-end gap-2"><div className="min-w-0 flex-1"><FormWizard form={form} fields={fields} className="md:grid-cols-3" /></div>
      {filtered ? <Button type="button" size="sm" variant="outline" onClick={() => form.reset(none)}>Clear filters</Button> : null}</div>
    <ServerDataTable label="Open records" columns={columns} getRowId={(row) => row.id} rows={rows} page={table.page} pageSize={table.pageSize} totalRows={pageMeta(query.data, table, rows.length).totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
      loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} error={error} onRetry={() => void query.refetch()} onRowOpen={(row) => void navigate(recordPath(row.kind, row.id))}
      emptyTitle={filtered ? "No records match" : "Nothing is open"} emptyDescription={filtered ? "Try other filters." : "Incidents and observations appear here until they are closed or cancelled."} />
  </>;
}

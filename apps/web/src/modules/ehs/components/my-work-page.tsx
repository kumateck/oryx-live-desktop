import { useMemo } from "react";
import { Plus } from "lucide-react";
import { Link, useNavigate } from "react-router";
import { Button } from "@/components/ui/button";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { reportAudit, useOwnReportsQuery } from "../api/report-api";
import { incident, myReportPath, observation, reportKinds } from "../lib/reports";
import { linesSchema } from "../schemas/report-schema";
import { EhsHeader } from "./ehs-header";
import { ReportsTable } from "./reports-table";

/** Where everybody reports, and follows what they reported. */
export function MyWorkPage() {
  const navigate = useNavigate();
  const table = useServerTable({ pageSize: 20 });
  const query = useOwnReportsQuery({ ...reportAudit, page: table.page, pageSize: table.pageSize });
  const parsed = useMemo(() => query.data ? linesSchema.safeParse(query.data.data ?? []) : null, [query.data]);
  const rows = parsed?.success ? parsed.data : [];
  const error = query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned reports this app could not read." : null;
  return <section className="page-fill">
    <EhsHeader title="My EHS work" description="Report what happened or what you noticed, and follow what is done about it.">
      <div className="flex flex-wrap gap-2">{([incident, observation] as const).map((kind) => <PermissionGuard key={kind} require={reportKinds[kind].keys.report}>
        <Button asChild size="sm" variant={kind === incident ? "default" : "outline"}><Link to={`${reportKinds[kind].root}/new`}><Plus />Report {reportKinds[kind].an}</Link></Button></PermissionGuard>)}</div>
    </EhsHeader>
    <h2 className="text-sm font-semibold">My reports</h2>
    <ReportsTable of="own" rows={rows} page={table.page} pageSize={table.pageSize} totalRows={pageMeta(query.data, table, rows.length).totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
      loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} error={error} onRetry={() => void query.refetch()} onRowOpen={(row) => void navigate(myReportPath(row.id))}
      emptyTitle="You have not reported anything" emptyDescription="Report an incident when something went wrong, or an observation when you notice something unsafe." />
  </section>;
}

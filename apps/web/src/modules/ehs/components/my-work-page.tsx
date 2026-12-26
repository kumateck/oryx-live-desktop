import { useMemo } from "react";
import { Plus } from "lucide-react";
import { Link, useNavigate } from "react-router";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { pageMeta, useServerTable } from "@/shared/datatable";
import { useTabParam, type TabItem } from "@/shared/detail/tabs";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { useOwnActionsQuery } from "../api/action-api";
import { reportAudit, useOwnReportsQuery } from "../api/report-api";
import { myActionPath } from "../lib/actions";
import { incident, myReportPath, observation, reportKinds } from "../lib/reports";
import { actionLinesSchema } from "../schemas/action-schema";
import { linesSchema } from "../schemas/report-schema";
import { ActionsTable } from "./actions-table";
import { EhsHeader } from "./ehs-header";
import { OwnAudits } from "./own-audits";
import { OwnCertificates } from "./own-certificates";
import { OwnInspections } from "./own-inspections";
import { ReportsTable } from "./reports-table";

type Part = "actions" | "inspections" | "audits" | "finished" | "finished-inspections" | "finished-audits" | "reports" | "certificates";
const parts: TabItem<Part>[] = [{ id: "actions", label: "Actions to do" }, { id: "inspections", label: "Inspections to do" }, { id: "audits", label: "Audits to do" }, { id: "finished", label: "Finished actions" }, { id: "finished-inspections", label: "Finished inspections" }, { id: "finished-audits", label: "Finished audits" }, { id: "reports", label: "My reports" }, { id: "certificates", label: "My certificates" }];

function OwnActions({ finished }: { finished: boolean }) {
  const navigate = useNavigate();
  const table = useServerTable({ pageSize: 20 });
  const query = useOwnActionsQuery({ ...reportAudit, finished, page: table.page, pageSize: table.pageSize });
  const parsed = useMemo(() => query.data ? actionLinesSchema.safeParse(query.data.data ?? []) : null, [query.data]);
  const rows = parsed?.success ? parsed.data : [];
  const error = query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned actions this app could not read." : null;
  return <ActionsTable mine label={finished ? "Finished actions" : "Actions to do"} rows={rows} page={table.page} pageSize={table.pageSize} totalRows={pageMeta(query.data, table, rows.length).totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
    loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} error={error} onRetry={() => void query.refetch()} onRowOpen={(row) => void navigate(myActionPath(row.id))}
    emptyTitle={finished ? "No finished actions" : "Nothing to do"} emptyDescription={finished ? "Actions you finished appear here." : "You get a message when somebody gives you an action."} />;
}

function OwnReports() {
  const navigate = useNavigate();
  const table = useServerTable({ pageSize: 20 });
  const query = useOwnReportsQuery({ ...reportAudit, page: table.page, pageSize: table.pageSize });
  const parsed = useMemo(() => query.data ? linesSchema.safeParse(query.data.data ?? []) : null, [query.data]);
  const rows = parsed?.success ? parsed.data : [];
  const error = query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned reports this app could not read." : null;
  return <ReportsTable of="own" rows={rows} page={table.page} pageSize={table.pageSize} totalRows={pageMeta(query.data, table, rows.length).totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
    loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} error={error} onRetry={() => void query.refetch()} onRowOpen={(row) => void navigate(myReportPath(row.id))}
    emptyTitle="You have not reported anything" emptyDescription="Report an incident when something went wrong, or an observation when you notice something unsafe." />;
}

/** Where everybody reports, does the actions, inspections and audits given to them, and follows what they reported. */
export function MyWorkPage() {
  const [part, setPart] = useTabParam(parts, "actions");
  return <section className="page-fill">
    <EhsHeader title="My EHS work" description="Report what happened or what you noticed, and do what was given to you.">
      <div className="flex flex-wrap gap-2">{([incident, observation] as const).map((kind) => <PermissionGuard key={kind} require={reportKinds[kind].keys.report}>
        <Button asChild size="sm" variant={kind === incident ? "default" : "outline"}><Link to={`${reportKinds[kind].root}/new`}><Plus />Report {reportKinds[kind].an}</Link></Button></PermissionGuard>)}</div>
    </EhsHeader>
    <Tabs value={part} className="min-h-0 flex-1" onValueChange={(value) => { const next = parts.find((item) => item.id === value); if (next) setPart(next.id); }}>
      <TabsList aria-label="My EHS work" className="h-auto max-w-full flex-wrap justify-start">{parts.map((item) => <TabsTrigger key={item.id} value={item.id}>{item.label}</TabsTrigger>)}</TabsList>
      <TabsContent value={part} className="flex min-h-0 flex-col gap-3">{part === "reports" ? <OwnReports /> : part === "certificates" ? <OwnCertificates /> : part === "inspections" || part === "finished-inspections" ? <OwnInspections key={part} finished={part === "finished-inspections"} /> : part === "audits" || part === "finished-audits" ? <OwnAudits key={part} finished={part === "finished-audits"} /> : <OwnActions key={part} finished={part === "finished"} />}</TabsContent>
    </Tabs>
  </section>;
}

import { useMemo, useState } from "react";
import { Plus, Undo2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmActionDialog, TableMenu, TableMenuHeader } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import { Tabs, useTabParam, type TabItem } from "@/shared/detail/tabs";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDate } from "@/shared/format/dates";
import { send } from "@/shared/hr/hr-records";
import { leaveCategoryLabels, leaveStatusLabels } from "@/shared/leave/labels";
import { leaveBalanceApi, myLeaveSchema, requestOwnLeavePermission, type MyLeaveRequest } from "@/shared/leave/leave-balance-api";
import { LeaveFigures, LeaveLines, LeaveYears } from "@/shared/leave/statement-view";
import { PageHeader } from "@/shared/navigation/page-header";
import { DetailPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { RequestLeaveDialog } from "./request-dialog";

const column = dataTableColumns<MyLeaveRequest>();
const base = column.columns([
  column.accessor((row) => row.leaveType ?? leaveCategoryLabels[row.category] ?? "Leave", { id: "type", header: "Leave", cell: ({ getValue }) => <span className="font-medium break-words">{getValue()}</span> }),
  column.accessor("startDate", { header: "From", size: 130, cell: ({ row }) => formatDate(row.original.startDate) }),
  column.accessor("endDate", { header: "To", size: 130, cell: ({ row }) => formatDate(row.original.endDate) }),
  column.accessor("days", { header: "Working days", size: 120 }),
  column.accessor((row) => leaveStatusLabels[row.status] ?? "Unknown", { id: "status", header: "Status", size: 130, cell: ({ getValue }) => <Badge variant="outline">{getValue()}</Badge> }),
]);
/** Pending and sent in again. Anything decided is changed by HR. */
const waiting = (row: MyLeaveRequest) => row.status === 0 || row.status === 5;

function MyRequests({ requests, refreshing }: { requests: MyLeaveRequest[]; refreshing: boolean }) {
  const [cancel] = leaveBalanceApi.useCancelOwnLeaveMutation();
  const asking = usePermissionAction(requestOwnLeavePermission);
  const [ending, setEnding] = useState<MyLeaveRequest | null>(null);
  const columns = useMemo(() => [...base, ...column.columns([column.display({ id: "actions", size: 56, enableHiding: false, header: () => <TableMenuHeader />, cell: ({ row }) => <TableMenu label={`Actions for leave from ${formatDate(row.original.startDate) ?? ""}`}
    items={waiting(row.original) ? [{ id: "cancel", label: "Take back", icon: Undo2, require: requestOwnLeavePermission, destructive: true, onSelect: () => setEnding(row.original) }] : []} /> })])], []);
  return <>
    <ClientDataTable fill={false} label="My leave requests" columns={columns} rows={requests} getRowId={(row) => row.id} refreshing={refreshing} emptyTitle="No leave requests" emptyDescription="Your leave requests and their status appear here." />
    {ending ? <ConfirmActionDialog require={requestOwnLeavePermission} title="Take back this request?" description="Nobody is asked to approve it any more, and the days go back to your balance. You can ask again." confirmLabel="Take back request" busyLabel="Taking back…" onClose={() => setEnding(null)}
      onConfirm={() => send(asking.check, () => cancel(ending.id), "Request taken back")} /> : null}
  </>;
}
const tabs: readonly TabItem<"requests" | "record">[] = [{ id: "requests", label: "My requests" }, { id: "record", label: "How my balance is made up" }];

/** The signed-in person's own leave. The server decides whose it is. */
export function MyLeavePage() {
  const [year, setYear] = useState<number | undefined>();
  const [tab, setTab] = useTabParam(tabs, "requests");
  const [asking, setAsking] = useState(false);
  const query = leaveBalanceApi.useMyLeaveQuery(year === undefined ? {} : { year });
  const parsed = useMemo(() => query.data ? myLeaveSchema.safeParse(query.data) : null, [query.data]);
  const mine = parsed?.success ? parsed.data : null;
  const header = <PageHeader title="My leave" crumbs={[{ label: "My leave" }]} />;
  if (query.isLoading) return <DetailPageSkeleton label="Loading your leave" groups={1} />;
  if (query.error || !mine) return <section className="page-fill">{header}<div role="alert" className="space-y-3"><p>{query.error ? apiErrorMessage(query.error) : "The server returned leave the app could not read."}</p><Button type="button" variant="outline" onClick={() => { void query.refetch(); }}>Retry</Button></div></section>;
  if (!mine.isEmployee || !mine.statement) return <section className="page-fill">{header}<p role="status">Your login is not linked to an employee record, so there is no leave to show. Ask HR to link it.</p></section>;
  return <section className="page-fill"><PageHeader title="My leave" crumbs={[{ label: "My leave" }]} actions={<PermissionGuard require={requestOwnLeavePermission}><Button type="button" size="sm" onClick={() => setAsking(true)}><Plus />Request leave</Button></PermissionGuard>} />
    <LeaveFigures statement={mine.statement} />
    <Tabs label="My leave" tabs={tabs} active={tab} onSelect={setTab}>{tab === "record"
      ? <div className="space-y-3"><LeaveYears statement={mine.statement} onChange={setYear} /><LeaveLines statement={mine.statement} refreshing={query.isFetching} fill={false} /></div>
      : <MyRequests requests={mine.requests} refreshing={query.isFetching} />}</Tabs>
    {asking ? <RequestLeaveDialog onClose={() => setAsking(false)} /> : null}
  </section>;
}

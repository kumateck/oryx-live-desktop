import { useMemo, useState } from "react";
import { Pencil, Undo2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmActionDialog, DropdownButton, TableMenu, TableMenuHeader } from "@/shared/actions";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import { DetailGroup, DetailItem } from "@/shared/detail/detail-list";
import { Tabs, useTabParam, type TabItem } from "@/shared/detail/tabs";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDate, formatDateTime } from "@/shared/format/dates";
import { DetailChangeLines } from "@/shared/hr/detail-change-lines";
import { DetailKind, DetailStatus, detailChangesApi, detailFieldLabels, detailKindLabels, detailStatusLabels, myDetailsSchema, ownDetailsPermissions as keys, type DetailChange, type MyDetails } from "@/shared/hr/detail-changes-api";
import { send } from "@/shared/hr/hr-records";
import { PageHeader } from "@/shared/navigation/page-header";
import { DetailPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { ChangeDialog } from "./change-dialog";

const kinds = [DetailKind.Personal, DetailKind.Bank, DetailKind.Identity] as const;
const tabs: readonly TabItem<"details" | "requests">[] = [{ id: "details", label: "On record" }, { id: "requests", label: "My requests" }];
const column = dataTableColumns<DetailChange>();
const columnsFor = (withdraw: (row: DetailChange) => void) => column.columns([
  column.accessor((row) => detailKindLabels[row.kind], { id: "kind", header: "Request", size: 190, cell: ({ row }) => <span className="break-words"><span className="font-medium">{detailKindLabels[row.original.kind]}</span><span className="block text-muted-foreground">{formatDateTime(row.original.requestedAt)}</span></span> }),
  column.display({ id: "changes", header: "Changes", size: 340, cell: ({ row }) => <DetailChangeLines change={row.original} /> }),
  column.accessor((row) => detailStatusLabels[row.status], { id: "status", header: "Status", size: 220, cell: ({ row }) => <span className="break-words"><Badge variant={row.original.status === DetailStatus.Waiting ? "secondary" : "outline"}>{detailStatusLabels[row.original.status]}</Badge>
    {row.original.decidedAt && row.original.status !== DetailStatus.Withdrawn ? <span className="block text-muted-foreground">{[row.original.decidedBy, formatDate(row.original.decidedAt)].filter(Boolean).join(", ")}</span> : null}
    {row.original.decisionNote ? <span className="block">{row.original.decisionNote}</span> : null}</span> }),
  column.display({ id: "actions", size: 56, enableHiding: false, header: () => <TableMenuHeader />, cell: ({ row }) => <TableMenu label={`Actions for ${detailKindLabels[row.original.kind].toLowerCase()}`}
    items={row.original.status === DetailStatus.Waiting ? [{ id: "withdraw", label: "Take back", icon: Undo2, destructive: true, require: keys.ask, onSelect: () => withdraw(row.original) }] : []} /> }),
]);

function Requests({ rows, refreshing }: { rows: DetailChange[]; refreshing: boolean }) {
  const [withdraw] = detailChangesApi.useWithdrawDetailChangeMutation();
  const permission = usePermissionAction(keys.ask);
  const [ending, setEnding] = useState<DetailChange | null>(null);
  const columns = useMemo(() => columnsFor(setEnding), []);
  return <><ClientDataTable fill={false} label="My requests" columns={columns} rows={rows} getRowId={(row) => row.id} refreshing={refreshing} emptyTitle="No requests" emptyDescription="What you ask HR to change appears here, with the answer." />
    {ending ? <ConfirmActionDialog require={keys.ask} title="Take back this request?" description="Your record stays as it is. You can ask again." confirmLabel="Take back request" busyLabel="Taking back…" onClose={() => setEnding(null)}
      onConfirm={() => send(permission.check, () => withdraw(ending.id), "Request taken back")} /> : null}</>;
}
function Record({ mine }: { mine: MyDetails }) {
  const group = (kind: DetailKind) => <DetailGroup title={detailKindLabels[kind]}>
    {mine.values.filter((row) => row.kind === kind).map((row) => <DetailItem key={row.field} label={detailFieldLabels[row.field]} value={row.value} />)}
  </DetailGroup>;
  return <div className="grid items-start gap-4 lg:grid-cols-2">{group(DetailKind.Personal)}<div className="space-y-4">{group(DetailKind.Bank)}{group(DetailKind.Identity)}</div></div>;
}

/** The signed-in person's own record and what they asked to change. The server decides whose it is. */
export function MyDetailsPage() {
  const [tab, setTab] = useTabParam(tabs, "details");
  const [asking, setAsking] = useState<DetailKind | null>(null);
  const query = detailChangesApi.useMyDetailsQuery();
  const parsed = useMemo(() => query.data ? myDetailsSchema.safeParse(query.data) : null, [query.data]);
  const mine = parsed?.success ? parsed.data : null;
  const crumbs = [{ label: "My details" }];
  if (query.isLoading) return <DetailPageSkeleton label="Loading your details" groups={3} />;
  if (query.error || !mine) return <section className="page-fill"><PageHeader title="My details" crumbs={crumbs} /><div role="alert" className="space-y-3"><p>{query.error ? apiErrorMessage(query.error) : "The server returned details the app could not read."}</p><Button type="button" variant="outline" onClick={() => { void query.refetch(); }}>Retry</Button></div></section>;
  if (!mine.isEmployee) return <section className="page-fill"><PageHeader title="My details" crumbs={crumbs} /><p role="status">Your login is not linked to an employee record, so there are no details to show. Ask HR to link it.</p></section>;
  const stopped = (kind: DetailKind) => mine.requests.some((row) => row.kind === kind && row.status === DetailStatus.Waiting) ? "A request is already waiting"
    : kind === DetailKind.Bank && !mine.hasPay ? "HR has not set up your pay yet" : null;
  return <section className="page-fill">
    <PageHeader title="My details" crumbs={crumbs} actions={<DropdownButton label="Ask for a change" icon={Pencil} variant="default" items={kinds.map((kind) => {
      const reason = stopped(kind);
      return { id: String(kind), label: detailKindLabels[kind], require: keys.ask, onSelect: () => setAsking(kind), ...(reason ? { disabled: true, disabledReason: reason } : {}) };
    })} />} />
    <p className="text-sm text-muted-foreground">{[mine.name, mine.staffNumber].filter(Boolean).join(" · ")}</p>
    <Tabs label="My details" tabs={tabs} active={tab} onSelect={setTab}>{tab === "requests" ? <Requests rows={mine.requests} refreshing={query.isFetching} /> : <Record mine={mine} />}</Tabs>
    {asking === null ? null : <ChangeDialog mine={mine} kind={asking} onClose={() => setAsking(null)} />}
  </section>;
}

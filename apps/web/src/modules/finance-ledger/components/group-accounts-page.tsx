import { useMemo, useState } from "react";
import { Pencil, Plus } from "lucide-react";
import { useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { TableMenu } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import { useGroupAccountsQuery } from "../api/group-api";
import { useRead } from "../hooks/use-read";
import { groupAccountSchema, type FinanceGroup, type GroupAccount } from "../lib/groups";
import { groupLabel, ledgerAudit, ledgerKeys, typeLabel } from "../lib/ledger";
import { GroupAccountDialog } from "./group-account-dialog";
import { GroupFrame } from "./group-frame";
import { GroupMatches } from "./group-matches";
import { ProblemNote } from "./ledger-frame";
import { ViewButtons } from "./view-buttons";

const views = [{ view: "accounts", label: "Group accounts" }, { view: "matches", label: "Match a company" }] as const;
const column = dataTableColumns<GroupAccount>();

function Accounts({ group }: { group: FinanceGroup }) {
  const [params] = useSearchParams(); const [editing, setEditing] = useState<GroupAccount | null>(null); const matching = params.get("view") === "matches";
  const query = useGroupAccountsQuery({ ...ledgerAudit.groupAccounts, groupId: group.id }, { refetchOnMountOrArgChange: true }); const { data, problem } = useRead(query, groupAccountSchema.array(), "The group accounts could not be read.");
  const columns = useMemo(() => column.columns([
    column.accessor("number", { header: "Number", size: 100 }), column.accessor("name", { header: "Name", size: 330 }), column.accessor((item) => typeLabel(item.type), { id: "type", header: "Type", size: 120 }), column.accessor((item) => groupLabel(item.place), { id: "place", header: "Place in the statements", size: 220 }),
    column.display({ id: "actions", header: "", size: 50, cell: ({ row: { original: item } }) => <TableMenu label={`Actions for ${item.number} ${item.name}`} items={[{ id: "edit", label: "Edit", icon: Pencil, require: ledgerKeys.editGroupAccount, onSelect: () => setEditing(item) }]} /> }),
  ]), []);
  return <><ViewButtons label="Show" views={views} current={matching ? "matches" : "accounts"} />
    {matching ? problem ? <ProblemNote message={problem} onRetry={() => void query.refetch()} /> : <GroupMatches group={group} accounts={data ?? []} />
      : <ClientDataTable label="Group accounts" columns={columns} rows={data ?? []} getRowId={(row) => row.id} loading={query.isLoading} error={problem} onRetry={() => void query.refetch()} initialPageSize={50} emptyTitle="No group accounts yet" />}
    {editing ? <GroupAccountDialog group={group} account={editing} onClose={() => setEditing(null)} /> : null}</>;
}

/** The accounts of the combined statements, and which accounts of each company belong to them. */
export function GroupAccountsPage() {
  const [adding, setAdding] = useState(false);
  return <GroupFrame title="Group accounts" description="Every account a company uses belongs to one group account of the same type. One without a match stops the combined figures."
    action={() => <PermissionGuard require={ledgerKeys.createGroupAccount}><Button size="sm" onClick={() => setAdding(true)}><Plus />New group account</Button></PermissionGuard>}>
    {(group) => <><Accounts key={group.id} group={group} />{adding ? <GroupAccountDialog group={group} account={null} onClose={() => setAdding(false)} /> : null}</>}
  </GroupFrame>;
}

import { useMemo, useState } from "react";
import { Building2, Pencil, Percent, Plus, Trash2, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmActionDialog, DropdownButton } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import { TableMenu } from "@/shared/actions";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatMoney } from "@/shared/procurement/price";
import { useApproveOwnershipMutation, useDeletePracticeGroupMutation, useRejectOwnershipMutation } from "../api/group-api";
import { changeTitle, shareText, type FinanceGroup, type GroupMember, type OwnershipChange } from "../lib/groups";
import { currencyName, decision, ledgerAudit, ledgerDate, ledgerKeys } from "../lib/ledger";
import { AddCompanyDialog, GroupDialog, GroupNameDialog } from "./group-dialogs";
import { GroupFrame } from "./group-frame";
import { GroupPeopleDialog } from "./group-people-dialog";
import { OwnershipDialog } from "./ownership-dialog";
import { twoLines } from "./paged-table";
import { DecisionDialog, DecisionState, decisionItems, type Step } from "./setup-decision";

type MemberRow = GroupMember & { id: string };
type ChangeRow = OwnershipChange & { company: string; isParent: boolean };
const member = dataTableColumns<MemberRow>(); const change = dataTableColumns<ChangeRow>();
const keys = { approve: ledgerKeys.approveOwnership, reject: ledgerKeys.rejectOwnership };

function Members({ group }: { group: FinanceGroup }) {
  const columns = useMemo(() => member.columns([
    member.accessor("name", { header: "Company", size: 300, cell: ({ row: { original: item } }) => twoLines(<span className={item.companyId ? "font-medium" : "text-muted-foreground"}>{item.name}</span>, item.isParent ? "The parent" : null) }),
    member.accessor((item) => item.share ?? -1, { id: "share", header: "Share of the group", size: 150, cell: ({ row: { original: item } }) => item.companyId ? shareText(item.share) : "–" }),
    member.accessor((item) => item.ledgerCurrency ? currencyName(item.ledgerCurrency) : "", { id: "currency", header: "Books kept in", size: 170, cell: ({ row: { original: item } }) => item.ledgerCurrency ? currencyName(item.ledgerCurrency) : "–" }),
    member.accessor("unmatchedAccounts", { header: "Accounts without a group account", size: 220, cell: ({ row: { original: item } }) => item.companyId ? item.unmatchedAccounts || "None" : "–" }),
  ]), []);
  return <ClientDataTable label="Companies of the group" columns={columns} rows={group.companies.map((item, index) => ({ ...item, id: item.companyId ?? `hidden-${index}` }))} getRowId={(row) => row.id} loading={false} error={null} emptyTitle="No companies" />;
}

function Changes({ group }: { group: FinanceGroup }) {
  const me = useCurrentUser(); const [deciding, setDeciding] = useState<{ row: ChangeRow; step: Step } | null>(null);
  const [approve] = useApproveOwnershipMutation(); const [reject] = useRejectOwnershipMutation();
  const rows = useMemo(() => group.companies.flatMap((item) => item.changes.map((row) => ({ ...row, company: item.name, isParent: item.isParent }))).sort((one, two) => two.date.localeCompare(one.date)), [group.companies]);
  const symbol = group.companies.find((item) => item.isParent)?.ledgerCurrency?.symbol ?? null;
  const columns = useMemo(() => change.columns([
    change.accessor("date", { header: "From", size: 95, cell: ({ row }) => ledgerDate(row.original.date) }),
    change.accessor("company", { header: "Company", size: 240, cell: ({ row: { original: item } }) => twoLines(item.company, item.reason) }),
    change.accessor("share", { header: "Share", size: 90, cell: ({ row }) => shareText(row.original.share) }),
    change.accessor("price", { header: "Paid or received", size: 150, cell: ({ row: { original: item } }) => item.isParent ? "–" : twoLines(formatMoney(item.price, symbol), item.postInBooks ? "Posted by ORYX" : "Already in the books") }),
    change.accessor("status", { header: "Status", size: 190, cell: ({ row }) => <DecisionState row={row.original} me={me?.id} /> }),
    change.display({ id: "actions", header: "", size: 50, cell: ({ row: { original: item } }) => item.status === decision.waiting ? <TableMenu label={`Actions for ${item.company}, ${changeTitle(item)}`} items={decisionItems(item, me?.id, keys, (step) => setDeciding({ row: item, step }))} /> : null }),
  ]), [me?.id, symbol]);
  const save = async (row: ChangeRow, reason: string | null) => {
    const base = { ...ledgerAudit.groups, groupId: group.id, id: row.id };
    const result = reason === null ? await approve(base) : await reject({ ...base, domainEntitiesFinanceLedgerFinanceDecisionRequest: { reason } });
    return "error" in result && result.error ? apiErrorMessage(result.error) : null;
  };
  return <><ClientDataTable label="Shares" columns={columns} rows={rows} getRowId={(row) => row.id} loading={false} error={null} emptyTitle="No shares yet" />
    {deciding ? <DecisionDialog step={deciding.step} title={`${deciding.row.company}: ${changeTitle(deciding.row)}`} keys={keys} rejected="No figure changes. It can be entered again." onClose={() => setDeciding(null)} save={(reason) => save(deciding.row, reason)}
      what={`${deciding.row.postInBooks ? `ORYX posts ${formatMoney(deciding.row.price, symbol)} in the books of the parent at once. ` : ""}An approved share never changes, so earlier reports stay the same.`} /> : null}</>;
}

type Open = "company" | "share" | "name" | "people" | "remove";
function Manage({ group, open }: { group: FinanceGroup; open: (what: Open) => void }) {
  return <><DropdownButton label="Manage group" size="sm" variant="outline" items={[
    { id: "company", label: "Add a company", icon: Building2, require: ledgerKeys.addGroupCompany, onSelect: () => open("company") }, { id: "people", label: "People with access", icon: UserPlus, require: ledgerKeys.assignGroupPeople, onSelect: () => open("people") },
    { id: "name", label: "Change the name", icon: Pencil, require: ledgerKeys.editGroup, onSelect: () => open("name") }, ...(group.practice ? [{ id: "remove", label: "Remove practice group", icon: Trash2, destructive: true, require: ledgerKeys.deletePracticeGroup, onSelect: () => open("remove") }] : [])]} />
    <PermissionGuard require={ledgerKeys.createOwnership}><Button size="sm" onClick={() => open("share")}><Percent />New share</Button></PermissionGuard></>;
}

/** The companies of a group and the shares it owns, with their dates. */
export function GroupsPage() {
  const [creating, setCreating] = useState(false); const [open, setOpen] = useState<Open | null>(null); const [remove] = useDeletePracticeGroupMutation(); const close = () => setOpen(null);
  return <><GroupFrame title="Group companies" description="A parent and the companies it controls. Each keeps its own books; the group only reads them." action={(group) => <Manage group={group} open={setOpen} />}
    none={<PermissionGuard require={ledgerKeys.createGroup}><Button size="sm" variant="outline" onClick={() => setCreating(true)}><Plus />New group</Button></PermissionGuard>}>
    {(group) => <div className="min-h-0 flex-1 space-y-4 overflow-y-auto"><Members group={group} /><h2 className="font-semibold">Shares by date</h2><Changes group={group} />
      {open === "company" ? <AddCompanyDialog group={group} onClose={close} /> : open === "share" ? <OwnershipDialog group={group} onClose={close} /> : open === "name" ? <GroupNameDialog group={group} onClose={close} /> : open === "people" ? <GroupPeopleDialog group={group} onClose={close} />
        : open === "remove" ? <ConfirmActionDialog title={`Remove ${group.name}?`} description="Its dealings, shares, rates, entries and saved versions are deleted. The entries in the companies stay until each company is reset. This cannot be undone." confirmLabel="Remove" busyLabel="Removing…" destructive
          require={ledgerKeys.deletePracticeGroup} onClose={close} onConfirm={async () => { const result = await remove({ ...ledgerAudit.groups, groupId: group.id }); if ("error" in result && result.error) return apiErrorMessage(result.error); toast.success("Group removed"); return null; }} /> : null}</div>}
  </GroupFrame>{creating ? <GroupDialog onClose={() => setCreating(false)} /> : null}</>;
}

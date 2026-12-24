import { useMemo, useState } from "react";
import { Eye, Plus } from "lucide-react";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { TableMenu } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { dataTableColumns, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatMoney } from "@/shared/procurement/price";
import { useApproveGroupEntryMutation, useGroupEntriesQuery, useRejectGroupEntryMutation } from "../api/group-api";
import { newGroupEntryAccess } from "../lib/access";
import { groupEntrySchema, groupPath, type FinanceGroup, type GroupEntry } from "../lib/groups";
import { ledgerAudit, ledgerDate, ledgerKeys } from "../lib/ledger";
import { GroupEntryDialog } from "./group-entry-dialog";
import { GroupFrame } from "./group-frame";
import { PagedTable, rightCell, rightHead, twoLines } from "./paged-table";
import { DecisionDialog, DecisionState, decisionItems, type Step } from "./setup-decision";

const column = dataTableColumns<GroupEntry>(); const keys = { approve: ledgerKeys.approveGroupEntry, reject: ledgerKeys.rejectGroupEntry };
const title = (entry: GroupEntry) => entry.number ? `Group entry ${entry.number}` : `Group entry of ${ledgerDate(entry.date)}`;

function Entries({ group }: { group: FinanceGroup }) {
  const me = useCurrentUser(); const table = useServerTable({ pageSize: 20, resetKey: group.id }); const [shown, setShown] = useState<GroupEntry | null>(null); const [deciding, setDeciding] = useState<{ entry: GroupEntry; step: Step } | null>(null);
  const query = useGroupEntriesQuery({ ...ledgerAudit.groupEntries, groupId: group.id, page: table.page, pageSize: table.pageSize }, { refetchOnMountOrArgChange: true }); const [approve] = useApproveGroupEntryMutation(); const [reject] = useRejectGroupEntryMutation();
  const columns = useMemo(() => column.columns([
    column.accessor((entry) => entry.number ?? 0, { id: "number", header: "Number", size: 80, cell: ({ row }) => row.original.number ?? "–" }), column.accessor("date", { header: "Date", size: 100, cell: ({ row }) => ledgerDate(row.original.date) }),
    column.accessor("reason", { header: "What it is for", size: 305, cell: ({ row: { original: entry } }) => twoLines(entry.reason, entry.company ? `Changes the result of ${entry.company}` : null) }), column.accessor("total", { header: rightHead("Total"), size: 130, cell: ({ row }) => rightCell(formatMoney(row.original.total, group.currency.symbol)) }),
    column.accessor("status", { header: "Status", size: 190, cell: ({ row }) => <DecisionState row={row.original} me={me?.id} /> }),
    column.display({ id: "actions", header: "", size: 50, cell: ({ row: { original: entry } }) => <TableMenu label={`Actions for ${title(entry)}`} items={[{ id: "open", label: "Show the lines", icon: Eye, require: ledgerKeys.viewGroupEntries, onSelect: () => setShown(entry) }, ...decisionItems(entry, me?.id, keys, (step) => setDeciding({ entry, step }))]} /> }),
  ]), [group.currency.symbol, me?.id]);
  const save = async (entry: GroupEntry, reason: string | null) => {
    const base = { ...ledgerAudit.groupEntries, groupId: group.id, id: entry.id }; const result = reason === null ? await approve(base) : await reject({ ...base, domainEntitiesFinanceLedgerFinanceDecisionRequest: { reason } });
    return "error" in result && result.error ? apiErrorMessage(result.error) : null;
  };
  return <><PagedTable label="Group entries" query={query} schema={groupEntrySchema} table={table} columns={columns} unread="The group entries could not be read." empty="No group entries yet" onRowOpen={setShown} />
    {shown ? <GroupEntryDialog group={group} entry={shown} title={title(shown)} onClose={() => setShown(null)} /> : null}
    {deciding ? <DecisionDialog step={deciding.step} title={title(deciding.entry)} what={`${deciding.entry.reason}. Combined statements use it from ${ledgerDate(deciding.entry.date)} on. It cannot change afterwards; correct it with another entry.`} rejected="It changes no figure." keys={keys} save={(reason) => save(deciding.entry, reason)} onClose={() => setDeciding(null)} /> : null}</>;
}

/** The group's own book. No company's books change. */
export function GroupEntriesPage() {
  return <GroupFrame title="Group entries" description="Entries in the own book of the group, such as a fair value or another accounting rule. The books of the companies stay as they are."
    action={(group) => <PermissionGuard require={newGroupEntryAccess}><Button size="sm" asChild><Link to={groupPath("group-entries/new", group.id)}><Plus />New group entry</Link></Button></PermissionGuard>}>{(group) => <Entries key={group.id} group={group} />}</GroupFrame>;
}

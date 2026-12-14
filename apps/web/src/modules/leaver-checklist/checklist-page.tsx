import { useMemo, useState } from "react";
import { ArrowUp, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { SettingsHeader } from "@/modules/settings-support/ui";
import { ConfirmActionDialog, TableMenu, TableMenuHeader } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { send } from "@/shared/hr/hr-records";
import { checklistPermissions as keys, checklistSchema, leaversApi, type LeaverChecklist } from "@/shared/hr/leavers-api";
import { ChecklistLineDialog } from "./line-dialog";

type Line = LeaverChecklist["items"][number] & { position: number };
const column = dataTableColumns<Line>();
const sent = (items: LeaverChecklist["items"]) => items.map(({ name, departmentId }) => ({ name, departmentId }));

/** What everyone who leaves must hand back or have signed off. */
export function LeaverChecklistPage() {
  const query = leaversApi.useLeaverChecklistQuery();
  const [save] = leaversApi.useSaveLeaverChecklistMutation();
  const managing = usePermissionAction(keys.manage);
  const parsed = useMemo(() => query.data ? checklistSchema.safeParse(query.data) : null, [query.data]);
  const checklist = parsed?.success ? parsed.data : null;
  const rows = useMemo<Line[]>(() => (checklist?.items ?? []).map((item, index) => ({ ...item, position: index + 1 })), [checklist]);
  const [editing, setEditing] = useState<number | "new" | null>(null);
  const [removing, setRemoving] = useState<Line | null>(null);
  const columns = useMemo(() => column.columns([
    column.accessor("position", { header: "Order", size: 80 }), column.accessor("name", { header: "To return or sign off", cell: ({ row }) => <span className="font-medium break-words">{row.original.name}</span> }),
    column.accessor((row) => row.department ?? "Human resources", { id: "department", header: "Signed off by", size: 220 }),
    column.display({ id: "actions", size: 56, enableHiding: false, header: () => <TableMenuHeader />, cell: ({ row }) => <TableMenu label={`Actions for ${row.original.name}`} items={[
      { id: "edit", label: "Edit", icon: Pencil, require: keys.manage, onSelect: () => setEditing(row.original.position - 1) },
      ...(row.original.position > 1 ? [{ id: "up", label: "Move up", icon: ArrowUp, require: keys.manage, onSelect: () => {
        const at = row.original.position - 1, items = sent(checklist?.items ?? []), [line] = items.splice(at, 1);
        if (line) items.splice(at - 1, 0, line);
        void send(managing.check, () => save(items), "Line moved").then((failure) => { if (failure) toast.error(failure); });
      } }] : []),
      { id: "remove", label: "Remove", icon: Trash2, require: keys.manage, destructive: true, separated: true, onSelect: () => setRemoving(row.original) }]} /> }),
  ]), [checklist, managing.check, save]);
  return <section className="page-fill">
    <SettingsHeader title="Leaver checklist" description="What everyone who leaves must hand back or have signed off, and by which department.">
      {checklist ? <PermissionGuard require={keys.manage}><Button type="button" size="sm" onClick={() => setEditing("new")}><Plus />Add line</Button></PermissionGuard> : null}</SettingsHeader>
    <ClientDataTable label="Leaver checklist" columns={columns} rows={rows} getRowId={(row) => `${row.position}-${row.name}`} loading={query.isLoading} refreshing={query.isFetching && !query.isLoading}
      error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned a checklist the app could not read." : null} onRetry={() => { void query.refetch(); }}
      emptyTitle="The checklist is empty" emptyDescription="Add what people must return, such as keys and a laptop." />
    {editing !== null && checklist ? <ChecklistLineDialog checklist={checklist} index={editing === "new" ? null : editing} onClose={() => setEditing(null)} /> : null}
    {removing && checklist ? <ConfirmActionDialog require={keys.manage} title={`Remove "${removing.name}"?`} description="People who are already leaving keep the checklist they started with." confirmLabel="Remove line" busyLabel="Removing…" onClose={() => setRemoving(null)}
      onConfirm={() => send(managing.check, () => save(sent(checklist.items.filter((_, index) => index !== removing.position - 1))), "Line removed")} /> : null}
  </section>;
}

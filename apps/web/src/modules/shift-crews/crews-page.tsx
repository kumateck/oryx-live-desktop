import { useMemo, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { SettingsHeader } from "@/modules/settings-support/ui";
import { ConfirmActionDialog, TableMenu, TableMenuHeader } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { crewApi, crewPermissions, crewsSchema, type ShiftCrew } from "@/shared/shifts/crew-api";
import { CrewDialog } from "./crew-dialog";

const column = dataTableColumns<ShiftCrew>();
const none: ShiftCrew[] = [];

export function ShiftCrewsPage() {
  const query = crewApi.useShiftCrewsQuery({});
  const [remove] = crewApi.useDeleteShiftCrewMutation();
  const removal = usePermissionAction(crewPermissions.remove);
  const parsed = useMemo(() => query.data ? crewsSchema.safeParse(query.data) : null, [query.data]);
  const [editing, setEditing] = useState<ShiftCrew | "new" | null>(null);
  const [removing, setRemoving] = useState<ShiftCrew | null>(null);
  const columns = useMemo(() => column.columns([
    column.accessor("name", { header: "Crew", size: 180, cell: ({ row }) => <span className="font-medium">{row.original.name}</span> }),
    column.accessor("departmentName", { header: "Department", size: 200 }),
    column.accessor((row) => row.members.length, { id: "count", header: "People", size: 100 }),
    column.accessor((row) => row.members.map((member) => member.name).join(", "), { id: "members", header: "Who is in it", cell: ({ row }) => {
      const out = row.original.members.filter((member) => !member.canBeRostered);
      return <span className="break-words">{row.original.members.map((member) => member.name).join(", ") || "Nobody yet"}
        {out.length ? <span className="block text-destructive">No longer active in this department: {out.map((member) => member.name).join(", ")}</span> : null}</span>;
    } }),
    column.display({ id: "actions", size: 56, enableHiding: false, header: () => <TableMenuHeader />, cell: ({ row }) => <TableMenu label={`Actions for ${row.original.name}`} items={[
      { id: "edit", label: "Edit", icon: Pencil, require: crewPermissions.edit, onSelect: () => setEditing(row.original) },
      { id: "remove", label: "Delete", icon: Trash2, require: crewPermissions.remove, destructive: true, separated: true, onSelect: () => setRemoving(row.original) }]} /> }),
  ]), []);
  return <section className="page-fill">
    <SettingsHeader title="Shift crews" description="People who work the same shifts. Roster whole crews from a shift calendar.">
      <PermissionGuard require={crewPermissions.add}><Button type="button" size="sm" onClick={() => setEditing("new")}><Plus />Add crew</Button></PermissionGuard></SettingsHeader>
    <ClientDataTable label="Shift crews" columns={columns} rows={parsed?.success ? parsed.data : none} getRowId={(row) => row.id} loading={query.isLoading} refreshing={query.isFetching && !query.isLoading}
      error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned crews the app could not read." : null} onRetry={() => { void query.refetch(); }}
      emptyTitle="No shift crews" emptyDescription="Add a crew for each group that changes shifts together, such as A, B and C." />
    {editing ? <CrewDialog item={editing === "new" ? null : editing} onClose={() => setEditing(null)} /> : null}
    {removing ? <ConfirmActionDialog require={crewPermissions.remove} title={`Delete ${removing.name}?`} description="The people in it can join another crew. Shifts already rostered stay as they are."
      confirmLabel="Delete crew" busyLabel="Deleting…" onClose={() => setRemoving(null)} onConfirm={async () => {
        const denied = removal.check();
        if (denied) return denied;
        const result = await remove(removing.id);
        if ("error" in result) return apiErrorMessage(result.error);
        toast.success("Shift crew deleted");
        return null;
      }} /> : null}
  </section>;
}

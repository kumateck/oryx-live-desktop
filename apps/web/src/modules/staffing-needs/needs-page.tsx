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
import { staffingNeedsSchema, staffingPermissions, trainingApi, type StaffingNeed } from "@/shared/training/training-api";
import { StaffingNeedDialog } from "./need-dialog";

const column = dataTableColumns<StaffingNeed>();
const none: StaffingNeed[] = [];
const shiftOf = (need: StaffingNeed) => need.shiftName ?? "Every shift";

export function StaffingNeedsPage() {
  const query = trainingApi.useStaffingNeedsQuery();
  const [remove] = trainingApi.useDeleteStaffingNeedMutation();
  const removal = usePermissionAction(staffingPermissions.remove);
  const parsed = useMemo(() => query.data ? staffingNeedsSchema.safeParse(query.data) : null, [query.data]);
  const [editing, setEditing] = useState<StaffingNeed | "new" | null>(null);
  const [removing, setRemoving] = useState<StaffingNeed | null>(null);
  const columns = useMemo(() => column.columns([
    column.accessor("departmentName", { header: "Department" }),
    column.accessor("lineName", { header: "Line or room", cell: ({ row }) => <span className="font-medium break-words">{row.original.lineName}</span> }),
    column.accessor(shiftOf, { id: "shift", header: "Shift" }),
    column.accessor("minimumPeople", { header: "Smallest team", size: 130 }),
    column.accessor("minimumSupervisors", { header: "Supervisors", size: 120 }),
    column.accessor((row) => row.skills.map((skill) => `${skill.minimumPeople} × ${skill.skillName}`).join(", ") || "None", { id: "skills", header: "Skills" }),
    column.display({ id: "actions", size: 56, enableHiding: false, header: () => <TableMenuHeader />, cell: ({ row }) => <TableMenu label={`Actions for ${row.original.lineName}, ${shiftOf(row.original)}`} items={[
      { id: "edit", label: "Edit", icon: Pencil, require: staffingPermissions.edit, onSelect: () => setEditing(row.original) },
      { id: "remove", label: "Delete", icon: Trash2, require: staffingPermissions.remove, destructive: true, separated: true, onSelect: () => setRemoving(row.original) }]} /> }),
  ]), []);
  return <section className="page-fill">
    <SettingsHeader title="Staffing needs" description="The fewest people, supervisors and skills each line needs. Rosters show the days that fall short.">
      <PermissionGuard require={staffingPermissions.add}><Button type="button" size="sm" onClick={() => setEditing("new")}><Plus />Add need</Button></PermissionGuard></SettingsHeader>
    <ClientDataTable label="Staffing needs" columns={columns} rows={parsed?.success ? parsed.data : none} getRowId={(row) => row.id} loading={query.isLoading} refreshing={query.isFetching && !query.isLoading}
      error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned staffing needs the app could not read." : null} onRetry={() => { void query.refetch(); }}
      emptyTitle="No staffing needs" emptyDescription="Rosters are not checked for team size until a need is added." />
    {editing ? <StaffingNeedDialog item={editing === "new" ? null : editing} onClose={() => setEditing(null)} /> : null}
    {removing ? <ConfirmActionDialog require={staffingPermissions.remove} title={`Delete the need for ${removing.lineName}, ${shiftOf(removing).toLowerCase()}?`} description="Rosters stop being checked against it."
      confirmLabel="Delete need" busyLabel="Deleting…" onClose={() => setRemoving(null)} onConfirm={async () => {
        const denied = removal.check();
        if (denied) return denied;
        const result = await remove(removing.id);
        if ("error" in result) return apiErrorMessage(result.error);
        toast.success("Staffing need deleted");
        return null;
      }} /> : null}
  </section>;
}

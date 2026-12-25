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
import { skillPermissions, skillsSchema, trainingApi, type Skill } from "@/shared/training/training-api";
import { SkillDialog } from "./skill-dialog";

const column = dataTableColumns<Skill>();
const none: Skill[] = [];
const lasts = (skill: Skill) => skill.validMonths === null ? "Does not run out" : `${skill.validMonths} ${skill.validMonths === 1 ? "month" : "months"}`;

export function SkillsPage() {
  const query = trainingApi.useSkillsQuery();
  const [remove] = trainingApi.useDeleteSkillMutation();
  const removal = usePermissionAction(skillPermissions.remove);
  const parsed = useMemo(() => query.data ? skillsSchema.safeParse(query.data) : null, [query.data]);
  const [editing, setEditing] = useState<Skill | "new" | null>(null);
  const [removing, setRemoving] = useState<Skill | null>(null);
  const columns = useMemo(() => column.columns([
    column.accessor("name", { header: "Skill", size: 220, cell: ({ row }) => <span className="break-words"><span className="font-medium">{row.original.name}</span>
      {row.original.isSupervisory ? <span className="block text-muted-foreground">Counts as a supervisor</span> : null}
      {row.original.isSafetyCertificate ? <span className="block text-muted-foreground">Safety certificate</span> : null}</span> }),
    column.accessor((row) => row.operations.map((item) => item.name).join(", ") || "None", { id: "steps", header: "Batch steps that need it" }),
    column.accessor(lasts, { id: "lasts", header: "Training lasts", size: 150 }),
    column.accessor("peopleTrained", { header: "People trained", size: 130 }),
    column.display({ id: "actions", size: 56, enableHiding: false, header: () => <TableMenuHeader />, cell: ({ row }) => <TableMenu label={`Actions for ${row.original.name}`} items={[
      { id: "edit", label: "Edit", icon: Pencil, require: skillPermissions.edit, onSelect: () => setEditing(row.original) },
      { id: "remove", label: "Delete", icon: Trash2, require: skillPermissions.remove, destructive: true, separated: true, onSelect: () => setRemoving(row.original) }]} /> }),
  ]), []);
  return <section className="page-fill">
    <SettingsHeader title="Skills" description="What people must be trained in, and the batch steps that need it.">
      <PermissionGuard require={skillPermissions.add}><Button type="button" size="sm" onClick={() => setEditing("new")}><Plus />Add skill</Button></PermissionGuard></SettingsHeader>
    <ClientDataTable label="Skills" columns={columns} rows={parsed?.success ? parsed.data : none} getRowId={(row) => row.id} loading={query.isLoading} refreshing={query.isFetching && !query.isLoading}
      error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned skills the app could not read." : null} onRetry={() => { void query.refetch(); }}
      emptyTitle="No skills" emptyDescription="Add a skill for each machine, room or task that needs trained people." />
    {editing ? <SkillDialog item={editing === "new" ? null : editing} onClose={() => setEditing(null)} /> : null}
    {removing ? <ConfirmActionDialog require={skillPermissions.remove} title={`Delete ${removing.name}?`} description="A skill with training records or a staffing need cannot be deleted."
      confirmLabel="Delete skill" busyLabel="Deleting…" onClose={() => setRemoving(null)} onConfirm={async () => {
        const denied = removal.check();
        if (denied) return denied;
        const result = await remove(removing.id);
        if ("error" in result) return apiErrorMessage(result.error);
        toast.success("Skill deleted");
        return null;
      }} /> : null}
  </section>;
}

import { useMemo, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SettingsHeader } from "@/modules/settings-support/ui";
import { ConfirmActionDialog, TableMenu, TableMenuHeader } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { send } from "@/shared/hr/hr-records";
import { medicalChecksApi, medicalTypePermissions as keys, medicalTypesSchema, type MedicalCheckType } from "@/shared/hr/medical-checks-api";
import { CheckTypeDialog } from "./type-dialog";

const column = dataTableColumns<MedicalCheckType>();
const none: MedicalCheckType[] = [];
const repeats = (row: MedicalCheckType) => row.repeatMonths === null ? "Done once" : row.repeatMonths === 1 ? "Every month" : `Every ${row.repeatMonths} months`;

export function MedicalCheckTypesPage() {
  const query = medicalChecksApi.useMedicalCheckTypesQuery();
  const [remove] = medicalChecksApi.useDeleteMedicalCheckTypeMutation();
  const removal = usePermissionAction(keys.remove);
  const parsed = useMemo(() => query.data ? medicalTypesSchema.safeParse(query.data) : null, [query.data]);
  const data = parsed?.success ? parsed.data : null;
  const [editing, setEditing] = useState<MedicalCheckType | "new" | null>(null);
  const [removing, setRemoving] = useState<MedicalCheckType | null>(null);
  const columns = useMemo(() => column.columns([
    column.accessor("name", { header: "Check", cell: ({ row }) => <span className="break-words"><span className="font-medium">{row.original.name}</span>{row.original.description ? <span className="block text-muted-foreground">{row.original.description}</span> : null}</span> }),
    column.accessor((row) => row.forEveryone ? "Everyone" : row.departments.map((item) => item.name).join(", "), { id: "who", header: "Who needs it" }),
    column.accessor(repeats, { id: "repeats", header: "Repeats", size: 150 }),
    column.accessor((row) => `${row.reminderDays} days before`, { id: "reminder", header: "Reminder", size: 150 }),
    column.accessor((row) => row.isActive ? "In use" : "Off", { id: "state", header: "Status", size: 100, cell: ({ row }) => <Badge variant={row.original.isActive ? "secondary" : "outline"}>{row.original.isActive ? "In use" : "Off"}</Badge> }),
    column.display({ id: "actions", size: 56, enableHiding: false, header: () => <TableMenuHeader />, cell: ({ row }) => <TableMenu label={`Actions for ${row.original.name}`} items={[
      { id: "edit", label: "Edit", icon: Pencil, require: keys.edit, onSelect: () => setEditing(row.original) },
      ...(row.original.isUsed ? [] : [{ id: "delete", label: "Delete", icon: Trash2, require: keys.remove, destructive: true, separated: true, onSelect: () => setRemoving(row.original) }])]} /> }),
  ]), []);
  return <section className="page-fill">
    <SettingsHeader title="Medical check types" description="Which medical checks staff need, who needs them and how often.">
      <PermissionGuard require={keys.add}><Button type="button" size="sm" disabled={!data} onClick={() => setEditing("new")}><Plus />Add check</Button></PermissionGuard></SettingsHeader>
    <ClientDataTable label="Medical check types" columns={columns} rows={data?.types ?? none} getRowId={(row) => row.id} loading={query.isLoading} refreshing={query.isFetching && !query.isLoading}
      error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned checks the app could not read." : null} onRetry={() => { void query.refetch(); }}
      emptyTitle="No medical checks" emptyDescription="Add each check staff need, for example before they start or once a year." />
    {editing && data ? <CheckTypeDialog item={editing === "new" ? null : editing} departments={data.departments} onClose={() => setEditing(null)} /> : null}
    {removing ? <ConfirmActionDialog require={keys.remove} title={`Delete ${removing.name}?`} description="No results were recorded for it." confirmLabel="Delete check" busyLabel="Deleting…" onClose={() => setRemoving(null)}
      onConfirm={() => send(removal.check, () => remove(removing.id), "Check deleted")} /> : null}
  </section>;
}

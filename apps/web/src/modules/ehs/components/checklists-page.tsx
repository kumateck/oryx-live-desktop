import { useMemo, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Link, useNavigate } from "react-router";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmActionDialog } from "@/shared/actions/confirm-action-dialog";
import { TableMenu, TableMenuHeader } from "@/shared/actions/table-menu";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { inspectionAudit, useChecklistsQuery, useRemoveChecklistMutation } from "../api/inspection-api";
import { checklistKeys, checklistPath, checklistUses, newChecklistPath } from "../lib/inspections";
import { checklistLinesSchema, type ChecklistLine } from "../schemas/inspection-schema";
import { EhsHeader } from "./ehs-header";

const column = dataTableColumns<ChecklistLine>();
const getRowId = (row: ChecklistLine) => row.id;

/** The checklists that inspections and audits are made from. */
export function ChecklistsPage() {
  const navigate = useNavigate();
  const query = useChecklistsQuery(inspectionAudit);
  const [remove] = useRemoveChecklistMutation();
  const [removing, setRemoving] = useState<ChecklistLine | null>(null);
  const parsed = useMemo(() => query.data ? checklistLinesSchema.safeParse(query.data) : null, [query.data]);
  const error = query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned checklists this app could not read." : null;
  const columns = useMemo(() => column.columns([
    column.accessor("name", { header: "Name", cell: ({ row }) => <span className="break-words font-medium">{row.original.name}</span> }),
    column.accessor((row) => checklistUses[row.usedFor], { id: "usedFor", header: "Used for", size: 190 }),
    column.accessor("questionCount", { header: "Questions", size: 110 }),
    column.accessor((row) => row.active ? "On" : "Off", { id: "active", header: "Can be used", size: 130, cell: ({ row }) => <Badge variant={row.original.active ? "secondary" : "outline"}>{row.original.active ? "On" : "Off"}</Badge> }),
    column.accessor((row) => row.used ? "Yes" : "No", { id: "used", header: "Already used", size: 130 }),
    column.display({ id: "actions", header: TableMenuHeader, size: 48, enableSorting: false, cell: ({ row }) => <TableMenu label={`Actions for ${row.original.name}`} items={[
      { id: "edit", label: "Edit", icon: Pencil, require: checklistKeys.edit, onSelect: () => void navigate(checklistPath(row.original.id)) },
      { id: "delete", label: "Delete", icon: Trash2, destructive: true, require: checklistKeys.remove, disabled: row.original.used,
        ...(row.original.used ? { disabledReason: "Inspections or audits were made from this checklist. Switch it off instead." } : {}), onSelect: () => setRemoving(row.original) },
    ]} /> }),
  ]), [navigate]);
  return <section className="page-fill">
    <EhsHeader title="Checklists" description="The questions of inspections and audits. Each keeps the questions it was made with."><PermissionGuard require={checklistKeys.create}><Button asChild size="sm"><Link to={newChecklistPath}><Plus />New checklist</Link></Button></PermissionGuard></EhsHeader>
    <ClientDataTable label="Checklists" rows={parsed?.success ? parsed.data : null} columns={columns} getRowId={getRowId} loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} error={error} onRetry={() => void query.refetch()} onRowOpen={(row) => void navigate(checklistPath(row.id))} emptyTitle="No checklists yet" />
    {removing ? <ConfirmActionDialog require={checklistKeys.remove} title="Delete checklist" description={`Delete “${removing.name}” with its questions? No inspection or audit was made from it.`} confirmLabel="Delete" busyLabel="Deleting…" onClose={() => setRemoving(null)}
      onConfirm={async () => { const result = await remove({ ...inspectionAudit, id: removing.id, version: removing.version }); if ("error" in result) return apiErrorMessage(result.error); toast.success("Checklist deleted"); return null; }} /> : null}
  </section>;
}

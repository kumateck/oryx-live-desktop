import { useMemo, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmActionDialog } from "@/shared/actions/confirm-action-dialog";
import { TableMenu, TableMenuHeader } from "@/shared/actions/table-menu";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { ehsAudit, useDeleteEhsChoiceMutation, useEhsListQuery } from "../api/ehs-api";
import { ehsPermissions, type EhsList } from "../lib/ehs";
import { choicesSchema, type Choice } from "../schemas/ehs-schema";
import { ChoiceDialog } from "./choice-dialog";

const column = dataTableColumns<Choice>();
const getRowId = (row: Choice) => row.id;
type Open = { kind: "add" } | { kind: "edit" | "delete"; choice: Choice };

/** One EHS list with its choices in order. */
export function ListPanel({ list }: { list: EhsList }) {
  const query = useEhsListQuery({ ...ehsAudit, kind: list.kind });
  const [remove] = useDeleteEhsChoiceMutation();
  const [open, setOpen] = useState<Open | null>(null);
  const parsed = useMemo(() => query.currentData ? choicesSchema.safeParse(query.currentData) : null, [query.currentData]);
  const choices = parsed?.success ? parsed.data : null;
  const error = query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned a list this app could not read." : null;
  const columns = useMemo(() => column.columns([
    column.accessor("order", { header: "Place", size: 80 }),
    column.accessor("name", { header: "Name", cell: ({ row }) => <span className="break-words font-medium">{row.original.name}</span> }),
    column.accessor((row) => row.active ? "On" : "Off", { id: "active", header: "Can be chosen", size: 140, cell: ({ row }) => <Badge variant={row.original.active ? "secondary" : "outline"}>{row.original.active ? "On" : "Off"}</Badge> }),
    column.accessor((row) => row.used ? "Yes" : "No", { id: "used", header: "Used in records", size: 140 }),
    column.display({ id: "actions", header: TableMenuHeader, size: 48, enableSorting: false, cell: ({ row }) => <TableMenu label={`Actions for ${row.original.name}`} items={[
      { id: "edit", label: "Edit", icon: Pencil, require: ehsPermissions.editChoice, onSelect: () => setOpen({ kind: "edit", choice: row.original }) },
      { id: "delete", label: "Delete", icon: Trash2, destructive: true, require: ehsPermissions.deleteChoice, disabled: row.original.used,
        ...(row.original.used ? { disabledReason: "Records use this choice. Switch it off instead." } : {}), onSelect: () => setOpen({ kind: "delete", choice: row.original }) },
    ]} /> }),
  ]), []);

  return <>
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-muted-foreground">{list.description}</p>
      <PermissionGuard require={ehsPermissions.addChoice}><Button size="sm" disabled={!choices} onClick={() => setOpen({ kind: "add" })}><Plus />Add choice</Button></PermissionGuard>
    </div>
    <ClientDataTable label={list.label} rows={choices} columns={columns} getRowId={getRowId} loading={query.isLoading || (query.isFetching && !query.currentData)} refreshing={query.isFetching && Boolean(query.currentData)}
      error={error} onRetry={() => { void query.refetch(); }} emptyTitle="No choices in this list" />
    {open && open.kind !== "delete" && choices ? <ChoiceDialog list={list} choices={choices} {...(open.kind === "edit" ? { choice: open.choice } : {})} onClose={() => setOpen(null)} /> : null}
    {open?.kind === "delete" ? <ConfirmActionDialog require={ehsPermissions.deleteChoice} title="Delete choice" description={`Delete “${open.choice.name}” from ${list.label.toLowerCase()}?`} confirmLabel="Delete" busyLabel="Deleting…"
      onConfirm={async () => {
        const result = await remove({ ...ehsAudit, id: open.choice.id });
        if ("error" in result) return apiErrorMessage(result.error);
        toast.success("Choice deleted");
        return null;
      }} onClose={() => setOpen(null)} /> : null}
  </>;
}

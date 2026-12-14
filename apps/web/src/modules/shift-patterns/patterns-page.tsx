import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useSave } from "@/modules/settings-support/forms";
import { SettingsFormDialog, SettingsHeader } from "@/modules/settings-support/ui";
import { ConfirmActionDialog, TableMenu, TableMenuHeader } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { crewApi, patternPermissions, patternsSchema, type ShiftPattern } from "@/shared/shifts/crew-api";
import { patternText, runDays } from "@/shared/shifts/pattern";
import { patternDefaults, patternFormSchema, type PatternFormValues } from "./pattern-form";

// The form offers the shift types, so it also needs the key that reads them.
const addRequirement = { kind: "all", permissions: [patternPermissions.add, "CanViewShiftTypes"] } as const;
const editRequirement = { kind: "all", permissions: [patternPermissions.edit, "CanViewShiftTypes"] } as const;
const column = dataTableColumns<ShiftPattern>();
const none: ShiftPattern[] = [];
const loadRuns = () => import("./pattern-runs-field");
const fields: WizardField<PatternFormValues>[] = [
  { type: InputTypes.TEXT, name: "name", label: "Pattern name", required: true, placeholder: "Three shifts, weekly change", className: "md:col-span-2" },
  { type: InputTypes.CUSTOM, name: "runs", label: "Days of the pattern", required: true, load: loadRuns, className: "md:col-span-2" },
];

function PatternDialog({ item, onClose }: { item: ShiftPattern | null; onClose: () => void }) {
  const [save, saving] = crewApi.useSaveShiftPatternMutation();
  const permission = usePermissionAction(item ? editRequirement : addRequirement);
  const form = useForm<PatternFormValues>({ resolver: zodResolver(patternFormSchema), defaultValues: patternDefaults(item) });
  const submit = useSave<PatternFormValues>((values) => save({ id: item?.id ?? null, body: { name: values.name, days: runDays(values.runs) } }), item ? "Shift pattern updated" : "Shift pattern added", onClose, permission.check);
  return <SettingsFormDialog title={item ? `Edit ${item.name}` : "Add a shift pattern"} description={item ? "Shifts already rostered from this pattern stay as they are." : "Shifts and days off that repeat. Each crew follows the pattern from its own day of it."}
    form={form} fields={fields} saving={saving.isLoading} message={submit.message} submitLabel={item ? "Save pattern" : "Add pattern"} onClose={onClose} onSubmit={submit.submit} />;
}

export function ShiftPatternsPage() {
  const query = crewApi.useShiftPatternsQuery();
  const [remove] = crewApi.useDeleteShiftPatternMutation();
  const removal = usePermissionAction(patternPermissions.remove);
  const parsed = useMemo(() => query.data ? patternsSchema.safeParse(query.data) : null, [query.data]);
  const [editing, setEditing] = useState<ShiftPattern | "new" | null>(null);
  const [removing, setRemoving] = useState<ShiftPattern | null>(null);
  const columns = useMemo(() => column.columns([
    column.accessor("name", { header: "Pattern", size: 200, cell: ({ row }) => <span className="font-medium">{row.original.name}</span> }),
    column.accessor((row) => patternText(row.days), { id: "days", header: "Days" }),
    column.accessor((row) => row.days.length, { id: "length", header: "Repeats every", size: 130, cell: ({ row }) => `${row.original.days.length} ${row.original.days.length === 1 ? "day" : "days"}` }),
    column.accessor("averageWeeklyHours", { header: "Hours a week", size: 130, cell: ({ row }) => `${Number(row.original.averageWeeklyHours.toFixed(1))} h` }),
    column.accessor((row) => [row.problem, ...row.warnings].filter(Boolean).join(" "), { id: "check", header: "Limits and advice", cell: ({ row }) => {
      const { problem, warnings } = row.original;
      return <span className="break-words">{problem ? <span className="block text-destructive">Over the limits: {problem}</span> : null}
        {warnings.map((warning) => <span key={warning} className="block text-muted-foreground">{warning}</span>)}
        {!problem && !warnings.length ? "Within the limits" : null}</span>;
    } }),
    column.display({ id: "actions", size: 56, enableHiding: false, header: () => <TableMenuHeader />, cell: ({ row }) => <TableMenu label={`Actions for ${row.original.name}`} items={[
      { id: "edit", label: "Edit", icon: Pencil, require: editRequirement, onSelect: () => setEditing(row.original) },
      { id: "remove", label: "Delete", icon: Trash2, require: patternPermissions.remove, destructive: true, separated: true, onSelect: () => setRemoving(row.original) }]} /> }),
  ]), []);
  return <section className="page-fill">
    <SettingsHeader title="Shift patterns" description="Rotations that repeat, checked against the working hours policy in force.">
      <PermissionGuard require={addRequirement}><Button type="button" size="sm" onClick={() => setEditing("new")}><Plus />Add pattern</Button></PermissionGuard></SettingsHeader>
    <ClientDataTable label="Shift patterns" columns={columns} rows={parsed?.success ? parsed.data : none} getRowId={(row) => row.id} loading={query.isLoading} refreshing={query.isFetching && !query.isLoading}
      error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned patterns the app could not read." : null} onRetry={() => { void query.refetch(); }}
      emptyTitle="No shift patterns" emptyDescription="Add a pattern, such as 5 mornings, 2 off, 5 afternoons, 2 off, 5 nights, 2 off." />
    {editing ? <PatternDialog item={editing === "new" ? null : editing} onClose={() => setEditing(null)} /> : null}
    {removing ? <ConfirmActionDialog require={patternPermissions.remove} title={`Delete ${removing.name}?`} description="Shifts already rostered from it stay as they are."
      confirmLabel="Delete pattern" busyLabel="Deleting…" onClose={() => setRemoving(null)} onConfirm={async () => {
        const denied = removal.check();
        if (denied) return denied;
        const result = await remove(removing.id);
        if ("error" in result) return apiErrorMessage(result.error);
        toast.success("Shift pattern deleted");
        return null;
      }} /> : null}
  </section>;
}

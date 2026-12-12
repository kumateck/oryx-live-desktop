import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Ban, Plus } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { departmentApi, departmentAudit } from "@/modules/departments/departments";
import { ReasonDialog, TableMenu, TableMenuHeader } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDate } from "@/shared/format/dates";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { PageHeader } from "@/shared/navigation/page-header";
import { usePageSearch } from "@/shared/search/page-search";
import { skillOptionsSchema, trainingApi, trainingPermissions, trainingRecordsSchema, TrainingState, trainingStates, type TrainingRecord } from "@/shared/training/training-api";
import { RecordTrainingDialog } from "./record-dialog";

const option = z.object({ value: z.string(), label: z.string() }).nullable();
const schema = z.object({ skill: option, department: option, state: option });
type Filters = z.infer<typeof schema>;
const column = dataTableColumns<TrainingRecord>();
const none: TrainingRecord[] = [];
const tones = { [TrainingState.Current]: "outline", [TrainingState.EndingSoon]: "secondary", [TrainingState.Expired]: "destructive", [TrainingState.Withdrawn]: "outline", [TrainingState.Replaced]: "outline" } as const;
const live = (row: TrainingRecord) => row.state !== TrainingState.Withdrawn && row.state !== TrainingState.Replaced;

/** Who is trained in what, and whose training is running out. */
export function TrainingRecordsPage() {
  const search = usePageSearch("training records");
  const form = useForm<Filters>({ resolver: zodResolver(schema), defaultValues: { skill: null, department: null, state: null } });
  const [skill, department, state] = useWatch({ control: form.control, name: ["skill", "department", "state"] });
  const table = useServerTable({ resetKey: `${search}|${skill?.value ?? ""}|${department?.value ?? ""}|${state?.value ?? ""}` });
  const query = trainingApi.useTrainingRecordsQuery({ page: table.page, pageSize: table.pageSize, ...(search ? { searchQuery: search } : {}), ...(skill ? { skillId: skill.value } : {}),
    ...(department ? { departmentId: department.value } : {}), ...(state ? { state: Number(state.value) } : {}) });
  const departments = departmentApi.useGetApiV1DepartmentQuery({ ...departmentAudit, page: 1, pageSize: 500 });
  const skillQuery = trainingApi.useSkillOptionsQuery();
  const [withdraw] = trainingApi.useWithdrawTrainingMutation();
  const withdrawing = usePermissionAction(trainingPermissions.withdraw);
  const [recording, setRecording] = useState(false);
  const [ending, setEnding] = useState<TrainingRecord | null>(null);
  const skills = useMemo(() => { const parsed = skillOptionsSchema.safeParse(skillQuery.data ?? []); return parsed.success ? parsed.data.map((row) => ({ value: row.id, label: row.name })) : []; }, [skillQuery.data]);
  const parsed = useMemo(() => query.currentData ? trainingRecordsSchema.safeParse(query.currentData.data) : null, [query.currentData]);
  const rows = parsed?.success ? parsed.data : none;
  const fields: WizardField<Filters>[] = [
    { type: InputTypes.SELECT, mode: "single", source: "sync", name: "skill", label: "Skill", placeholder: "All skills", options: skills },
    { type: InputTypes.SELECT, mode: "single", source: "sync", name: "department", label: "Department", placeholder: "All departments", options: (departments.data?.data ?? []).flatMap((row) => row.id && row.name ? [{ value: row.id, label: row.name }] : []) },
    { type: InputTypes.SELECT, mode: "single", source: "sync", name: "state", label: "Status", placeholder: "Any status", options: trainingStates.map((label, value) => ({ value: String(value), label })) },
  ];
  const columns = useMemo(() => column.columns([
    column.accessor("name", { header: "Employee", enableSorting: false, cell: ({ row }) => <span className="break-words"><span className="font-medium">{row.original.name}</span>{row.original.staffNumber ? <span className="block text-muted-foreground">{row.original.staffNumber}</span> : null}</span> }),
    column.accessor((row) => row.departmentName ?? "", { id: "department", header: "Department", enableSorting: false }),
    column.accessor("skillName", { header: "Skill", enableSorting: false }),
    column.accessor((row) => formatDate(row.completedOn) ?? "Not recorded", { id: "completed", header: "Completed", size: 130, enableSorting: false }),
    column.accessor((row) => formatDate(row.expiresOn) ?? "Does not run out", { id: "expires", header: "Last valid day", size: 140, enableSorting: false }),
    column.accessor((row) => trainingStates[row.state] ?? "Unknown", { id: "state", header: "Status", size: 190, enableSorting: false, cell: ({ row }) => <span className="space-y-1"><Badge variant={tones[row.original.state]}>{trainingStates[row.original.state]}</Badge>
      {row.original.withdrawnReason ? <span className="block break-words text-muted-foreground">{row.original.withdrawnReason}</span> : null}</span> }),
    column.accessor((row) => [row.trainer, row.note].filter(Boolean).join(". "), { id: "trainer", header: "Trainer and note", enableSorting: false }),
    column.display({ id: "actions", size: 56, enableHiding: false, header: () => <TableMenuHeader />, cell: ({ row }) => <TableMenu label={`Actions for ${row.original.name}, ${row.original.skillName}`} items={live(row.original) ? [
      { id: "withdraw", label: "Withdraw", icon: Ban, require: trainingPermissions.withdraw, destructive: true, onSelect: () => setEnding(row.original) }] : []} /> }),
  ]), []);
  return <section className="page-fill">
    <PageHeader title="Training records" crumbs={[{ label: "Human resources" }, { label: "Training records" }]}
      actions={<PermissionGuard require={trainingPermissions.add}><Button type="button" size="sm" onClick={() => setRecording(true)}><Plus />Record training</Button></PermissionGuard>} />
    <FormWizard form={form} fields={fields} className="sm:grid-cols-3" />
    <ServerDataTable label="Training records" columns={columns} rows={rows} getRowId={(row) => row.id} {...pageMeta(query.currentData, table, rows.length)} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
      loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned training records the app could not read." : null} onRetry={() => { void query.refetch(); }}
      emptyTitle="No training records" emptyDescription="Record training for each person, or change the filters." />
    {recording ? <RecordTrainingDialog onClose={() => setRecording(false)} /> : null}
    {ending ? <ReasonDialog require={trainingPermissions.withdraw} title="Withdraw this training?" description={`${ending.name} no longer counts as trained in ${ending.skillName}. The record stays, with your reason.`} label="Reason" confirmLabel="Withdraw training" busyLabel="Withdrawing…"
      onClose={() => setEnding(null)} onConfirm={async (reason) => {
        const denied = withdrawing.check();
        if (denied) return denied;
        const result = await withdraw({ id: ending.id, reason });
        if ("error" in result) return apiErrorMessage(result.error);
        toast.success("Training withdrawn");
        return null;
      }} /> : null}
  </section>;
}

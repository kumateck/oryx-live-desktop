import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Pencil, Send, Settings2, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router";
import { toast } from "sonner";
import { z } from "zod";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useSave } from "@/modules/settings-support/forms";
import { SettingsFormDialog } from "@/modules/settings-support/ui";
import { ConfirmActionDialog, DropdownButton, type ActionEntry } from "@/shared/actions";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { ListDataTable, dataTableColumns } from "@/shared/datatable";
import { KeyFact, KeyFacts } from "@/shared/detail/key-facts";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDateTime } from "@/shared/format/dates";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { PageHeader } from "@/shared/navigation/page-header";
import { handoverApi, handoverPermissions as keys, handoverSchema, HandoverStatus, handoverStatuses, type Handover } from "@/shared/shift-handover/handover-api";
import { shiftDay } from "@/shared/shifts/swap-api";
import { DetailPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { handoversRoot } from "./handovers-page";

const column = dataTableColumns<Handover["batches"][number]>();
const columns = column.columns([
  column.accessor("batchNumber", { header: "Batch", size: 150 }), column.accessor("productName", { header: "Product" }),
  column.accessor((row) => row.stepName ?? "Not recorded", { id: "step", header: "Step" }), column.accessor((row) => row.note ?? "", { id: "note", header: "Note", cell: ({ row }) => <span className="whitespace-pre-wrap break-words">{row.original.note}</span> }),
]);
const receiveSchema = z.object({ comment: z.string().max(2000, "Keep the comment under 2000 characters") });
type ReceiveValues = z.infer<typeof receiveSchema>;
const receiveFields: WizardField<ReceiveValues>[] = [{ type: InputTypes.TEXTAREA, name: "comment", label: "Comment", rows: 3, className: "md:col-span-2", description: "Anything you found different from what is written." }];

function ReceiveDialog({ id, onClose }: { id: string; onClose: () => void }) {
  const [receive, receiving] = handoverApi.useReceiveShiftHandoverMutation();
  const permission = usePermissionAction(keys.receive);
  const form = useForm<ReceiveValues>({ resolver: zodResolver(receiveSchema), defaultValues: { comment: "" } });
  const submit = useSave<ReceiveValues>((values) => receive({ id, comment: values.comment.trim() || null }), "Handover received", onClose, permission.check);
  return <SettingsFormDialog title="Receive this handover?" description="Your name and the time are recorded. It cannot be undone." form={form} fields={receiveFields} saving={receiving.isLoading} message={submit.message} submitLabel="Receive handover" onClose={onClose} onSubmit={submit.submit} />;
}
function Note({ title, text }: { title: string; text: string | null }) {
  return <section aria-label={title} className="min-w-0 space-y-1"><h2 className="text-sm font-semibold">{title}</h2><p className="whitespace-pre-wrap break-words text-sm">{text ?? "Nothing recorded"}</p></section>;
}

function HandoverView({ item }: { item: Handover }) {
  const navigate = useNavigate();
  const [handOver] = handoverApi.useHandOverShiftMutation();
  const [remove] = handoverApi.useDeleteShiftHandoverMutation();
  const writing = usePermissionAction(keys.write);
  const [dialog, setDialog] = useState<"handOver" | "receive" | "remove" | null>(null);
  const title = `${item.lineName}, ${shiftDay(item.date)}`, close = () => setDialog(null);
  const draft = item.status === HandoverStatus.Draft, waiting = item.status === HandoverStatus.HandedOver;
  const actions: ActionEntry[] = draft ? [
    { id: "hand-over", label: "Hand over", icon: Send, require: keys.write, onSelect: () => setDialog("handOver") },
    { id: "edit", label: "Edit", icon: Pencil, require: keys.write, to: `${handoversRoot}/${encodeURIComponent(item.id)}/edit` },
    { id: "remove", label: "Delete draft", icon: Trash2, require: keys.write, destructive: true, separated: true, onSelect: () => setDialog("remove") }]
    : waiting && !item.isOwn ? [{ id: "receive", label: "Receive", icon: Check, require: keys.receive, onSelect: () => setDialog("receive") }] : [];
  const write = async (change: typeof handOver | typeof remove, done: string): Promise<string | null> => {
    const denied = writing.check();
    if (denied) return denied;
    const result = await change(item.id);
    if ("error" in result) return apiErrorMessage(result.error);
    toast.success(done);
    return null;
  };
  return <section className="page-fill">
    <PageHeader title={title} crumbs={[{ label: "Shift handovers", to: handoversRoot }, { label: title }]} actions={actions.length ? <DropdownButton label="Handover actions" icon={Settings2} items={actions} /> : undefined} />
    <div className="flex flex-wrap items-center gap-2 text-sm"><Badge variant={waiting ? "secondary" : "outline"}>{handoverStatuses[item.status]}</Badge>
      {waiting && item.isOwn ? <p className="text-muted-foreground">You handed this over, so someone else receives it.</p> : null}</div>
    <KeyFacts>
      <KeyFact label="Department" value={item.departmentName} /><KeyFact label="Shift leaving" value={item.outgoingShift} /><KeyFact label="Shift coming in" value={item.incomingShift} />
      <KeyFact label="Handed over by" value={item.handedOverBy ?? "Not yet"} note={formatDateTime(item.handedOverAt)} /><KeyFact label="Received by" value={item.receivedBy ?? "Not yet"} note={formatDateTime(item.receivedAt)} />
    </KeyFacts>
    <div className="grid min-w-0 gap-4 md:grid-cols-2"><Note title="Work done" text={item.workDone} /><Note title="Problems and what is still open" text={item.problems} /><Note title="Equipment" text={item.equipment} /><Note title="Safety" text={item.safety} />
      {item.receivedComment ? <Note title="Comment from the shift coming in" text={item.receivedComment} /> : null}</div>
    <section className="min-w-0 space-y-2"><h2 className="text-sm font-semibold">Batches still open</h2>
      {item.batches.length ? <ListDataTable label="Batches still open" columns={columns} rows={item.batches} getRowId={(row) => row.productionActivityId} /> : <p className="text-sm text-muted-foreground">No open batches were handed over.</p>}</section>
    {dialog === "handOver" ? <ConfirmActionDialog require={keys.write} destructive={false} title="Hand over this shift?" description="Your name and the time are recorded. The handover can no longer be changed." confirmLabel="Hand over" busyLabel="Handing over…" onClose={close} onConfirm={() => write(handOver, "Shift handed over")} /> : null}
    {dialog === "remove" ? <ConfirmActionDialog require={keys.write} title="Delete this draft?" description="It has not been handed over, so nobody else is affected." confirmLabel="Delete draft" busyLabel="Deleting…" onClose={close}
      onConfirm={async () => { const failure = await write(remove, "Draft deleted"); if (!failure) void navigate(handoversRoot); return failure; }} /> : null}
    {dialog === "receive" ? <ReceiveDialog id={item.id} onClose={close} /> : null}
  </section>;
}

export function ShiftHandoverPage() {
  const { id } = useParams();
  const query = handoverApi.useShiftHandoverQuery(id ?? "", { skip: !id });
  const parsed = useMemo(() => query.currentData ? handoverSchema.safeParse(query.currentData) : null, [query.currentData]);
  if (query.isLoading) return <DetailPageSkeleton label="Loading handover" groups={2} />;
  if (parsed?.success) return <HandoverView item={parsed.data} />;
  return <section className="page-fill"><PageHeader title="Shift handover" crumbs={[{ label: "Shift handovers", to: handoversRoot }, { label: "Shift handover" }]} />
    <div role="alert" className="space-y-3"><p>{!id ? "The handover is missing from the address." : query.error ? apiErrorMessage(query.error) : "The server returned a handover the app could not read."}</p>
      {id ? <Button type="button" variant="outline" onClick={() => { void query.refetch(); }}>Retry</Button> : null}</div></section>;
}

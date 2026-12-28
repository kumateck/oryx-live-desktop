import { useMemo, useState } from "react";
import { Ban, Pencil, Plus, ThumbsDown, ThumbsUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TableMenu, TableMenuHeader } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import { formatDateTime } from "@/shared/format/dates";
import { decision, ledgerKeys, rateStatusLabel } from "../lib/ledger";
import { settingGroups, settingWords, type LedgerSetting, type OwnCloseTask, type SettingChange, type SettingsProps } from "../lib/settings";
import { StatusBadge } from "./ledger-frame";
import { ChangeSettingDialog, CloseTaskDialog, DecideSettingDialog, StopCloseTaskDialog } from "./setting-dialogs";

const Waits = () => <Badge variant="secondary">A change waits</Badge>;
const taskColumn = dataTableColumns<OwnCloseTask>(); const changeColumn = dataTableColumns<SettingChange>();
const wrap = (value: string) => <div className="break-words whitespace-normal">{value}</div>;

/** Every setting with the value in use, in the groups the server names. */
export function SettingGroups({ company, settings }: SettingsProps) {
  const [changing, setChanging] = useState<LedgerSetting | null>(null);
  return <div className="min-h-0 flex-1 space-y-4 overflow-y-auto pr-1">{settingGroups(settings.settings).map((group) => <section key={group.name} aria-label={group.name} className="space-y-1.5"><h2 className="text-sm font-semibold">{group.name}</h2>
    <div className="overflow-hidden rounded-lg border bg-card"><Table aria-label={group.name} className="table-fixed"><TableHeader><TableRow><TableHead className="w-64">Setting</TableHead><TableHead>What it does</TableHead><TableHead className="w-64">Now</TableHead><TableHead className="w-14"><TableMenuHeader /></TableHead></TableRow></TableHeader>
      <TableBody>{group.settings.map((item) => <TableRow key={item.key}><TableCell className="font-medium break-words whitespace-normal">{item.name}</TableCell><TableCell className="break-words whitespace-normal text-muted-foreground">{item.explanation}</TableCell>
        <TableCell className="break-words whitespace-normal">{settingWords(item, item.value)}{item.value === item.default ? null : <span className="block text-xs text-muted-foreground">Usual: {settingWords(item, item.default)}</span>}{item.changeWaits ? <div className="mt-1"><Waits /></div> : null}</TableCell>
        <TableCell>{item.changeWaits ? null : <TableMenu label={`Actions for ${item.name}`} items={[{ id: "change", label: "Change", icon: Pencil, require: ledgerKeys.changeSettings, onSelect: () => setChanging(item) }]} />}</TableCell></TableRow>)}</TableBody></Table></div></section>)}
    {changing ? <ChangeSettingDialog company={company} setting={changing} onClose={() => setChanging(null)} /> : null}</div>;
}

type TaskStep = { kind: "edit"; task: OwnCloseTask | null } | { kind: "stop"; task: OwnCloseTask };

/** Tasks the company adds to the month close itself. */
export function CloseTasks({ company, settings }: SettingsProps) {
  const [step, setStep] = useState<TaskStep | null>(null); const done = () => setStep(null);
  const columns = useMemo(() => taskColumn.columns([
    taskColumn.accessor("name", { header: "Task", size: 230, cell: ({ row }) => wrap(row.original.name) }), taskColumn.accessor("detail", { header: "What to do", size: 360, cell: ({ row }) => wrap(row.original.detail) }),
    taskColumn.accessor((row) => row.signer ?? "Everyone who may sign", { id: "signer", header: "Who signs it", size: 190, cell: ({ row: { original: task } }) => <div>{task.signer ?? "Everyone who may sign"}{task.changeWaits ? <div className="mt-1"><Waits /></div> : null}</div> }),
    taskColumn.display({ id: "actions", header: "", size: 50, cell: ({ row: { original: task } }) => task.changeWaits ? null : <TableMenu label={`Actions for ${task.name}`} items={[
      { id: "change", label: "Change", icon: Pencil, require: ledgerKeys.changeSettings, onSelect: () => setStep({ kind: "edit", task }) },
      { id: "stop", label: "Stop", icon: Ban, destructive: true, require: ledgerKeys.changeSettings, onSelect: () => setStep({ kind: "stop", task }) }]} /> }),
  ]), []);
  return <><div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm text-muted-foreground">These come after the checks of ORYX on the month close.</p>
    <PermissionGuard require={ledgerKeys.changeSettings}><Button size="sm" onClick={() => setStep({ kind: "edit", task: null })}><Plus />New task</Button></PermissionGuard></div>
    <ClientDataTable label="Close tasks" columns={columns} rows={settings.closeTasks} getRowId={(row) => row.id} loading={false} error={null} emptyTitle="No tasks of your own yet" />
    {step?.kind === "edit" ? <CloseTaskDialog company={company} people={settings.people} task={step.task} onClose={done} /> : null}
    {step?.kind === "stop" ? <StopCloseTaskDialog company={company} task={step.task} onClose={done} /> : null}</>;
}

/** Who changed what, when and why, with the changes that still wait. */
export function SettingChanges({ company, settings }: SettingsProps) {
  const me = useCurrentUser(); const [deciding, setDeciding] = useState<{ change: SettingChange; approving: boolean } | null>(null);
  const columns = useMemo(() => changeColumn.columns([
    changeColumn.accessor("name", { header: "Setting", size: 210, cell: ({ row }) => wrap(row.original.name) }),
    changeColumn.accessor("value", { header: "Change", size: 250, cell: ({ row: { original: item } }) => <div className="break-words whitespace-normal">{item.value}{item.oldValue ? <span className="block text-xs text-muted-foreground">Before: {item.oldValue}</span> : null}</div> }),
    changeColumn.accessor("createdAt", { header: "Asked", size: 200, cell: ({ row: { original: item } }) => <div className="break-words whitespace-normal">{item.reason}<span className="block text-xs text-muted-foreground">{item.createdBy ?? "Somebody"}, {formatDateTime(item.createdAt)}</span></div> }),
    changeColumn.accessor("status", { header: "Status", size: 190, cell: ({ row: { original: item } }) => <div className="break-words whitespace-normal"><StatusBadge status={item.status} label={rateStatusLabel(item.status)} />
      <span className="block text-xs text-muted-foreground">{item.status !== decision.waiting ? `${item.decidedBy ?? "Somebody"}, ${formatDateTime(item.decidedAt)}${item.decisionReason ? `: ${item.decisionReason}` : ""}` : item.createdById === me?.id ? "Another person must approve it" : null}</span></div> }),
    changeColumn.display({ id: "actions", header: "", size: 50, cell: ({ row: { original: item } }) => item.status !== decision.waiting ? null : <TableMenu label={`Actions for the change of ${item.name}`} items={[
      ...(item.createdById === me?.id ? [] : [{ id: "approve", label: "Approve", icon: ThumbsUp, require: ledgerKeys.approveSettings, onSelect: () => setDeciding({ change: item, approving: true }) }]),
      { id: "reject", label: item.createdById === me?.id ? "Withdraw" : "Reject", icon: ThumbsDown, destructive: true, require: ledgerKeys.rejectSettings, onSelect: () => setDeciding({ change: item, approving: false }) }]} /> }),
  ]), [me?.id]);
  return <><ClientDataTable label="Changes of settings" columns={columns} rows={settings.changes} getRowId={(row) => row.id} loading={false} error={null} emptyTitle="Nothing was changed yet" />
    {deciding ? <DecideSettingDialog company={company} change={deciding.change} approving={deciding.approving} mine={deciding.change.createdById === me?.id} onClose={() => setDeciding(null)} /> : null}</>;
}

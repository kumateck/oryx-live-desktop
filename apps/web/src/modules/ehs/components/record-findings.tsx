import { useMemo, useState } from "react";
import { ListPlus, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmActionDialog } from "@/shared/actions/confirm-action-dialog";
import { useAccess } from "@/shared/auth/use-access";
import { DetailItem } from "@/shared/detail/detail-list";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { useFindingsQuery, useRemoveFindingMutation } from "../api/action-api";
import { reportAudit } from "../api/report-api";
import { actionKeys, findingKeys } from "../lib/actions";
import type { FollowedRecord } from "../lib/records";
import { findingsSchema, type Finding } from "../schemas/action-schema";
import { ActionDialog } from "./action-dialog";
import { FindingDialog } from "./finding-dialog";
import { ReportFiles } from "./report-files";

function Card({ record, finding, onEdit, onRemove, onAct }: { record: FollowedRecord; finding: Finding; onEdit: () => void; onRemove: () => void; onAct: () => void }) {
  const { has } = useAccess();
  const { open } = record;
  const list = (names: readonly { name: string }[]) => names.map((item) => item.name).join(", ");
  return <li className="space-y-3 rounded-lg border p-3">
    <div className="flex flex-wrap items-start justify-between gap-2"><h3 className="min-w-0 flex-1 break-words text-sm font-semibold">{finding.title}</h3>
      <div className="flex flex-wrap items-center gap-1"><Badge variant="secondary">{finding.type.name}</Badge>
        {open && has(actionKeys.give) ? <Button type="button" size="sm" variant="outline" onClick={onAct}><ListPlus />Give an action</Button> : null}
        {open && has(findingKeys.edit) ? <Button type="button" size="icon-sm" variant="ghost" aria-label={`Edit ${finding.title}`} onClick={onEdit}><Pencil /></Button> : null}
        {open && has(findingKeys.remove) && finding.actionCount === 0 ? <Button type="button" size="icon-sm" variant="ghost" aria-label={`Remove ${finding.title}`} onClick={onRemove}><Trash2 /></Button> : null}</div></div>
    <p className="whitespace-pre-wrap break-words text-sm">{finding.description}</p>
    {finding.question ? <p className="break-words text-sm text-muted-foreground">Follows from the answer to: {finding.question}</p> : null}
    <dl className="grid gap-x-6 md:grid-cols-2">
      <DetailItem label="Sites" value={list(finding.sites)} /><DetailItem label="Actions" value={String(finding.actionCount)} />
      <DetailItem label="Cause types" value={list(finding.causeTypes)} /><DetailItem label="Effect types" value={list(finding.effectTypes)} />
      <DetailItem label="Cause" value={finding.cause} /><DetailItem label="Effect" value={finding.effect} />
      <DetailItem label="Criteria" value={finding.criteria} /><DetailItem label="Recommendation" value={finding.recommendation} />
    </dl>
    <ReportFiles owner="Finding" recordId={finding.id} askInjury={record.askInjury} files={finding.files} open={open && has(findingKeys.edit)} />
  </li>;
}

/** What the EHS team found: causes, effects and what should follow. */
export function RecordFindings({ record }: { record: FollowedRecord }) {
  const { has } = useAccess();
  const query = useFindingsQuery(record);
  const [remove] = useRemoveFindingMutation();
  const [dialog, setDialog] = useState<{ kind: "finding"; finding: Finding | null } | { kind: "action"; finding: Finding } | null>(null), [removing, setRemoving] = useState<{ finding: Finding; version: number } | null>(null);
  const findings = useMemo(() => { const parsed = findingsSchema.safeParse(query.data); return parsed.success ? parsed.data : null; }, [query.data]);
  if (query.isLoading) return <FormPageSkeleton label="Loading the findings" sections={[4]} />;
  if (!findings) return <div role="alert" className="space-y-2 text-sm"><p>{query.error ? apiErrorMessage(query.error) : "The server returned findings this app could not read."}</p><Button type="button" size="sm" variant="outline" onClick={() => void query.refetch()}>Retry</Button></div>;
  return <section className="space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-sm font-semibold">Findings ({findings.length})</h2>
      {record.open && has(findingKeys.add) ? <Button type="button" size="sm" variant="outline" onClick={() => setDialog({ kind: "finding", finding: null })}><Plus />Add finding</Button> : null}</div>
    {findings.length ? <ul className="space-y-3">{findings.map((finding) => <Card key={finding.id} record={record} finding={finding} onEdit={() => setDialog({ kind: "finding", finding })} onAct={() => setDialog({ kind: "action", finding })} onRemove={() => setRemoving({ finding, version: record.version })} />)}</ul>
      : <p className="text-sm text-muted-foreground">No findings are recorded yet.</p>}
    {dialog?.kind === "finding" ? <FindingDialog record={record} finding={dialog.finding} onClose={() => setDialog(null)} /> : null}
    {dialog?.kind === "action" ? <ActionDialog record={record} finding={{ value: dialog.finding.id, label: dialog.finding.title }} onClose={() => setDialog(null)} /> : null}
    {removing ? <ConfirmActionDialog title="Remove finding" description={`Remove "${removing.finding.title}" from ${record.number}? The history keeps that it was there.`} confirmLabel="Remove" busyLabel="Removing…" require={findingKeys.remove} onClose={() => setRemoving(null)}
      onConfirm={async () => { const result = await remove({ ...reportAudit, id: removing.finding.id, version: removing.version }); if ("error" in result) return apiErrorMessage(result.error); toast.success("Finding removed"); return null; }} /> : null}
  </section>;
}

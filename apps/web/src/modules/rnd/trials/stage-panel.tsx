import { useState } from "react";
import { Check, ChevronDown, ChevronRight, CircleCheck, FlaskConical, NotebookPen, Pencil, Play, Repeat, SkipForward } from "lucide-react";
import { Button } from "@/components/ui/button";
import { rndApi } from "@/shared/api/generated/rnd";
import { TableMenu } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { formatDateTime } from "@/shared/format/dates";
import { SignDialog } from "../components/action-form";
import { Facts, Panel, Status, Words } from "../components/record";
import { ConfirmStep, ReasonStep } from "../components/steps";
import { RowList, cols, type Col } from "../components/tables";
import { keys } from "../lib/access";
import { audit, type Stage, type StageEntry, type Trial } from "../lib/api";
import { EntryKind, StageStatus, TrialStatus, stageStatuses } from "../lib/labels";
import { who } from "../tests/test-columns";
import { entryTargets, entryText, inOrder, noteTarget, type EntryTarget } from "./entries";
import { AddStageDialog, AskQcDialog, CompleteStageDialog, EntryDialog } from "./stage-dialogs";

export const entryDefs: readonly Col<StageEntry>[] = [
  { id: "number", header: "No.", size: 60, text: (row) => row.number }, { id: "name", header: "Recorded", text: (row) => row.isCorrected ? `${row.name ?? ""} (corrected later)` : row.name }, { id: "value", header: "Value", text: (row) => row.kind === EntryKind.calculation ? `${entryText(row) ?? ""} = ${row.text ?? ""}` : entryText(row) },
  { id: "limit", header: "Within limit", size: 110, text: (row) => row.withinLimits === null || row.withinLimits === undefined ? "–" : row.withinLimits ? "Yes" : "No" }, { id: "calibration", header: "Calibration ends", size: 140, text: (row) => row.validUntil?.slice(0, 10) },
  { id: "by", header: "By", text: (row) => [row.recordedByName, formatDateTime(row.recordedAt)].filter(Boolean).join(", ") }, { id: "why", header: "Why it was corrected", text: (row) => row.correctionReason }];
const tone = (status: number | undefined) => status === StageStatus.running ? "default" as const : status === StageStatus.rejected ? "destructive" as const : "secondary" as const;

type Open = { step: "start" | "skip" | "check" | "complete" | "ask" | "repeat" } | { step: "entry"; target: EntryTarget };
/** One stage: what to do, what is still to be recorded, and what has been. */
export function StagePanel({ trial, stage, next }: { trial: Trial; stage: Stage; next: boolean }) {
  const running = stage.status === StageStatus.running, planned = stage.status === StageStatus.planned, working = trial.status === TrialStatus.running;
  const [shown, setShown] = useState<boolean | null>(null), [open, setOpen] = useState<Open | null>(null);
  const expanded = shown ?? running;
  const [start] = rndApi.usePostApiV1RndTrialsByTrialIdStagesAndStageIdStartMutation(), [skip] = rndApi.usePostApiV1RndTrialsByTrialIdStagesAndStageIdSkipMutation(), [check] = rndApi.usePostApiV1RndTrialsByTrialIdStagesAndStageIdCheckMutation();
  const trialId = trial.id ?? "", id = { ...audit, trialId, stageId: stage.id ?? "" }, name = stage.name ?? "Stage", close = () => setOpen(null);
  const targets = entryTargets(stage), left = targets.filter((target) => !target.earlier), repeated = (trial.stages ?? []).some((item) => item.repeatsStageId === stage.id && item.status !== StageStatus.skipped);
  const canRecord = running && working, outstanding = stage.outstanding ?? [], onlyCheck = canRecord && Boolean(stage.definition?.needsSecondCheck) && left.length === 0 && outstanding.length > 0;
  const correct = (entry: StageEntry) => targets.find((target) => target.earlier?.id === entry.id);
  const columns = cols<StageEntry>(entryDefs, canRecord ? (row) => { const target = correct(row); return { label: row.name ?? "entry", items: target ? [{ id: "correct", label: "Correct", icon: Pencil, require: keys.recordStage, onSelect: () => setOpen({ step: "entry", target }) }] : [] }; } : undefined);
  return <section aria-label={name} className="min-w-0 ui-card border">
    <div className="flex min-w-0 items-center gap-2">
      <Button type="button" variant="ghost" className="h-auto min-w-0 flex-1 justify-start whitespace-normal text-left" aria-expanded={expanded} onClick={() => setShown(!expanded)}>{expanded ? <ChevronDown /> : <ChevronRight />}<span className="break-words">{stage.number}. {name}</span></Button>
      {stage.needsRelease ? <span className="text-xs text-muted-foreground">Needs QC release</span> : null}<Status words={stageStatuses} value={stage.status} tone={tone(stage.status)} />
      {working && next ? <PermissionGuard require={keys.recordStage}><Button type="button" size="sm" onClick={() => setOpen({ step: "start" })}><Play />Start</Button></PermissionGuard> : null}
      {working && planned ? <TableMenu label={`Actions for ${name}`} items={[{ id: "skip", label: "Skip this stage", icon: SkipForward, require: keys.recordStage, onSelect: () => setOpen({ step: "skip" }) }]} /> : null}
      {working && stage.status === StageStatus.rejected && !repeated ? <PermissionGuard require={keys.recordStage}><Button type="button" size="sm" onClick={() => setOpen({ step: "repeat" })}><Repeat />Repeat</Button></PermissionGuard> : null}
    </div>
    {expanded ? <div className="min-w-0 space-y-5 pt-3">
      {stage.addedReason ? <p className="text-sm text-muted-foreground">Added to this trial: {stage.addedReason}</p> : null}
      <Panel title="Instructions"><Words text={stage.instructions} />{stage.definition?.samplingInstructions ? <p className="whitespace-pre-wrap text-sm">Sampling: {stage.definition.samplingInstructions}</p> : null}</Panel>
      {canRecord && outstanding.length ? <Panel title="Still to be recorded"><p className="text-sm">{outstanding.join(", ")}</p><PermissionGuard require={keys.recordStage}><div className="flex flex-wrap gap-2">{left.map((target) => <Button key={`${target.kind}-${target.key ?? ""}`} type="button" size="sm" variant="outline" onClick={() => setOpen({ step: "entry", target })}>{target.name}</Button>)}</div></PermissionGuard></Panel> : null}
      {stage.entries?.length ? <Panel title="Recorded"><RowList label={`Recorded at ${name}`} rows={inOrder(stage)} columns={columns} rowId={(row) => row.id ?? ""} empty="" /></Panel> : null}
      {running ? <div className="flex flex-wrap gap-2">
        {working ? <PermissionGuard require={keys.recordStage}><Button type="button" size="sm" variant="outline" onClick={() => setOpen({ step: "entry", target: noteTarget(stage) })}><NotebookPen />Add note</Button></PermissionGuard> : null}
        {working || trial.status === TrialStatus.waiting ? <PermissionGuard require={keys.requestTest}><Button type="button" size="sm" variant="outline" onClick={() => setOpen({ step: "ask" })}><FlaskConical />Send sample to QC</Button></PermissionGuard> : null}
        {onlyCheck ? <PermissionGuard require={keys.checkStage}><Button type="button" size="sm" variant="outline" onClick={() => setOpen({ step: "check" })}><Check />Check and sign</Button></PermissionGuard> : null}
        {working ? <PermissionGuard require={keys.recordStage}><Button type="button" size="sm" disabled={outstanding.length > 0} onClick={() => setOpen({ step: "complete" })}><CircleCheck />Complete stage</Button></PermissionGuard> : null}</div> : null}
      {stage.startedAt || stage.skipReason ? <Facts facts={[["Started by", who(stage.startedBy, stage.startedAt)], ["Finished by", who(stage.finishedBy, stage.finishedAt)], stage.skipReason ? ["Why it was skipped", stage.skipReason] : ["What was done and seen", stage.notes]]} /> : null}
    </div> : null}
    {open?.step === "entry" ? <EntryDialog trialId={trialId} stage={stage} target={open.target} onClose={close} /> : null}{open?.step === "complete" ? <CompleteStageDialog trialId={trialId} stage={stage} onClose={close} /> : null}{open?.step === "ask" ? <AskQcDialog trial={trial} stage={stage} onClose={close} /> : null}{open?.step === "repeat" ? <AddStageDialog trial={trial} repeats={stage} onClose={close} /> : null}
    {open?.step === "start" ? <ConfirmStep require={keys.recordStage} title={`Start ${name}?`} description="The time and your name are recorded. Only one stage runs at a time." confirmLabel="Start stage" done="Stage started" onClose={close} run={() => start(id)} /> : null}
    {open?.step === "skip" ? <ReasonStep require={keys.recordStage} title={`Skip ${name}?`} description={stage.needsRelease ? "This stage needs a QC release. Skipping it limits the batch to development use." : "The reason is kept on the record."} confirmLabel="Skip stage" done="Stage skipped" onClose={close} run={(reason) => skip({ ...id, domainEntitiesRndTrialBatchesRndTrialReasonRequest: { reason } })} /> : null}
    {open?.step === "check" ? <SignDialog require={keys.checkStage} title={`Check ${name}`} description="Your signature means you read every entry and it is right and complete. Anyone who worked on the stage cannot check it. A later change cancels the check." submitLabel="Sign check" done="Stage checked" onClose={close} run={(values) => check({ ...id, domainEntitiesRndDocumentsSignRndRequest: { comment: values.comment.trim() || null, password: values.password } })} /> : null}
  </section>;
}

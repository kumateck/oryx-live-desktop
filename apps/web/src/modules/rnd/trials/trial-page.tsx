import { Building2, CircleStop, ClipboardCheck, Flag, ListPlus, Pause, Play, Settings2 } from "lucide-react";
import { Link, useParams } from "react-router";
import { rndApi } from "@/shared/api/generated/rnd";
import { DropdownButton } from "@/shared/actions";
import { useAccess } from "@/shared/auth/use-access";
import { Tabs, useTabParam } from "@/shared/detail/tabs";
import { PageHeader } from "@/shared/navigation/page-header";
import { PrintButton } from "@/shared/print/print-button";
import { Facts, History, Loaded, Panel, Status } from "../components/record";
import { ConfirmStep, ReasonStep, useOpenDialog } from "../components/steps";
import { RowList, cols } from "../components/tables";
import { DeviationRows } from "../deviations/deviation-list";
import { keys } from "../lib/access";
import { audit, type Trial } from "../lib/api";
import { DeviationStatus, LotStatus, StageStatus, TrialStatus, dispositions, outcomes, scales, trialPurposes, trialStatuses, word } from "../lib/labels";
import { paths } from "../lib/paths";
import { amount } from "../lib/values";
import { TrialMaterials } from "../materials/trial-materials";
import { who } from "../tests/test-columns";
import { testColumns } from "../tests/test-list";
import { AbortTrialDialog, EndTrialDialog, ReviewTrialDialog } from "./close-dialogs";
import { ChangeDepartmentDialog } from "./department";
import { TrialPlan } from "./plan";
import { AddStageDialog } from "./stage-dialogs";
import { StagePanel } from "./stage-panel";
import { formulaDefs, type FormulaLine } from "./trial-columns";
import { TrialPrint } from "./trial-print";
import { trialTone } from "./trials-panel";

type Tab = "work" | "materials" | "tests" | "deviations" | "record";
const link = "underline underline-offset-2";
/** What the trial is waiting for, in one line. */
function nextLine(trial: Trial): string {
  const running = trial.stages?.find((stage) => stage.status === StageStatus.running);
  switch (trial.status) {
    case TrialStatus.planned: return trial.department ? "Plan the stages, then start the trial." : "Choose the department that supplies it, plan the stages, then start the trial.";
    case TrialStatus.waiting: return "Work has stopped until QC decides the sample that holds the trial.";
    case TrialStatus.hold: return `On hold: ${trial.holdReason ?? "no reason recorded"}`;
    case TrialStatus.running: return running ? `Stage ${running.number ?? ""}, ${running.name ?? ""}, is being worked on.` : trial.stages?.some((stage) => stage.status === StageStatus.planned) ? "Start the next stage, or end the trial." : "Every stage is done. Add more work, or end the trial.";
    default: return trial.recordReviewedAt ? "The record is closed and reviewed." : "The record is waiting for a second person's review.";
  }
}

function TrialView({ trial }: { trial: Trial }) {
  const access = useAccess(), { open, show, close } = useOpenDialog<"add" | "department" | "hold" | "resume" | "end" | "abort" | "review">();
  const tabs = [{ id: "work", label: "Work" }, { id: "materials", label: "Materials" }, ...(access.allows(keys.viewTests) ? [{ id: "tests", label: "QC tests" } as const] : []),
    ...(access.allows(keys.viewDeviations) ? [{ id: "deviations", label: "Deviations" } as const] : []), { id: "record", label: "Record" }] satisfies { id: Tab; label: string }[];
  const [tab, selectTab] = useTabParam<Tab>(tabs, "work");
  const [hold] = rndApi.usePostApiV1RndTrialsByTrialIdHoldMutation(), [resume] = rndApi.usePostApiV1RndTrialsByTrialIdResumeMutation();
  const { status } = trial, trialId = trial.id ?? "", name = trial.batchCode ?? "Trial", project = paths.project(trial.rndProjectId, "trials");
  const running = status === TrialStatus.running, closed = status === TrialStatus.ended || status === TrialStatus.aborted, unit = trial.batchSizeUoM?.symbol ?? trial.batchSizeUoM?.name;
  const stages = trial.stages ?? [], busy = stages.some((stage) => stage.status === StageStatus.running), next = busy ? undefined : stages.find((stage) => stage.status === StageStatus.planned);
  const openDeviations = (trial.deviations ?? []).filter((row) => row.status !== DeviationStatus.closed).length, openLots = (trial.materials ?? []).filter((row) => row.status === LotStatus.issued).length;
  return <section className="page-fill">
    <PageHeader title={name} crumbs={[{ label: "Projects", to: paths.projects }, { label: trial.projectCode ?? "Project", to: project }, { label: name }]} actions={<><PrintButton label="Print record" preview={(done) => <TrialPrint trial={trial} onClose={done} />} /><DropdownButton label="Trial actions" icon={Settings2} items={[
      running && { id: "add", label: "Add a stage", icon: ListPlus, require: keys.recordStage, onSelect: () => show("add") }, !closed && { id: "department", label: trial.department ? "Change department" : "Choose department", icon: Building2, require: keys.editTrial, onSelect: () => show("department") }, (running || status === TrialStatus.waiting) && { id: "hold", label: "Put on hold", icon: Pause, require: keys.holdTrial, onSelect: () => show("hold") }, status === TrialStatus.hold && { id: "resume", label: "Resume", icon: Play, require: keys.holdTrial, onSelect: () => show("resume") },
      running && { id: "end", label: "End trial", icon: Flag, require: keys.endTrial, onSelect: () => show("end") }, closed && !trial.recordReviewedAt && { id: "review", label: "Review record and sign", icon: ClipboardCheck, require: keys.reviewTrial, onSelect: () => show("review") },
      !closed && { id: "abort", label: "Abort trial", icon: CircleStop, destructive: true, separated: true, require: keys.abortTrial, onSelect: () => show("abort") }]} /></>} />
    <div className="flex flex-wrap items-center gap-2 text-sm"><Status words={trialStatuses} value={status} tone={trialTone(status)} /><span role="status" className="text-muted-foreground">{nextLine(trial)}</span></div>
    {trial.developmentUseOnly ? <p className="text-sm">Development use only: {trial.developmentUseReason}</p> : null}
    <Facts facts={[["Project", <Link key="project" className={link} to={project}>{trial.projectTitle}</Link>], ["Purpose and scale", `${word(trialPurposes, trial.purpose)}, ${word(scales, trial.scaleType).toLowerCase()}`], ["Batch size", amount(trial.batchSize, unit)],
      ["Formula", access.allows(keys.viewFormulas) ? <Link key="formula" className={link} to={paths.formula(trial.rndProjectId, trial.rndFormulationId)}>Version {trial.formulaVersion ?? "not fixed yet"}</Link> : `Version ${trial.formulaVersion ?? "not fixed yet"}`], ["Department", trial.department?.name ?? "Not chosen"], ["What it must show", trial.observations], ...(trial.rndTechnologyTransferId ? [["Transfer", access.allows(keys.viewTransfers) ? <Link key="transfer" className={link} to={paths.transfer(trial.rndTechnologyTransferId)}>{trial.transferCode}</Link> : trial.transferCode] as const] : [])]} />
    <Tabs label="Trial" tabs={tabs} active={tab} onSelect={selectTab}>
      {tab === "work" ? status === TrialStatus.planned ? <TrialPlan trial={trial} /> : <div className="min-w-0 space-y-3">{stages.map((stage) => <StagePanel key={stage.id} trial={trial} stage={stage} next={running && next?.id === stage.id} />)}</div> : null}
      {tab === "materials" ? <TrialMaterials trial={trial} canRequest={!closed && Boolean(trial.startedAt)} /> : null}
      {tab === "tests" ? <Panel title="QC tests"><RowList label="QC tests" rows={trial.testRequests} columns={testColumns} rowId={(row) => row.id ?? ""} to={(row) => paths.test(row.id)} empty="No samples have been sent to QC. Send one from the stage being worked on." /></Panel> : null}
      {tab === "deviations" ? <DeviationRows rows={trial.deviations} projectId={trial.rndProjectId ?? ""} subject={{ trialId, stageId: stages.find((stage) => stage.status === StageStatus.running)?.id }} about={name} canAdd={!trial.recordReviewedAt} /> : null}
      {tab === "record" ? <div className="min-w-0 space-y-5">
        {closed && !trial.recordReviewedAt && (openDeviations || openLots) ? <p className="text-sm">Before the review: {[openLots ? `account for ${openLots} material lot${openLots === 1 ? "" : "s"}` : "", openDeviations ? `close ${openDeviations} deviation${openDeviations === 1 ? "" : "s"}` : ""].filter(Boolean).join(" and ")}.</p> : null}
        <Panel title="Result"><Facts facts={[["Started by", who(trial.startedBy, trial.startedAt)], [status === TrialStatus.aborted ? "Aborted by" : "Ended by", who(trial.endedBy, trial.endedAt)], ["Outcome", trial.outcome === null || trial.outcome === undefined ? null : word(outcomes, trial.outcome)], ["Actual yield", trial.actualYield === null || trial.actualYield === undefined ? null : `${amount(trial.actualYield, unit) ?? ""}${trial.yieldPercent ? ` (${trial.yieldPercent.toFixed(2)} %)` : ""}`],
          ["Product", trial.productDisposition === null || trial.productDisposition === undefined ? null : [word(dispositions, trial.productDisposition), trial.productDispositionNote].filter(Boolean).join(": ")], ["Reviewed by", who(trial.recordReviewedBy, trial.recordReviewedAt) ?? "Not reviewed"], ["Conclusion", trial.conclusion], ["Why it was aborted", trial.abortReason], ["Reviewer's comment", trial.recordReviewComment]]} /></Panel>
        <Panel title="Formula used"><RowList label="Formula used" rows={trial.formula} columns={cols<FormulaLine>(formulaDefs)} rowId={(row) => row.id ?? ""} empty="The formula is copied here when the trial starts." /></Panel>
        <History signatures={trial.signatures} events={trial.events} /></div> : null}
    </Tabs>
    {open === "department" ? <ChangeDepartmentDialog trial={trial} onClose={close} /> : null}{open === "add" ? <AddStageDialog trial={trial} onClose={close} /> : null}{open === "end" ? <EndTrialDialog trial={trial} onClose={close} /> : null}{open === "abort" ? <AbortTrialDialog trial={trial} onClose={close} /> : null}{open === "review" ? <ReviewTrialDialog trial={trial} onClose={close} /> : null}
    {open === "hold" ? <ReasonStep require={keys.holdTrial} title={`Put ${name} on hold?`} description="No work can be recorded until it is resumed." confirmLabel="Put on hold" done="Trial on hold" onClose={close} run={(reason) => hold({ ...audit, trialId, domainEntitiesRndTrialBatchesRndTrialReasonRequest: { reason } })} /> : null}
    {open === "resume" ? <ConfirmStep require={keys.holdTrial} title={`Resume ${name}?`} description="Work can go on from where it stopped." confirmLabel="Resume" done="Trial resumed" onClose={close} run={() => resume({ ...audit, trialId })} /> : null}
  </section>;
}

export function TrialPage() {
  const { id = "" } = useParams();
  return <Loaded query={rndApi.useGetApiV1RndTrialsByTrialIdQuery({ ...audit, trialId: id })} title="Trial" list={{ label: "Projects", to: paths.projects }}>{(trial) => <TrialView key={trial.id} trial={trial} />}</Loaded>;
}

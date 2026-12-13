import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { FileText, Play, Save } from "lucide-react";
import { useForm } from "react-hook-form";
import { Link } from "react-router";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { rndApi } from "@/shared/api/generated/rnd";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useAccess } from "@/shared/auth/use-access";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { InputTypes } from "@/shared/forms/input-types";
import { chosen, send } from "@/shared/hr/hr-records";
import { UnsavedChangesGuard } from "@/shared/navigation/unsaved-changes";
import { ActionForm } from "../components/action-form";
import { Panel } from "../components/record";
import { Rows, type RowKind } from "../components/rows";
import { ConfirmStep, useOpenDialog } from "../components/steps";
import { DocumentKind, documentKeys, keys } from "../lib/access";
import { audit, type Trial } from "../lib/api";
import { DocumentStatus, documentStatuses, word } from "../lib/labels";
import { paths } from "../lib/paths";
import { needed, optional, textOrNull } from "../lib/values";
import { StagePanel } from "./stage-panel";

const procedureKeys = documentKeys(DocumentKind.procedure);
/** Procedures written for the trial's own formula. A batch that counts towards a submission can only follow an approved one. */
export function useProcedureChoices(projectId: string, formulaId: string | undefined, approvedOnly: boolean) {
  const allowed = useAccess().allows(procedureKeys.view);
  const query = rndApi.useGetApiV1RndDocumentsQuery({ ...audit, kind: DocumentKind.procedure, projectId, page: 1, pageSize: 100 }, { skip: !allowed || !projectId });
  return useMemo(() => (query.data?.data ?? []).flatMap((row) => row.id && row.rndFormulationId === formulaId && (approvedOnly ? row.status === DocumentStatus.approved : (row.status ?? 0) <= DocumentStatus.approved)
    ? [{ value: row.id, label: `${row.title ?? ""} · ${row.code ?? ""} version ${row.version ?? 1} · ${word(documentStatuses, row.status)}` }] : []), [query.data, formulaId, approvedOnly]);
}

const chooseSchema = z.object({ procedure: chosen("Choose the procedure") });
function ChooseProcedureDialog({ trial, onClose }: { trial: Trial; onClose: () => void }) {
  const [choose] = rndApi.usePutApiV1RndTrialsByTrialIdProcedureMutation();
  const options = useProcedureChoices(trial.rndProjectId ?? "", trial.rndFormulationId, trial.isStrict ?? false);
  const form = useForm<z.infer<typeof chooseSchema>>({ resolver: zodResolver(chooseSchema), defaultValues: { procedure: null } });
  return <ActionForm require={keys.editTrial} title="Follow a procedure" description="Its stages replace the ones planned now. The procedure is fixed when the trial starts." form={form} submitLabel="Use procedure" done="Procedure chosen" onClose={onClose}
    fields={[{ type: InputTypes.SELECT, mode: "single", source: "sync", name: "procedure", label: "Procedure", required: true, options, placeholder: options.length ? "Select a procedure" : trial.isStrict ? "No approved procedure for this formula" : "No procedure for this formula", className: "md:col-span-2" }]}
    run={(values) => choose({ ...audit, trialId: trial.id ?? "", domainEntitiesRndTrialBatchesChooseRndTrialProcedureRequest: { procedureId: values.procedure?.value ?? "" } })} />;
}

interface PlannedStage { name: string; instructions: string | null; needsRelease: boolean }
const stageSchema = z.object({ name: needed("Name the stage", 255), instructions: optional(4000), needsRelease: z.boolean() });
const plannedKind: RowKind<PlannedStage, z.infer<typeof stageSchema>, null> = {
  title: "Stages", one: "stage", empty: "Choose a procedure, or add the stages here.", wide: true,
  columns: () => [{ id: "name", header: "Stage", text: (row) => row.name }, { id: "instructions", header: "Instructions", text: (row) => row.instructions }, { id: "release", header: "QC release", size: 120, text: (row) => row.needsRelease ? "Needed" : "No" }],
  schema: () => stageSchema, values: (row) => ({ name: row?.name ?? "", instructions: row?.instructions ?? "", needsRelease: row?.needsRelease ?? false }),
  fields: () => [{ type: InputTypes.TEXT, name: "name", label: "Stage", required: true, className: "md:col-span-2" }, { type: InputTypes.TEXTAREA, name: "instructions", label: "Instructions", rows: 5, className: "md:col-span-2" }, { type: InputTypes.CHECKBOX, name: "needsRelease", label: "QC must release a sample before the next stage", className: "md:col-span-2" }],
  row: (values) => ({ name: values.name, instructions: textOrNull(values.instructions), needsRelease: values.needsRelease }),
};

/** Before a trial starts: follow a procedure, or, for a lab trial, write the stages here. */
export function TrialPlan({ trial }: { trial: Trial }) {
  const access = useAccess(), permission = usePermissionAction(keys.editTrial), { open, show, close } = useOpenDialog<"procedure" | "start">();
  const [rows, setRows] = useState<readonly PlannedStage[] | null>(null), [saving, setSaving] = useState(false), [message, setMessage] = useState("");
  const [plan] = rndApi.usePutApiV1RndTrialsByTrialIdPlanMutation(), [start] = rndApi.usePostApiV1RndTrialsByTrialIdStartMutation();
  const trialId = trial.id ?? "", stages = trial.stages ?? [], own = !trial.procedureId && !trial.isStrict;
  const saved = stages.map((stage) => ({ name: stage.name ?? "", instructions: stage.instructions ?? null, needsRelease: stage.needsRelease ?? false }));
  const store = async () => {
    if (!rows || saving) return;
    setSaving(true);
    const failure = await send(permission.check, () => plan({ ...audit, trialId, domainEntitiesRndTrialBatchesPlanRndTrialRequest: { stages: [...rows] } }), "Plan saved");
    setMessage(failure ?? ""); setSaving(false);
    if (!failure) setRows(null);
  };
  const procedure = `${trial.procedureTitle ?? "Procedure"}, ${trial.procedureCode ?? ""} version ${trial.procedureVersion ?? 1}`;
  return <div className="min-w-0 space-y-5"><UnsavedChangesGuard when={rows !== null} />
    <Panel title="Plan" aside={<div className="flex flex-wrap gap-2"><PermissionGuard require={keys.editTrial}><Button type="button" size="sm" variant="outline" disabled={rows !== null} onClick={() => show("procedure")}><FileText />{trial.procedureId ? "Change procedure" : "Follow a procedure"}</Button></PermissionGuard>
      <PermissionGuard require={keys.startTrial}><Button type="button" size="sm" disabled={rows !== null || stages.length === 0} onClick={() => show("start")}><Play />Start trial</Button></PermissionGuard></div>}>
      <p className="text-sm text-muted-foreground">{trial.procedureId ? <>This trial follows {access.allows(procedureKeys.view) ? <Link className="underline underline-offset-2" to={paths.document(trial.procedureId)}>{procedure}</Link> : procedure}.</> : trial.isStrict ? "This batch must follow an approved procedure. Choose one to begin." : "Follow a procedure, or write the stages of this lab trial yourself."}</p></Panel>
    {own ? <><Rows kind={plannedKind} context={null} rows={rows ?? saved} onChange={permission.allowed && !saving ? setRows : undefined} />{message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
      {rows ? <div className="flex gap-2"><Button type="button" size="sm" disabled={saving || rows.length === 0} onClick={() => void store()}><Save />Save plan</Button><Button type="button" size="sm" variant="outline" disabled={saving} onClick={() => { setRows(null); setMessage(""); }}>Discard changes</Button></div> : null}</>
      : stages.map((stage) => <StagePanel key={stage.id} trial={trial} stage={stage} next={false} />)}
    {open === "procedure" ? <ChooseProcedureDialog trial={trial} onClose={close} /> : null}
    {open === "start" ? <ConfirmStep require={keys.startTrial} title={`Start ${trial.batchCode ?? "the trial"}?`} description="The formula and procedure are copied into the trial and can no longer change. Use a new version for later changes." confirmLabel="Start trial" done="Trial started" onClose={close} run={() => start({ ...audit, trialId })} /> : null}
  </div>;
}

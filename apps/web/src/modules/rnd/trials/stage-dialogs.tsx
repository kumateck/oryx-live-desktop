import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { rndApi } from "@/shared/api/generated/rnd";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { choiceSchema, chosen, sentDay, writtenDay } from "@/shared/hr/hr-records";
import { ActionForm } from "../components/action-form";
import { Rows } from "../components/rows";
import { testKind } from "../components/test-rows";
import { useMethodChoices } from "../documents/procedure";
import { keys } from "../lib/access";
import { audit, type Stage, type TestDefinition, type Trial } from "../lib/api";
import { EntryKind, StageStatus, choiceOf, choices, chosenNumber, sampleTypes } from "../lib/labels";
import { maybeNumber, needed, optional, orNull, textOrNull } from "../lib/values";
import type { EntryTarget } from "./entries";

const entrySchema = (target: EntryTarget) => z.object({ value: target.isText ? maybeNumber : z.number("Enter the value"), text: target.isText ? needed(target.kind === EntryKind.equipment ? "Enter the equipment number" : "Write what was done or seen") : z.string(), validUntil: z.date().nullable(), correctionReason: target.earlier ? needed("Say why the entry is corrected") : z.string() })
  .refine((values) => !target.needsCalibration || values.validUntil !== null, { path: ["validUntil"], message: "Enter the date its calibration ends" });
type EntryValues = z.infer<ReturnType<typeof entrySchema>>;
const textLabel = (kind: number, name: string) => kind === EntryKind.equipment ? "Equipment number" : kind === EntryKind.clearance ? "What was checked and cleared" : kind === EntryKind.note ? "Note" : name;
export function EntryDialog({ trialId, stage, target, onClose }: { trialId: string; stage: Stage; target: EntryTarget; onClose: () => void }) {
  const [record] = rndApi.usePostApiV1RndTrialsByTrialIdStagesAndStageIdEntriesMutation();
  const { earlier } = target;
  const form = useForm<EntryValues>({ resolver: zodResolver(entrySchema(target)), defaultValues: { value: Number.NaN, text: target.kind === EntryKind.equipment ? earlier?.text ?? "" : "", validUntil: writtenDay(earlier?.validUntil), correctionReason: "" } });
  const fields: WizardField<EntryValues>[] = [
    target.isText ? target.kind === EntryKind.equipment ? { type: InputTypes.TEXT, name: "text", label: "Equipment number", required: true } : { type: InputTypes.TEXTAREA, name: "text", label: textLabel(target.kind, target.name), required: true, rows: 4, className: "md:col-span-2" }
      : { type: InputTypes.NUMBER, name: "value", label: `${target.name}${target.unit ? `, ${target.unit}` : ""}`, required: true },
    ...(target.needsCalibration ? [{ type: InputTypes.DATE, name: "validUntil", label: "Calibration ends", required: true } as const] : []),
    ...(earlier ? [{ type: InputTypes.TEXTAREA, name: "correctionReason", label: "Why it is corrected", required: true, rows: 2, className: "md:col-span-2" } as const] : []),
  ];
  return <ActionForm require={keys.recordStage} title={`${earlier ? "Correct" : "Record"} ${target.name.toLowerCase()}`} description={[target.limit ? `The limit is ${target.limit}. A value outside it is recorded and raises a deviation.` : "Your name and the time are kept with the entry.", earlier ? "The earlier entry stays on record." : ""].join(" ").trim()}
    form={form} fields={fields} submitLabel={earlier ? "Save correction" : "Record"} done={`${target.name} recorded`} onClose={onClose}
    run={(values) => record({ ...audit, trialId, stageId: stage.id ?? "", domainEntitiesRndTrialBatchesRecordRndStageEntryRequest: { kind: target.kind, key: target.key, value: target.isText ? null : orNull(values.value), text: target.isText ? values.text.trim() : null, validUntil: target.needsCalibration && values.validUntil ? sentDay(values.validUntil) : null, correctsId: earlier?.id ?? null, correctionReason: earlier ? values.correctionReason.trim() : null } })} />;
}

const completeSchema = z.object({ notes: needed("Record what was done and seen", 4000) });
export function CompleteStageDialog({ trialId, stage, onClose }: { trialId: string; stage: Stage; onClose: () => void }) {
  const [complete] = rndApi.usePostApiV1RndTrialsByTrialIdStagesAndStageIdCompleteMutation();
  const form = useForm<z.infer<typeof completeSchema>>({ resolver: zodResolver(completeSchema), defaultValues: { notes: "" } });
  return <ActionForm require={keys.recordStage} title={`Complete ${stage.name ?? "the stage"}`} description="Calculations are worked out and kept with the stage. It cannot be changed afterwards." form={form} submitLabel="Complete stage" done="Stage completed" onClose={onClose}
    fields={[{ type: InputTypes.TEXTAREA, name: "notes", label: "What was done and seen", required: true, rows: 6, className: "md:col-span-2" }]} run={(values) => complete({ ...audit, trialId, stageId: stage.id ?? "", domainEntitiesRndTrialBatchesCompleteRndTrialStageRequest: { notes: values.notes } })} />;
}

const addSchema = z.object({ name: needed("Name the stage", 255), instructions: optional(4000), needsRelease: z.boolean(), reason: needed("Say why the stage is added"), before: choiceSchema.nullable() });
/** Adds a stage to a running trial, or repeats one that QC rejected. */
export function AddStageDialog({ trial, repeats, onClose }: { trial: Trial; repeats?: Stage | undefined; onClose: () => void }) {
  const [add] = rndApi.usePostApiV1RndTrialsByTrialIdStagesMutation();
  const planned = (trial.stages ?? []).filter((stage) => stage.status === StageStatus.planned).flatMap((stage) => stage.id ? [{ value: stage.id, label: `${stage.number ?? ""}. ${stage.name ?? "Stage"}` }] : []);
  const form = useForm<z.infer<typeof addSchema>>({ resolver: zodResolver(addSchema), defaultValues: { name: repeats ? `${repeats.name ?? "Stage"} (repeat)` : "", instructions: repeats?.instructions ?? "", needsRelease: Boolean(repeats), reason: "", before: null } });
  return <ActionForm require={keys.recordStage} title={repeats ? `Repeat ${repeats.name ?? "the stage"}` : "Add a stage"} description={repeats ? "It follows the same instructions and limits, and QC must release a sample from it." : "Use this for work the plan did not foresee."} form={form} submitLabel={repeats ? "Add repeat" : "Add stage"} done="Stage added" onClose={onClose}
    fields={[{ type: InputTypes.TEXT, name: "name", label: "Stage", required: true, className: "md:col-span-2" }, { type: InputTypes.TEXTAREA, name: "instructions", label: "Instructions", rows: 4, className: "md:col-span-2" },
      ...(repeats ? [] : [{ type: InputTypes.SELECT, mode: "single", source: "sync", name: "before", label: "Do it before", options: planned, placeholder: "After every other stage" } as const, { type: InputTypes.CHECKBOX, name: "needsRelease", label: "QC must release a sample before the next stage" } as const]),
      { type: InputTypes.TEXTAREA, name: "reason", label: "Why it is added", required: true, rows: 2, className: "md:col-span-2" }]}
    run={(values) => add({ ...audit, trialId: trial.id ?? "", domainEntitiesRndTrialBatchesAddRndTrialStageRequest: { name: values.name, instructions: textOrNull(values.instructions), needsRelease: values.needsRelease, reason: values.reason, repeatsStageId: repeats?.id ?? null, beforeStageId: values.before?.value ?? null } })} />;
}

const askSchema = z.object({ sampleType: chosen("Choose what the sample is"), holdsTrial: z.boolean(), purpose: needed("Say what the sample is for") });
/** Sends a sample from the running stage to QC. The stage's own tests are offered to start from. */
export function AskQcDialog({ trial, stage, onClose }: { trial: Trial; stage: Stage; onClose: () => void }) {
  const [ask] = rndApi.usePostApiV1RndTrialsByTrialIdTestRequestsMutation();
  const methods = useMethodChoices(trial.rndProjectId ?? "");
  const [tests, setTests] = useState<readonly TestDefinition[]>(stage.definition?.tests ?? []);
  const form = useForm<z.infer<typeof askSchema>>({ resolver: zodResolver(askSchema), defaultValues: { sampleType: choiceOf(sampleTypes, 0), holdsTrial: stage.needsRelease ?? false, purpose: "" } });
  return <ActionForm require={keys.requestTest} title={`Send a sample from ${stage.name ?? "this stage"} to QC`} description="QC takes or receives the sample, gives it an AR number, tests it and decides." form={form} wide disabled={tests.length === 0} submitLabel="Send to QC" done="Test request sent to QC" onClose={onClose}
    footnote={<Rows kind={testKind} context={{ methods }} rows={tests} onChange={setTests} />}
    fields={[{ type: InputTypes.SELECT, mode: "single", source: "sync", name: "sampleType", label: "Sample", required: true, options: choices(sampleTypes).filter((item) => item.value !== "4") }, { type: InputTypes.CHECKBOX, name: "holdsTrial", label: "The trial waits for QC's decision", description: stage.needsRelease ? "This stage needs a released sample before it can be completed." : "Leave this off to carry on while QC tests." },
      { type: InputTypes.TEXTAREA, name: "purpose", label: "What the sample is for", required: true, rows: 2, className: "md:col-span-2" }]}
    run={(values) => ask({ ...audit, trialId: trial.id ?? "", domainEntitiesRndTestRequestsCreateRndTestRequest: { rndTrialStageId: stage.id ?? "", sampleType: chosenNumber(sampleTypes, values.sampleType), holdsTrial: values.holdsTrial, purpose: values.purpose, tests: [...tests] } })} />;
}

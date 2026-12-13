import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { rndApi } from "@/shared/api/generated/rnd";
import { InputTypes } from "@/shared/forms/input-types";
import { choiceSchema, chosen } from "@/shared/hr/hr-records";
import { ActionForm, SignDialog, password, passwordNote } from "../components/action-form";
import { keys } from "../lib/access";
import { audit, type Trial } from "../lib/api";
import { NothingMade, OtherDisposition, StageStatus, choices, chosenNumber, dispositions, outcomes } from "../lib/labels";
import { maybeNumber, needed, optional, orNull, textOrNull } from "../lib/values";

const signField = { type: InputTypes.PASSWORD, name: "password", label: "Password", required: true, description: passwordNote, className: "md:col-span-2" } as const;
const productOptions = (trial: Trial) => choices(dispositions).filter((item) => item.value !== "1" || !trial.developmentUseOnly);

const endSchema = (leftOver: boolean) => z.object({ outcome: chosen("Choose the outcome"), conclusion: needed("Write the conclusion", 4000), actualYield: maybeNumber, disposition: chosen("Say what happens to the product"), note: optional(), remaining: leftOver ? needed("Say why these stages were not done") : z.string(), password })
  .superRefine((values, context) => {
    if (values.disposition?.value !== String(NothingMade) && !(values.actualYield >= 0)) context.addIssue({ code: "custom", path: ["actualYield"], message: "Enter the actual yield" });
    if (values.disposition?.value === String(OtherDisposition) && !values.note.trim()) context.addIssue({ code: "custom", path: ["note"], message: "Describe what happens to the product" });
  });
/** Marks the trial as ended. Work and QC releases can go on until this is signed. */
export function EndTrialDialog({ trial, onClose }: { trial: Trial; onClose: () => void }) {
  const [end] = rndApi.usePostApiV1RndTrialsByTrialIdEndMutation();
  const left = (trial.stages ?? []).filter((stage) => stage.status === StageStatus.planned).map((stage) => stage.name);
  const form = useForm<z.infer<ReturnType<typeof endSchema>>>({ resolver: zodResolver(endSchema(left.length > 0)), defaultValues: { outcome: null, conclusion: "", actualYield: Number.NaN, disposition: null, note: "", remaining: "", password: "" } });
  const disposition = useWatch({ control: form.control, name: "disposition" });
  const unit = trial.batchSizeUoM?.symbol ?? trial.batchSizeUoM?.name;
  return <ActionForm require={keys.endTrial} title={`End ${trial.batchCode ?? "the trial"}`} description="Your signature closes the record. Nothing can be added to the trial after this." form={form} wide submitLabel="Sign and end trial" done="Trial ended" onClose={onClose}
    fields={[{ type: InputTypes.SELECT, mode: "single", source: "sync", name: "outcome", label: "Outcome", required: true, options: choices(outcomes) }, { type: InputTypes.SELECT, mode: "single", source: "sync", name: "disposition", label: "What happens to the product", required: true, options: productOptions(trial) },
      ...(disposition?.value === String(NothingMade) ? [] : [{ type: InputTypes.NUMBER, name: "actualYield", label: `Actual yield${unit ? `, ${unit}` : ""}`, required: true, min: 0 } as const]), { type: InputTypes.TEXT, name: "note", label: "Note on the product", required: disposition?.value === String(OtherDisposition) },
      { type: InputTypes.TEXTAREA, name: "conclusion", label: "Conclusion", required: true, rows: 5, className: "md:col-span-2" }, ...(left.length ? [{ type: InputTypes.TEXTAREA, name: "remaining", label: `Why these stages were not done: ${left.join(", ")}`, required: true, rows: 2, className: "md:col-span-2" } as const] : []), signField]}
    run={(values) => end({ ...audit, trialId: trial.id ?? "", domainEntitiesRndTrialBatchesEndRndTrialRequest: { outcome: chosenNumber(outcomes, values.outcome), conclusion: values.conclusion, actualYield: values.disposition?.value === String(NothingMade) ? null : orNull(values.actualYield), productDisposition: chosenNumber(dispositions, values.disposition), productDispositionNote: textOrNull(values.note), remainingStagesReason: textOrNull(values.remaining), password: values.password } })} />;
}

const abortSchema = (started: boolean) => z.object({ reason: needed("Say why the trial is aborted"), disposition: choiceSchema.nullable().refine((value): boolean => !started || value !== null, "Say what happens to the product"), note: optional(), password })
  .refine((values) => values.disposition?.value !== String(OtherDisposition) || values.note.trim() !== "", { path: ["note"], message: "Describe what happens to the product" });
export function AbortTrialDialog({ trial, onClose }: { trial: Trial; onClose: () => void }) {
  const [abort] = rndApi.usePostApiV1RndTrialsByTrialIdAbortMutation();
  const started = Boolean(trial.startedAt);
  const form = useForm<z.infer<ReturnType<typeof abortSchema>>>({ resolver: zodResolver(abortSchema(started)), defaultValues: { reason: "", disposition: null, note: "", password: "" } });
  return <ActionForm require={keys.abortTrial} title={`Abort ${trial.batchCode ?? "the trial"}`} description="This stops the trial for good. Open test requests and unanswered material requests are cancelled. The record is kept." form={form} submitLabel="Sign and abort trial" done="Trial aborted" onClose={onClose}
    fields={[{ type: InputTypes.TEXTAREA, name: "reason", label: "Reason", required: true, rows: 4, className: "md:col-span-2" }, ...(started ? [{ type: InputTypes.SELECT, mode: "single", source: "sync", name: "disposition", label: "What happens to the product", required: true, options: productOptions(trial) } as const, { type: InputTypes.TEXT, name: "note", label: "Note on the product" } as const] : []), signField]}
    run={(values) => abort({ ...audit, trialId: trial.id ?? "", domainEntitiesRndTrialBatchesAbortRndTrialRequest: { reason: values.reason, ...(values.disposition ? { productDisposition: chosenNumber(dispositions, values.disposition) } : {}), productDispositionNote: textOrNull(values.note), password: values.password } })} />;
}

export function ReviewTrialDialog({ trial, onClose }: { trial: Trial; onClose: () => void }) {
  const [review] = rndApi.usePostApiV1RndTrialsByTrialIdReviewMutation();
  return <SignDialog require={keys.reviewTrial} title={`Review the record of ${trial.batchCode ?? "the trial"}`} description="Your signature means you read the whole record and it is complete, and its deviations are closed. The person who closed the trial cannot review it." submitLabel="Sign review" done="Record reviewed" onClose={onClose}
    run={(values) => review({ ...audit, trialId: trial.id ?? "", domainEntitiesRndTrialBatchesReviewRndTrialRecordRequest: { comment: textOrNull(values.comment), password: values.password } })} />;
}

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { rndApi } from "@/shared/api/generated/rnd";
import { InputTypes } from "@/shared/forms/input-types";
import { chosen } from "@/shared/hr/hr-records";
import { ActionForm, SignDialog } from "../components/action-form";
import { keys } from "../lib/access";
import { audit, type Deviation } from "../lib/api";
import { choiceOf, choices, chosenNumber, severities } from "../lib/labels";
import { needed } from "../lib/values";

/** What a deviation belongs to, besides its project. */
export interface DeviationSubject { trialId?: string | undefined; stageId?: string | undefined; studyId?: string | undefined; transferId?: string | undefined }

const raiseSchema = z.object({ description: needed("Say what happened") });
export function RaiseDeviationDialog({ projectId, subject = {}, about, onClose }: { projectId: string; subject?: DeviationSubject; about: string; onClose: () => void }) {
  const [raise] = rndApi.usePostApiV1RndDeviationsMutation();
  const form = useForm<z.infer<typeof raiseSchema>>({ resolver: zodResolver(raiseSchema), defaultValues: { description: "" } });
  return <ActionForm require={keys.raiseDeviation} title={`Raise a deviation on ${about}`} description="Record anything that did not go as written. It must be assessed, then closed by someone else." form={form} submitLabel="Raise deviation" done="Deviation raised" onClose={onClose}
    fields={[{ type: InputTypes.TEXTAREA, name: "description", label: "What happened", required: true, rows: 5, className: "md:col-span-2" }]}
    run={(values) => raise({ ...audit, domainEntitiesRndDeviationsRaiseRndDeviationRequest: { rndProjectId: projectId, rndTrialBatchId: subject.trialId ?? null, rndTrialStageId: subject.stageId ?? null, rndStabilityStudyId: subject.studyId ?? null, rndTechnologyTransferId: subject.transferId ?? null, description: values.description } })} />;
}

const assessSchema = z.object({ severity: chosen("Choose how serious it is"), rootCause: needed("Write the cause, or what was checked"), impact: needed("Say what it means for the product"), correctiveAction: needed("Say what was done, or why nothing is needed"), limitsToDevelopment: z.boolean() });
export function AssessDeviationDialog({ deviation, onClose }: { deviation: Deviation; onClose: () => void }) {
  const [assess] = rndApi.usePostApiV1RndDeviationsByIdAssessMutation();
  const form = useForm<z.infer<typeof assessSchema>>({ resolver: zodResolver(assessSchema), defaultValues: { severity: choiceOf(severities, deviation.severity), rootCause: deviation.rootCause ?? "", impact: deviation.impact ?? "", correctiveAction: deviation.correctiveAction ?? "", limitsToDevelopment: deviation.limitsToDevelopment ?? false } });
  return <ActionForm require={keys.assessDeviation} title={`Assess ${deviation.code ?? "the deviation"}`} description={deviation.description ?? ""} form={form} wide submitLabel="Save assessment" done="Deviation assessed" onClose={onClose}
    fields={[{ type: InputTypes.SELECT, mode: "single", source: "sync", name: "severity", label: "How serious", required: true, options: choices(severities) }, { type: InputTypes.TEXTAREA, name: "rootCause", label: "Cause", required: true, rows: 3, className: "md:col-span-2" },
      { type: InputTypes.TEXTAREA, name: "impact", label: "What it means for the product and the conclusions", required: true, rows: 3, className: "md:col-span-2" }, { type: InputTypes.TEXTAREA, name: "correctiveAction", label: "What was done", required: true, rows: 3, className: "md:col-span-2" },
      { type: InputTypes.CHECKBOX, name: "limitsToDevelopment", label: "The batch can be used for development only", description: "It can then no longer support a stability study, a transfer or a submission.", className: "md:col-span-2" }]}
    run={(values) => assess({ ...audit, id: deviation.id ?? "", domainEntitiesRndDeviationsAssessRndDeviationRequest: { severity: chosenNumber(severities, values.severity), rootCause: values.rootCause, impact: values.impact, correctiveAction: values.correctiveAction, limitsToDevelopment: values.limitsToDevelopment } })} />;
}

export function CloseDeviationDialog({ deviation, onClose }: { deviation: Deviation; onClose: () => void }) {
  const [finish] = rndApi.usePostApiV1RndDeviationsByIdCloseMutation();
  return <SignDialog require={keys.closeDeviation} title={`Close ${deviation.code ?? "the deviation"}`} description="Your signature means the assessment is right and nothing is left to do. Whoever raised or assessed it cannot close it." commentLabel="Why it can be closed" commentRequired submitLabel="Sign and close" done="Deviation closed" onClose={onClose}
    run={(values) => finish({ ...audit, id: deviation.id ?? "", domainEntitiesRndDeviationsCloseRndDeviationRequest: { closureNote: values.comment.trim(), password: values.password } })} />;
}

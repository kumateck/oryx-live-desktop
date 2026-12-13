import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { rndApi } from "@/shared/api/generated/rnd";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { chosen, dated, sentMoment } from "@/shared/hr/hr-records";
import { ActionForm, password, passwordNote } from "../components/action-form";
import { requirementText } from "../components/test-rows";
import { keys } from "../lib/access";
import { audit, type TestLine, type TestRequest } from "../lib/api";
import { LimitType, TestStatus, chosenNumber, testDecisions } from "../lib/labels";
import { useUnitChoices } from "../lib/options";
import { maybeNumber, needed, optional, orNull, positive, textOrNull } from "../lib/values";
import { latestResult } from "./test-columns";

const sampleSchema = z.object({ quantity: positive("Enter how much was taken"), unit: chosen("Choose the unit"), containers: z.number("Enter how many containers were sampled").int("Enter a whole number").min(1, "Enter how many containers were sampled"), note: optional() });
export function SampleDialog({ request, onClose }: { request: TestRequest; onClose: () => void }) {
  const [collect] = rndApi.usePostApiV1RndTestRequestsByIdSampleMutation(), units = useUnitChoices();
  const form = useForm<z.infer<typeof sampleSchema>>({ resolver: zodResolver(sampleSchema), defaultValues: { quantity: Number.NaN, unit: null, containers: 1, note: "" } });
  return <ActionForm require={keys.collectSample} title={`Take the sample for ${request.code ?? ""}`} description={`${request.batchCode ?? "Trial"}, ${request.stageName ?? ""}`} form={form} submitLabel="Record sample" done="Sample recorded" onClose={onClose}
    fields={[{ type: InputTypes.NUMBER, name: "quantity", label: "Quantity", required: true, min: 0 }, { type: InputTypes.SELECT, mode: "single", source: "sync", searchable: true, name: "unit", label: "Unit", required: true, options: units }, { type: InputTypes.NUMBER, name: "containers", label: "Containers sampled", required: true, min: 1 },
      { type: InputTypes.TEXTAREA, name: "note", label: "How it was taken", rows: 3, className: "md:col-span-2" }]}
    run={(values) => collect({ ...audit, id: request.id ?? "", domainEntitiesRndTestRequestsCollectRndTestSampleRequest: { sampleQuantity: values.quantity, sampleUoMId: values.unit?.value ?? "", containersSampled: values.containers, samplingNote: textOrNull(values.note) } })} />;
}

const receiveSchema = z.object({ arNumber: needed("Enter the AR number", 100) });
export function ReceiveDialog({ request, onClose }: { request: TestRequest; onClose: () => void }) {
  const [receive] = rndApi.usePostApiV1RndTestRequestsByIdReceiveMutation();
  const form = useForm<z.infer<typeof receiveSchema>>({ resolver: zodResolver(receiveSchema), defaultValues: { arNumber: "" } });
  return <ActionForm require={keys.receiveSample} title={`Receive the sample for ${request.code ?? ""}`} description="Give it QC's own AR number. Each number is used once." form={form} submitLabel="Receive sample" done="Sample received" onClose={onClose} fields={[{ type: InputTypes.TEXT, name: "arNumber", label: "AR number", required: true, className: "md:col-span-2" }]}
    run={(values) => receive({ ...audit, id: request.id ?? "", domainEntitiesRndTestRequestsReceiveRndTestSampleRequest: { arNumber: values.arNumber } })} />;
}

const resultSchema = (type: number, correcting: boolean) => z.object({ value: maybeNumber, observation: optional(), meets: z.enum(["", "yes", "no"]), instrument: optional(255), rawDataReference: needed("Say where the raw data is kept", 500), date: dated("Choose the day of the analysis"), time: z.string().min(1, "Enter the time"), correctionReason: optional() })
  .superRefine((values, context) => {
    const issue = (path: string, message: string) => context.addIssue({ code: "custom", path: [path], message });
    const limited = type === LimitType.minimum || type === LimitType.maximum || type === LimitType.range;
    if (limited && Number.isNaN(values.value)) issue("value", "Enter the value");
    if (type === LimitType.report && Number.isNaN(values.value) && !values.observation.trim()) issue("value", "Enter the value or describe the result");
    if (type === LimitType.description && !values.observation.trim()) issue("observation", "Describe what was seen");
    if (type === LimitType.description && !values.meets) issue("meets", "Say whether it meets the requirement");
    if (correcting && !values.correctionReason.trim()) issue("correctionReason", "Say why the result is corrected");
  });
type ResultValues = z.infer<ReturnType<typeof resultSchema>>;
const clock = (now: Date) => `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
export function ResultDialog({ request, test, onClose }: { request: TestRequest; test: TestLine; onClose: () => void }) {
  const [record] = rndApi.usePostApiV1RndTestRequestsByIdResultsMutation();
  const type = test.limitType ?? LimitType.report, earlier = latestResult(test), [now] = useState(() => new Date());
  const form = useForm<ResultValues>({ resolver: zodResolver(resultSchema(type, Boolean(earlier))), defaultValues: { value: Number.NaN, observation: "", meets: "", instrument: earlier?.instrument ?? "", rawDataReference: "", date: now, time: clock(now), correctionReason: "" } });
  const described = type === LimitType.description;
  const fields: WizardField<ResultValues>[] = [
    ...(described ? [{ type: InputTypes.RADIO, name: "meets", label: "Meets the requirement", options: [{ value: "yes", label: "Yes" }, { value: "no", label: "No" }], className: "md:col-span-2" } as const] : [{ type: InputTypes.NUMBER, name: "value", label: `Result${test.unit ? `, ${test.unit}` : ""}`, required: type !== LimitType.report } as const]),
    { type: InputTypes.TEXT, name: "instrument", label: "Instrument" }, { type: InputTypes.DATE, name: "date", label: "Analysed on", required: true }, { type: InputTypes.TIME, name: "time", label: "At", required: true },
    { type: InputTypes.TEXT, name: "rawDataReference", label: "Where the raw data is", required: true, placeholder: "Worksheet or notebook page", className: "md:col-span-2" }, { type: InputTypes.TEXTAREA, name: "observation", label: "Result in words", rows: 3, required: described, className: "md:col-span-2" },
    ...(earlier ? [{ type: InputTypes.TEXTAREA, name: "correctionReason", label: "Why the result is corrected", rows: 2, required: true, className: "md:col-span-2" } as const] : []),
  ];
  return <ActionForm require={keys.recordResult} title={`${earlier ? "Correct" : "Record"} ${test.name ?? "the result"}`} description={`Requirement: ${requirementText(test)}.${earlier ? " The earlier result stays on record." : ""}`} form={form} fields={fields} submitLabel={earlier ? "Save correction" : "Record result"} done="Result recorded" onClose={onClose}
    run={(values) => record({ ...audit, id: request.id ?? "", domainEntitiesRndTestRequestsRecordRndTestResultRequest: { testId: test.id ?? "", value: described ? null : orNull(values.value), observation: textOrNull(values.observation), meetsRequirement: described ? values.meets === "yes" : null, instrument: textOrNull(values.instrument), rawDataReference: values.rawDataReference,
      analysedAt: sentMoment(values.date, values.time) ?? now.toISOString(), correctsResultId: earlier?.id ?? null, correctionReason: earlier ? values.correctionReason.trim() : null } })} />;
}

/** The decisions QC can still make. The server has the last word, with the reason when it refuses one. */
export function openDecisions(request: TestRequest): number[] {
  const failed = (request.tests ?? []).some((test) => latestResult(test)?.passed === false);
  return !failed ? [0, 2] : request.rndStabilityStudyId ? [2] : [1, 2];
}
const decideSchema = z.object({ decision: chosen("Choose the decision"), note: optional(), password }).refine((values) => values.decision?.value === "0" || values.note.trim() !== "", { path: ["note"], message: "Give the reason for this decision" });
export function DecideDialog({ request, onClose }: { request: TestRequest; onClose: () => void }) {
  const [decide] = rndApi.usePostApiV1RndTestRequestsByIdDecideMutation();
  const options = openDecisions(request), corrected = (request.tests ?? []).some((test) => (test.results?.length ?? 0) > 1);
  const form = useForm<z.infer<typeof decideSchema>>({ resolver: zodResolver(decideSchema), defaultValues: { decision: null, note: "", password: "" } });
  return <ActionForm require={keys.decideTest} title={`Decide ${request.arNumber ?? request.code ?? "the sample"}`} description="Your signature is QC's decision on this sample. Whoever entered a result cannot decide it." form={form} submitLabel="Sign decision" done="Decision recorded" onClose={onClose}
    fields={[{ type: InputTypes.SELECT, mode: "single", source: "sync", name: "decision", label: "Decision", required: true, options: options.map((value) => ({ value: String(value), label: testDecisions[value] ?? "" })), className: "md:col-span-2", description: options.includes(0) ? "Every result meets its requirement." : "A result misses its requirement, so the sample cannot be released in full." },
      { type: InputTypes.TEXTAREA, name: "note", label: "Reason", rows: 3, className: "md:col-span-2", description: corrected ? "A result was corrected. Say why the corrected result is accepted." : "Needed unless the sample is released." }, { type: InputTypes.PASSWORD, name: "password", label: "Password", required: true, description: passwordNote, className: "md:col-span-2" }]}
    run={(values) => decide({ ...audit, id: request.id ?? "", domainEntitiesRndTestRequestsDecideRndTestRequest: { decision: chosenNumber(testDecisions, values.decision), note: textOrNull(values.note), password: values.password } })} />;
}
export const canCancel = (request: TestRequest) => !request.rndStabilityStudyId && (request.status ?? TestStatus.testing) < TestStatus.testing;

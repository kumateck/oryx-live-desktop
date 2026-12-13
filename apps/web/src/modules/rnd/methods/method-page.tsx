import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRightLeft, Check, Pencil, Play, Save, Settings2, Undo2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { useParams } from "react-router";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { rndApi } from "@/shared/api/generated/rnd";
import { DropdownButton } from "@/shared/actions";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { formatDateTime } from "@/shared/format/dates";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { send } from "@/shared/hr/hr-records";
import { PageHeader } from "@/shared/navigation/page-header";
import { UnsavedChangesGuard } from "@/shared/navigation/unsaved-changes";
import { ActionForm, SignDialog } from "../components/action-form";
import { Facts, Loaded, Panel, Status } from "../components/record";
import { Rows } from "../components/rows";
import { ConfirmStep, useOpenDialog } from "../components/steps";
import { RowList, cols } from "../components/tables";
import { keys } from "../lib/access";
import { audit, type Method, type Requirement } from "../lib/api";
import { MethodStatus, methodStatuses } from "../lib/labels";
import { paths } from "../lib/paths";
import { amount, limitText, maybeNumber, needed, optional, orNull, textOrNull } from "../lib/values";
import { MethodDialog, methodBody } from "./method-dialog";
import { currentResult, requirementKind } from "./requirement-rows";

const resultSchema = (judged: boolean, again: boolean) => z.object({ value: maybeNumber, observation: optional(), passed: z.enum(["", "yes", "no"]), rawDataReference: needed("Say where the raw data is", 500), correctionReason: optional() })
  .superRefine((values, context) => {
    if (!judged && Number.isNaN(values.value)) context.addIssue({ code: "custom", path: ["value"], message: "Enter the value" });
    if (judged && !values.observation.trim()) context.addIssue({ code: "custom", path: ["observation"], message: "Describe the result" });
    if (judged && !values.passed) context.addIssue({ code: "custom", path: ["passed"], message: "Say whether it meets the criterion" });
    if (again && !values.correctionReason.trim()) context.addIssue({ code: "custom", path: ["correctionReason"], message: "Say why this replaces the earlier result" });
  });
type ResultValues = z.infer<ReturnType<typeof resultSchema>>;
function ResultDialog({ projectId, method, requirement, onClose }: { projectId: string; method: Method; requirement: Requirement; onClose: () => void }) {
  const [record] = rndApi.usePostApiV1RndProjectsByRndProjectIdAnalyticalMethodsAndMethodIdRequirementsRequirementIdResultsMutation();
  const limit = limitText(requirement.lower, requirement.upper, requirement.unit), judged = limit === null, again = Boolean(requirement.results?.length);
  const form = useForm<ResultValues>({ resolver: zodResolver(resultSchema(judged, again)), defaultValues: { value: Number.NaN, observation: "", passed: "", rawDataReference: "", correctionReason: "" } });
  const fields: WizardField<ResultValues>[] = [
    ...(judged ? [{ type: InputTypes.RADIO, name: "passed", label: "Meets the criterion", options: [{ value: "yes", label: "Yes" }, { value: "no", label: "No" }], className: "md:col-span-2" } as const] : [{ type: InputTypes.NUMBER, name: "value", label: `Value${requirement.unit ? `, ${requirement.unit}` : ""}`, required: true, description: `Must be ${limit}.` } as const]),
    { type: InputTypes.TEXT, name: "rawDataReference", label: "Where the raw data is", required: true, placeholder: "Notebook 12, page 40" }, { type: InputTypes.TEXTAREA, name: "observation", label: "Result in words", rows: 3, required: judged, className: "md:col-span-2" },
    ...(again ? [{ type: InputTypes.TEXTAREA, name: "correctionReason", label: "Why this replaces the earlier result", rows: 2, required: true, className: "md:col-span-2" } as const] : []),
  ];
  return <ActionForm require={keys.recordMethodResult} title={`${again ? "Replace" : "Record"} ${requirement.name ?? "result"}`} description={requirement.criterion ?? ""} form={form} fields={fields} submitLabel="Record result" done="Result recorded" onClose={onClose}
    run={(values) => record({ ...audit, rndProjectId: projectId, methodId: method.id ?? "", requirementId: requirement.id ?? "", domainEntitiesRndAnalyticalMethodsRecordRndMethodResultRequest: { value: judged ? null : orNull(values.value), observation: textOrNull(values.observation), passed: judged ? values.passed === "yes" : null, rawDataReference: values.rawDataReference, correctionReason: again ? values.correctionReason.trim() : null } })} />;
}

const transferSchema = z.object({ stpNumber: needed("Enter the STP number", 100), description: optional() });
function TransferDialog({ projectId, method, onClose }: { projectId: string; method: Method; onClose: () => void }) {
  const [transfer] = rndApi.usePostApiV1RndProjectsByRndProjectIdAnalyticalMethodsAndMethodIdTransferMutation();
  const form = useForm<z.infer<typeof transferSchema>>({ resolver: zodResolver(transferSchema), defaultValues: { stpNumber: "", description: method.description ?? "" } });
  return <ActionForm require={keys.transferMethod} title="Transfer the method to QC" description="It becomes a standard test procedure that QC can use. Someone other than the validator must do this." form={form} submitLabel="Transfer to QC" done="Method transferred to QC" onClose={onClose}
    fields={[{ type: InputTypes.TEXT, name: "stpNumber", label: "STP number", required: true, className: "md:col-span-2" }, { type: InputTypes.TEXTAREA, name: "description", label: "Description", rows: 3, className: "md:col-span-2" }]}
    run={(values) => transfer({ ...audit, rndProjectId: projectId, methodId: method.id ?? "", domainEntitiesRndAnalyticalMethodsTransferRndAnalyticalMethodRequest: { stpNumber: values.stpNumber, description: textOrNull(values.description) } })} />;
}

/** The requirements of a draft, changed together and saved once. */
function DraftRequirements({ method, projectId }: { method: Method; projectId: string }) {
  const [rows, setRows] = useState<readonly Requirement[] | null>(null);
  const [saving, setSaving] = useState(false), [message, setMessage] = useState("");
  const [save] = rndApi.usePutApiV1RndProjectsByRndProjectIdAnalyticalMethodsAndMethodIdMutation();
  const permission = usePermissionAction(keys.editMethod);
  const store = async () => {
    if (!rows || saving) return;
    setSaving(true);
    const failure = await send(permission.check, () => save({ ...audit, rndProjectId: projectId, methodId: method.id ?? "", domainEntitiesRndAnalyticalMethodsCreateRndAnalyticalMethodRequest: methodBody({ ...method, requirements: [...rows] }) }), "Requirements saved");
    setMessage(failure ?? ""); setSaving(false);
    if (!failure) setRows(null);
  };
  return <div className="min-w-0 space-y-2"><UnsavedChangesGuard when={rows !== null} /><Rows kind={requirementKind} context={null} rows={rows ?? method.requirements ?? []} onChange={permission.allowed && !saving ? setRows : undefined} />
    {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
    {rows ? <div className="flex gap-2"><Button type="button" size="sm" disabled={saving} onClick={() => void store()}><Save />Save requirements</Button><Button type="button" size="sm" variant="outline" disabled={saving} onClick={() => setRows(null)}>Discard changes</Button></div> : null}</div>;
}

function MethodView({ method, projectId }: { method: Method; projectId: string }) {
  const { open, show, close } = useOpenDialog<"edit" | "start" | "draft" | "validate" | "transfer">();
  const [recording, setRecording] = useState<Requirement | null>(null);
  const [status] = rndApi.usePutApiV1RndProjectsByRndProjectIdAnalyticalMethodsAndMethodIdStatusMutation(), [validate] = rndApi.usePostApiV1RndProjectsByRndProjectIdAnalyticalMethodsAndMethodIdValidateMutation();
  const own = { ...audit, rndProjectId: projectId, methodId: method.id ?? "" }, draft = method.status === MethodStatus.draft, validating = method.status === MethodStatus.validating, title = method.methodName ?? "Analytical method";
  const move = (next: 0 | 1) => () => status({ ...own, domainEntitiesRndAnalyticalMethodsUpdateRndAnalyticalMethodStatusRequest: { status: next } });
  const evidence = cols<Requirement>([...requirementKind.columns(null),
    { id: "result", header: "Latest result", text: (row) => { const result = currentResult(row); return result ? amount(result.value, row.unit) ?? result.observation : "Not recorded"; } },
    { id: "met", header: "Met", size: 80, text: (row) => { const result = currentResult(row); return result ? result.passed ? "Yes" : "No" : "–"; } }, { id: "raw", header: "Raw data", text: (row) => currentResult(row)?.rawDataReference },
    { id: "by", header: "Recorded by", text: (row) => currentResult(row)?.recordedByName }],
    validating ? (row) => ({ label: row.name ?? "requirement", items: [{ id: "record", label: row.results?.length ? "Replace result" : "Record result", icon: Pencil, require: keys.recordMethodResult, onSelect: () => setRecording(row) }] }) : undefined);
  const earlier = (method.requirements ?? []).flatMap((row) => [...(row.results ?? [])].sort((a, b) => (a.entryNumber ?? 0) - (b.entryNumber ?? 0)).map((result) => ({ id: result.id, requirement: row.name, unit: row.unit, ...result })));
  return <section className="page-fill">
    <PageHeader title={title} crumbs={[{ label: "Projects", to: paths.projects }, { label: "Analytical methods", to: paths.project(projectId, "methods") }, { label: title }]} actions={<DropdownButton label="Method actions" icon={Settings2} items={[
      draft && { id: "edit", label: "Edit details", icon: Pencil, require: keys.editMethod, onSelect: () => show("edit") }, draft && { id: "start", label: "Start validation", icon: Play, require: keys.editMethod, onSelect: () => show("start") },
      validating && { id: "validate", label: "Sign as validated", icon: Check, require: keys.validateMethod, onSelect: () => show("validate") }, validating && { id: "draft", label: "Back to draft", icon: Undo2, require: keys.editMethod, onSelect: () => show("draft") },
      method.status === MethodStatus.validated && { id: "transfer", label: "Transfer to QC", icon: ArrowRightLeft, require: keys.transferMethod, onSelect: () => show("transfer") }]} />} />
    <div><Status words={methodStatuses} value={method.status} tone={(method.status ?? 0) >= MethodStatus.validated ? "default" : "secondary"} /></div>
    <Facts facts={[["Tests", method.product?.name ?? method.material?.name], ["Technique", method.technique], ["What it is for", method.purpose], ["Description", method.description], ["Validated by", method.validatedBy ? [`${method.validatedBy.firstName ?? ""} ${method.validatedBy.lastName ?? ""}`.trim(), formatDateTime(method.validatedAt)].filter(Boolean).join(", ") : "Not validated"], ["Transferred to QC", formatDateTime(method.transferredAt) ?? "Not transferred"]]} />
    {draft ? <DraftRequirements key={method.id} method={method} projectId={projectId} /> : <Panel title={requirementKind.title}><RowList label={requirementKind.title} rows={method.requirements} columns={evidence} rowId={(row) => row.id ?? ""} empty="No requirements." /></Panel>}
    {earlier.length ? <Panel title="Every result recorded"><RowList label="Every result recorded" rows={earlier} rowId={(row) => row.id ?? ""} empty="" columns={cols<(typeof earlier)[number]>([{ id: "requirement", header: "Characteristic", text: (row) => row.requirement }, { id: "entry", header: "Entry", size: 80, text: (row) => row.entryNumber }, { id: "value", header: "Result", text: (row) => [amount(row.value, row.unit), row.observation].filter(Boolean).join(": ") },
      { id: "met", header: "Met", size: 80, text: (row) => row.passed ? "Yes" : "No" }, { id: "why", header: "Why it replaced the earlier one", text: (row) => row.correctionReason }, { id: "by", header: "Recorded", text: (row) => [row.recordedByName, formatDateTime(row.recordedAt)].filter(Boolean).join(", ") }])} /></Panel> : null}
    {open === "edit" ? <MethodDialog projectId={projectId} method={method} onClose={close} /> : null}{open === "transfer" ? <TransferDialog projectId={projectId} method={method} onClose={close} /> : null}{recording ? <ResultDialog projectId={projectId} method={method} requirement={recording} onClose={() => setRecording(null)} /> : null}
    {open === "start" ? <ConfirmStep require={keys.editMethod} title="Start validation?" description="The requirements are fixed while results are recorded against them." confirmLabel="Start validation" done="Validation started" onClose={close} run={move(MethodStatus.validating)} /> : null}
    {open === "draft" ? <ConfirmStep require={keys.editMethod} title="Take the method back to draft?" description="You can then change its details and requirements. Changing the requirements means recording their results again; the earlier results are kept on record." confirmLabel="Back to draft" done="Method is a draft again" onClose={close} run={move(MethodStatus.draft)} /> : null}
    {open === "validate" ? <SignDialog require={keys.validateMethod} title={`Validate ${title}`} description="Your signature means every requirement was met and the evidence supports it. Anyone who recorded a result cannot sign." submitLabel="Sign as validated" done="Method validated" onClose={close} run={(values) => validate({ ...own, domainEntitiesRndAnalyticalMethodsValidateRndAnalyticalMethodRequest: { comment: textOrNull(values.comment), password: values.password } })} /> : null}
  </section>;
}

export function MethodPage() {
  const { id: projectId = "", methodId = "" } = useParams();
  const query = rndApi.useGetApiV1RndProjectsByRndProjectIdAnalyticalMethodsAndMethodIdQuery({ ...audit, rndProjectId: projectId, methodId });
  return <Loaded query={query} title="Analytical method" list={{ label: "Project", to: paths.project(projectId, "methods") }}>{(method) => <MethodView key={method.id} method={method} projectId={projectId} />}</Loaded>;
}

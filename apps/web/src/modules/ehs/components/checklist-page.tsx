import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { Tabs, useTabParam, type TabItem } from "@/shared/detail/tabs";
import { apiErrorCode, apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { PageHeader } from "@/shared/navigation/page-header";
import { UnsavedChangesGuard } from "@/shared/navigation/unsaved-changes";
import { FormPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { inspectionAudit, useAddChecklistMutation, useChecklistHistoryQuery, useChecklistQuery, useEditChecklistMutation } from "../api/inspection-api";
import { checklistKeys, checklistPath, checklistsPath, checklistUses, hasOptions, questionTypeOption, type ChecklistUse, type QuestionType } from "../lib/inspections";
import { optionsOf } from "../lib/reports";
import { checklistFormSchema, checklistSchema, optionLines, type Checklist, type ChecklistValues } from "../schemas/inspection-schema";
import { newQuestion, QuestionsEditor } from "./questions-editor";
import { RecordProblem } from "./record-problem";
import { HistoryOf } from "./report-history";

type TabId = "questions" | "history";
const tabs: TabItem<TabId>[] = [{ id: "questions", label: "Questions" }, { id: "history", label: "History" }];
const uses = optionsOf(checklistUses);
const valuesOf = (checklist: Checklist | null): ChecklistValues => ({ version: checklist?.version ?? 0, name: checklist?.name ?? "", description: checklist?.description ?? "", usedFor: uses.find((item) => item.value === String(checklist?.usedFor ?? 0)) ?? null, active: checklist?.active ?? true,
  questions: checklist?.questions.map((item) => ({ questionId: item.id, section: item.section ?? "", text: item.text, type: questionTypeOption(item.type), options: item.options.join("\n"), required: item.required })) ?? [newQuestion()] });
const sentOf = (values: ChecklistValues) => ({ name: values.name, description: values.description || null, usedFor: Number(values.usedFor?.value) as ChecklistUse, active: values.active, version: values.version, questions: values.questions.map((item) => {
  const type = Number(item.type?.value) as QuestionType;
  return { id: item.questionId, section: item.section || null, text: item.text, type, options: hasOptions(type) ? optionLines(item.options) : [], required: item.required };
}) });

function History({ id }: { id: string }) { return <HistoryOf query={useChecklistHistoryQuery({ ...inspectionAudit, id })} />; }

function Editor({ checklist }: { checklist: Checklist | null }) {
  const navigate = useNavigate();
  const form = useForm<ChecklistValues>({ resolver: zodResolver(checklistFormSchema), defaultValues: valuesOf(checklist) });
  const permission = usePermissionAction(checklist ? checklistKeys.edit : checklistKeys.create), editable = permission.allowed;
  const [add] = useAddChecklistMutation(), [edit] = useEditChecklistMutation();
  const [tab, setTab] = useTabParam(tabs, "questions");
  const [busy, setBusy] = useState(false), [message, setMessage] = useState(""), [outdated, setOutdated] = useState(false), [made, setMade] = useState<string | null>(null);
  const { isDirty } = form.formState;
  // The form follows what the server holds until somebody changes something here.
  useEffect(() => { if (checklist && !form.formState.isDirty) form.reset(valuesOf(checklist)); }, [checklist, form]);
  useEffect(() => { if (made) void navigate(checklistPath(made), { replace: true }); }, [made, navigate]);
  const fields: WizardField<ChecklistValues>[] = [
    { type: InputTypes.TEXT, name: "name", label: "Name", required: true, disabled: !editable }, { type: InputTypes.SWITCH, name: "active", label: "New inspections or audits can use it", disabled: !editable, description: "When off, those already made go on as they are." },
    { type: InputTypes.SELECT, mode: "single", source: "sync", name: "usedFor", label: "Used for", required: true, options: uses, disabled: !editable },
    { type: InputTypes.TEXTAREA, name: "description", label: "Description", rows: 2, disabled: !editable, className: "md:col-span-2" },
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check();
    setMessage(denied ?? ""); setOutdated(false);
    if (denied) return;
    setBusy(true);
    const domainEntitiesEhsSaveEhsChecklistRequest = sentOf(values);
    const result = checklist ? await edit({ ...inspectionAudit, id: checklist.id, domainEntitiesEhsSaveEhsChecklistRequest }) : await add({ ...inspectionAudit, domainEntitiesEhsSaveEhsChecklistRequest });
    setBusy(false);
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); setOutdated(apiErrorCode(result.error) === "Ehs.Changed"); return; }
    // Clean from here on, so what the server now holds, with the new questions, fills the form.
    form.reset(values);
    toast.success(checklist ? "Checklist saved" : "Checklist added");
    if (!checklist) setMade(String(result.data));
  }, () => setMessage("Some questions are not complete. Look at the ones marked in red."));
  const editor = <form noValidate onSubmit={(event) => { void submit(event); }} className="max-w-3xl space-y-4">
    <fieldset disabled={busy} className="space-y-4"><FormWizard form={form} fields={fields} className="md:grid-cols-2" /><QuestionsEditor form={form} editable={editable} /></fieldset>
    {message ? <div role="alert" className="flex flex-wrap items-center gap-3 text-sm"><p className="text-destructive">{message}</p>
      {outdated && checklist ? <Button type="button" size="sm" variant="outline" onClick={() => { form.reset(valuesOf(checklist)); setMessage(""); setOutdated(false); }}>Show the current checklist</Button> : null}</div> : null}
    {editable ? <Button type="submit" disabled={busy || !isDirty}>{busy ? <><Spinner />Saving…</> : checklist ? "Save checklist" : "Add checklist"}</Button> : <p className="text-sm text-muted-foreground">You can view this checklist but not change it.</p>}
  </form>;
  return <section className="min-w-0 space-y-4">
    <PageHeader title={checklist?.name ?? "New checklist"} crumbs={[{ label: "Checklists", to: checklistsPath }, { label: checklist?.name ?? "New" }]} />
    {checklist?.used ? <p className="text-sm text-muted-foreground">Inspections or audits were made from this checklist. They keep the questions they have.</p> : null}
    {checklist ? <Tabs label={`Parts of ${checklist.name}`} tabs={tabs} active={tab} onSelect={setTab}>{tab === "questions" ? editor : <History id={checklist.id} />}</Tabs> : editor}
    <UnsavedChangesGuard when={isDirty} />
  </section>;
}

/** Makes a checklist. */
export function NewChecklistPage() { return <Editor checklist={null} />; }

/** One checklist to read or change. */
export function ChecklistPage() {
  const { id = "" } = useParams();
  const query = useChecklistQuery({ ...inspectionAudit, id }, { skip: !id });
  const checklist = useMemo(() => { const parsed = checklistSchema.safeParse(query.data); return parsed.success ? parsed.data : null; }, [query.data]);
  if (query.isLoading) return <FormPageSkeleton label="Loading the checklist" sections={[3, 6]} />;
  if (!checklist) return <RecordProblem title="This checklist is unavailable" message={query.error ? apiErrorMessage(query.error) : "The server returned a checklist this app could not read."} back={{ to: checklistsPath, label: "Checklists" }} onRetry={() => void query.refetch()} />;
  return <Editor key={checklist.id} checklist={checklist} />;
}

import { useParams, useSearchParams } from "react-router";
import { useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { ReasonDialog } from "@/shared/actions/reason-dialog";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { PageHeader } from "@/shared/navigation/page-header";
import { FormPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { useTemplateEditor, type TemplateFormValues } from "../hooks/use-template-editor";
import { templatePermissions, templatesPath, templateTypes } from "../lib/templates";

/** Templates are made for analytical raw data; an older specification template keeps its type. */
const usedFor = (value: string | undefined) => (templateTypes.find((entry) => entry.value === value) ?? templateTypes[0]).label;
import { SectionsEditor } from "./sections-editor";

const approvalNotice = (specifications: number) => specifications === 0 ? "The change is kept in the history of the limits."
  : `${String(specifications)} ${specifications === 1 ? "specification uses this template and needs" : "specifications use this template and need"} approval again after this change.`;

const fields: WizardField<TemplateFormValues>[] = [
  { type: InputTypes.TEXT, name: "name", label: "Template name", required: true, placeholder: "e.g. Paracetamol tablets ARD" },
];

function TemplateEditor({ templateId, copyFrom }: { templateId: string | null; copyFrom: string | null }) {
  const editor = useTemplateEditor(templateId, copyFrom);
  const type = useWatch({ control: editor.form.control, name: "type" });
  // Reading the errors here subscribes this component to them; a host that watches values must, or its fields show no messages.
  void editor.form.formState.errors;
  if (editor.loading) return <FormPageSkeleton label="Loading template" />;
  if (editor.error) return <div role="alert" className="mx-auto max-w-md space-y-3 py-12 text-center"><h1 className="text-lg font-semibold">Template unavailable</h1><p className="text-sm text-muted-foreground">{editor.error}</p>
    <div className="flex justify-center gap-2"><Button size="sm" variant="outline" onClick={editor.retry}>Retry</Button><Button size="sm" onClick={editor.cancel}>Templates</Button></div></div>;
  const title = templateId ? "Edit template" : editor.copying ? "Copy template" : "New template";
  return <article className="min-w-0 space-y-4">
    <PageHeader title={title} crumbs={[{ label: "Templates", to: templatesPath }, { label: title }]} actions={<PermissionGuard require={templateId ? templatePermissions.edit : templatePermissions.create}>
      <Button type="button" variant="outline" onClick={editor.cancel}>Cancel</Button>
      <Button type="submit" form="template-editor" disabled={editor.saving}>{editor.saving ? <><Spinner />Saving…</> : templateId ? "Save template" : "Create template"}</Button></PermissionGuard>} />
    <form id="template-editor" noValidate onSubmit={(event) => void editor.submit(event)} className="space-y-4">
      <div className="grid gap-4 rounded-lg border bg-card p-4 md:grid-cols-2"><FormWizard form={editor.form} fields={fields} />
        <div className="min-w-0 space-y-1.5"><p className="text-sm font-medium">Used for</p><p className="flex h-9 items-center rounded-md border bg-muted/40 px-3 text-sm">{usedFor(type?.value)}</p>
          <p className="text-xs text-muted-foreground">Analytical raw data sheets are filled in when a batch is tested.</p></div></div>
      {editor.message ? <p role="alert" className="text-sm text-destructive">{editor.message}</p> : null}
      {editor.limits.error ? <p role="alert" className="text-sm text-destructive">The acceptance limits could not be loaded, so they cannot be changed here: {editor.limits.error} Open the template again to retry.</p> : null}
      <SectionsEditor sections={editor.sections} setSections={editor.setSections} formType={type?.value === "1" ? 1 : 0} limitMode={editor.limits.mode} />
    </form>
    {editor.asking ? <ReasonDialog title="Save changed limits" label="Reason for changing the limits" placeholder="e.g. Updated to the BP 2026 monograph" minLength={10} confirmVariant="default" confirmLabel="Save template" busyLabel="Saving…"
      description={approvalNotice(editor.limits.specifications)} require={templatePermissions.editLimits} onConfirm={editor.confirmReason} onClose={editor.cancelReason} /> : null}
  </article>;
}

export function TemplateEditorPage() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const copyFrom = id ? null : params.get("copyFrom");
  return <TemplateEditor key={`${id ?? "new"}:${copyFrom ?? ""}`} templateId={id ?? null} copyFrom={copyFrom} />;
}

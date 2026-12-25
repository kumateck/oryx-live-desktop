import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import { reportAudit, useReportChanges } from "../api/report-api";
import { openChoices, optionOf, useEhsOptions } from "../hooks/use-choices";
import { useDiscard } from "../hooks/use-discard";
import { fullFields, fullValues, sentBasics } from "../lib/report-fields";
import { incident, reportKinds } from "../lib/reports";
import { fullReportSchema, type FullReportValues, type Report } from "../schemas/report-schema";

/** The EHS team completes the details. */
export function EditReportDialog({ report, onClose }: { report: Report; onClose: () => void }) {
  const info = reportKinds[report.kind];
  // Kept from when the dialog opened: a change by somebody else since then must be refused, not overwritten.
  const [version] = useState(report.version);
  const { options } = useEhsOptions();
  const { save } = useReportChanges(report.kind);
  const permission = usePermissionAction(info.keys.edit);
  const schema = useMemo(() => fullReportSchema(report.kind), [report.kind]);
  const form = useForm<FullReportValues>({ resolver: zodResolver(schema), defaultValues: fullValues(report) });
  const [busy, setBusy] = useState(false), [message, setMessage] = useState("");
  const { close, notice } = useDiscard(form.formState.isDirty, onClose);
  const fields = useMemo(() => fullFields({ kind: report.kind, sites: (options?.sites ?? []).map(optionOf), departments: (options?.departments ?? []).map(optionOf),
    types: openChoices((report.kind === incident ? options?.incidentTypes : options?.observationTypes) ?? [], report.types), severities: openChoices(options?.severities ?? [], report.severity ? [report.severity] : []) }), [options, report]);
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check();
    setMessage(denied ?? "");
    if (denied) return;
    setBusy(true);
    const result = await save({ ...reportAudit, id: report.id, domainEntitiesEhsSaveEhsReportRequest: { ...sentBasics(values), version, departmentId: values.department?.value ?? null, typeIds: values.types.map((type) => type.value),
      severityId: values.severity?.value ?? null, workRelated: Number(values.workRelated) as 0 | 1 | 2, rootCause: values.rootCause || null, notes: values.notes || null } });
    setBusy(false);
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Details saved");
    onClose();
  });
  return <FormDialog wide allowed={permission.allowed && Boolean(options)} title={`Edit ${report.number}`} description="Every change is kept in the history." form={form} fields={fields} submitLabel="Save details" busy={busy} message={message} footnote={notice} onClose={close} onSubmit={(event) => { void submit(event); }} />;
}

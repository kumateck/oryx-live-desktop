import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { useAccess } from "@/shared/auth/use-access";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard-types";
import { InputTypes } from "@/shared/forms/input-types";
import { regulationAudit, useCheckRegulationMutation } from "../api/compliance-api";
import { useDiscard } from "../hooks/use-discard";
import { useFilesAfter } from "../hooks/use-files-after";
import { dayDate, dayValue } from "../lib/actions";
import { checkResultLabels, regulationKeys, regulationMet, type CheckResult } from "../lib/compliance";
import { fileAccept, fileKeys, largestFile, optionsOf } from "../lib/reports";
import { checkFormSchema, type CheckValues, type Regulation } from "../schemas/compliance-schema";

const wide = "md:col-span-2", results = optionsOf(checkResultLabels);
/** Records whether the company meets a regulation. */
export function CheckDialog({ regulation, onClose }: { regulation: Regulation; onClose: () => void }) {
  const [start] = useState(() => ({ version: regulation.version, last: regulation.lastChecked ? dayDate(regulation.lastChecked) : null, today: dayDate(dayValue(new Date())) }));
  const { has } = useAccess(), permission = usePermissionAction(regulationKeys.check);
  const [record] = useCheckRegulationMutation(), { saved, send } = useFilesAfter("Assessment");
  const schema = useMemo(() => checkFormSchema(start.last, start.today), [start]);
  const form = useForm<CheckValues>({ resolver: zodResolver(schema), defaultValues: { day: start.today, result: null, comment: "", nextCheck: null, files: [] } });
  const result = useWatch({ control: form.control, name: "result" });
  const [busy, setBusy] = useState(false), [message, setMessage] = useState("");
  const { close, notice } = useDiscard(form.formState.isDirty && !saved, onClose);
  const fields: WizardField<CheckValues>[] = [
    ...(saved ? [] : [
      { type: InputTypes.SELECT, mode: "single", source: "sync", name: "result", label: "Does the company meet it?", required: true, options: results, placeholder: "Choose the result", className: wide },
      { type: InputTypes.DATE, name: "day", label: "Day of the check", required: true }, { type: InputTypes.DATE, name: "nextCheck", label: "Next check", required: true },
      { type: InputTypes.TEXTAREA, name: "comment", label: "Comment", required: result !== null && Number(result.value) !== regulationMet, rows: 3, className: wide, description: "What was looked at, and what is missing." },
    ] satisfies WizardField<CheckValues>[]),
    ...(has(fileKeys.add) ? [{ type: InputTypes.UPLOAD, mode: "multiple", name: "files", label: "Files", accept: fileAccept, maxSizeBytes: largestFile, className: wide, description: "Photos, PDF, .docx or .xlsx, up to 10 MB each." }] satisfies WizardField<CheckValues>[] : []),
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check();
    setMessage(denied ?? "");
    if (denied || !values.day || !values.nextCheck || !values.result) return;
    setBusy(true);
    try {
      let id = saved;
      if (!id) {
        const answer = await record({ ...regulationAudit, id: regulation.id, domainEntitiesEhsCreateEhsAssessmentRequest: { day: dayValue(values.day), result: Number(values.result.value) as CheckResult, comment: values.comment || null, nextCheck: dayValue(values.nextCheck), version: start.version } });
        if ("error" in answer) { setMessage(apiErrorMessage(answer.error)); return; }
        id = String(answer.data);
      }
      const { left, problem } = await send(id, values.files);
      form.setValue("files", left);
      if (problem) { setMessage(`The check is saved, but not every file. ${problem}`); return; }
      toast.success("Check recorded");
      onClose();
    } finally { setBusy(false); }
  });
  return <FormDialog allowed={permission.allowed} title={`Check ${regulation.reference}`} description="A check cannot be changed afterwards. When something changes, record a new one." form={form} fields={fields} submitLabel={saved ? "Add files" : "Record check"} busy={busy} message={message} footnote={notice}
    onClose={close} onSubmit={(event) => { void submit(event); }} />;
}

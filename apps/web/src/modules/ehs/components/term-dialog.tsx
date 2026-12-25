import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useAccess } from "@/shared/auth/use-access";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard-types";
import { InputTypes } from "@/shared/forms/input-types";
import { licenceAudit, useAddTermMutation, useRenewalAppliedMutation } from "../api/compliance-api";
import { useDiscard } from "../hooks/use-discard";
import { useFilesAfter } from "../hooks/use-files-after";
import { dayDate, dayValue } from "../lib/actions";
import { licenceKeys } from "../lib/compliance";
import { fileAccept, fileKeys, largestFile } from "../lib/reports";
import { renewalFormSchema, termFormSchema, type Licence, type RenewalValues, type TermValues } from "../schemas/compliance-schema";

const wide = "md:col-span-2";
/** The day after the last recorded one, where a renewal usually starts. */
function nextStart(licence: Licence) {
  const days = licence.terms.filter((term) => !term.withdrawnAt).map((term) => term.lastDay);
  const last = days.includes(null) ? null : days.filter((day) => day !== null).sort().at(-1);
  if (!last) return null;
  const day = dayDate(last);
  return new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1);
}

/** Records that a licence was granted or renewed. */
export function TermDialog({ licence, onClose }: { licence: Licence; onClose: () => void }) {
  const [start] = useState(() => ({ version: licence.version, firstDay: nextStart(licence) }));
  const { has } = useAccess(), permission = usePermissionAction(licenceKeys.renew);
  const [add] = useAddTermMutation(), { saved, send } = useFilesAfter("LicenceTerm");
  const form = useForm<TermValues>({ resolver: zodResolver(termFormSchema), defaultValues: { documentNumber: "", firstDay: start.firstDay, lastDay: null, files: [] } });
  const [busy, setBusy] = useState(false), [message, setMessage] = useState("");
  const { close, notice } = useDiscard(form.formState.isDirty && !saved, onClose);
  const fields: WizardField<TermValues>[] = [
    ...(saved ? [] : [
      { type: InputTypes.TEXT, name: "documentNumber", label: "Document number", required: true, className: wide },
      { type: InputTypes.DATE, name: "firstDay", label: "First day", required: true }, { type: InputTypes.DATE, name: "lastDay", label: "Last day", placeholder: "Does not run out", description: "The last day it counts. Leave empty when it does not run out." },
    ] satisfies WizardField<TermValues>[]),
    ...(has(fileKeys.add) ? [{ type: InputTypes.UPLOAD, mode: "multiple", name: "files", label: "The document", accept: fileAccept, maxSizeBytes: largestFile, className: wide, description: "Photos, PDF, .docx or .xlsx, up to 10 MB each." }] satisfies WizardField<TermValues>[] : []),
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check();
    setMessage(denied ?? "");
    if (denied || !values.firstDay) return;
    setBusy(true);
    try {
      let id = saved;
      if (!id) {
        const answer = await add({ ...licenceAudit, id: licence.id, domainEntitiesEhsCreateEhsLicenceTermRequest: { documentNumber: values.documentNumber, firstDay: dayValue(values.firstDay), lastDay: values.lastDay ? dayValue(values.lastDay) : null, version: start.version } });
        if ("error" in answer) { setMessage(apiErrorMessage(answer.error)); return; }
        id = String(answer.data);
      }
      const { left, problem } = await send(id, values.files);
      form.setValue("files", left);
      if (problem) { setMessage(`The term is saved, but not every file. ${problem}`); return; }
      toast.success("Term recorded");
      onClose();
    } finally { setBusy(false); }
  });
  return <FormDialog allowed={permission.allowed} title={licence.terms.length ? `Renew ${licence.name}` : `First term of ${licence.name}`} description="It cannot be changed afterwards. One entered by mistake is withdrawn with a reason." form={form} fields={fields} submitLabel={saved ? "Add files" : "Record term"} busy={busy} message={message} footnote={notice}
    onClose={close} onSubmit={(event) => { void submit(event); }} />;
}

/** Notes that the company asked the authority for a renewal. */
export function RenewalDialog({ licence, onClose }: { licence: Licence; onClose: () => void }) {
  const [start] = useState(() => ({ version: licence.version, today: dayDate(dayValue(new Date())) })), [schema] = useState(() => renewalFormSchema(start.today));
  const permission = usePermissionAction(licenceKeys.renew), [apply] = useRenewalAppliedMutation();
  const form = useForm<RenewalValues>({ resolver: zodResolver(schema), defaultValues: { day: licence.renewalAppliedOn ? dayDate(licence.renewalAppliedOn) : start.today, note: licence.renewalNote ?? "" } });
  const [busy, setBusy] = useState(false), [message, setMessage] = useState("");
  const { close, notice } = useDiscard(form.formState.isDirty, onClose);
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check();
    setMessage(denied ?? "");
    if (denied || !values.day) return;
    setBusy(true);
    const result = await apply({ ...licenceAudit, id: licence.id, domainEntitiesEhsEhsRenewalAppliedRequest: { day: dayValue(values.day), note: values.note || null, version: start.version } });
    setBusy(false);
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Renewal noted");
    onClose();
  });
  return <FormDialog allowed={permission.allowed} title="Renewal applied for" description="Shown beside the status until the next term is recorded. The warnings go on." form={form} columns="" fields={[{ type: InputTypes.DATE, name: "day", label: "Applied on", required: true }, { type: InputTypes.TEXTAREA, name: "note", label: "Note", rows: 2, placeholder: "For example: with whom, and the number of the request" }]}
    submitLabel="Save" busy={busy} message={message} footnote={notice} onClose={close} onSubmit={(event) => { void submit(event); }} />;
}

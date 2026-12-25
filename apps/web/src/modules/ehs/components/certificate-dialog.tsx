import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { useAccess } from "@/shared/auth/use-access";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard-types";
import { InputTypes } from "@/shared/forms/input-types";
import { addDocuments, documentAccept, largestDocument } from "@/shared/training/record-files";
import { certificateAudit, useCertificateOptions, useCertificatePeople, useRecordCertificateMutation } from "../api/certificate-api";
import { useDiscard } from "../hooks/use-discard";
import { dayValue } from "../lib/actions";
import { certificateKeys } from "../lib/certificates";
import { fileKeys } from "../lib/reports";
import { certificateFormSchema, type CertificateValues } from "../schemas/certificate-schema";
import { useAddCertificateFile } from "./certificate-parts";

const wide = "md:col-span-2";
const lasts = (months: number | null | undefined) => months === undefined ? "Leave blank to use the certificate's own period." : months === null ? "Leave blank if it does not end." : `Leave blank for ${months} ${months === 1 ? "month" : "months"} after it was given.`;

/** Records one safety certificate for everybody who got it. A renewal is the next record: the one before it shows as replaced. */
export function CertificateDialog({ onClose }: { onClose: () => void }) {
  const [record] = useRecordCertificateMutation(), addTo = useAddCertificateFile();
  const permission = usePermissionAction(certificateKeys.record), { has } = useAccess();
  const { options, failed: noOptions } = useCertificateOptions(), { people, failed: noPeople } = useCertificatePeople();
  const form = useForm<CertificateValues>({ resolver: zodResolver(certificateFormSchema), defaultValues: { certificate: null, people: [], completedOn: null, expiresOn: null, documentNumber: "", issuedBy: "", trainer: "", note: "", files: [] } });
  const [chosen, holders] = useWatch({ control: form.control, name: ["certificate", "people"] });
  const kind = options?.certificates.find((item) => item.id === chosen?.value), issuer = kind?.usuallyIssuedBy ?? "", several = holders.length > 1;
  // Follows the chosen certificate until somebody types another issuer.
  useEffect(() => { if (!form.getFieldState("issuedBy").isDirty) form.setValue("issuedBy", issuer); }, [form, issuer]);
  const [busy, setBusy] = useState(false), [message, setMessage] = useState("");
  const { close, notice } = useDiscard(form.formState.isDirty, onClose);
  const fields: WizardField<CertificateValues>[] = [
    { type: InputTypes.SELECT, mode: "single", source: "sync", searchable: true, name: "certificate", label: "Certificate", required: true, className: wide, options: (options?.certificates ?? []).map((item) => ({ value: item.id, label: item.name })), placeholder: "Choose the certificate",
      ...(options && !options.certificates.length ? { description: "None yet. HR marks a skill as a safety certificate on the Skills page." } : {}) },
    { type: InputTypes.SELECT, mode: "multiple", source: "sync", name: "people", label: "Who has it", required: true, className: wide, options: people ?? [], placeholder: "Choose one or more people" },
    { type: InputTypes.DATE, name: "completedOn", label: "Given on", required: true, maxDate: new Date() },
    { type: InputTypes.DATE, name: "expiresOn", label: "Last valid day", description: lasts(kind ? kind.validMonths : undefined) },
    { type: InputTypes.TEXT, name: "issuedBy", label: "Issued by", placeholder: "The body or company on the certificate" },
    { type: InputTypes.TEXT, name: "documentNumber", label: "Certificate number", ...(several ? { description: "Everybody chosen gets this number. Record people one at a time when each has their own." } : {}) },
    { type: InputTypes.TEXT, name: "trainer", label: "Trainer", className: wide },
    { type: InputTypes.TEXTAREA, name: "note", label: "Note", rows: 2, className: wide },
    ...(several || !has(fileKeys.add) ? [] : [{ type: InputTypes.UPLOAD, mode: "multiple", name: "files", label: "Files", accept: documentAccept, maxSizeBytes: largestDocument, className: wide, description: "The certificate as a photo, PDF, .docx or .xlsx, up to 10 MB each." }] satisfies WizardField<CertificateValues>[]),
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check();
    setMessage(denied ?? "");
    if (denied || !values.certificate || !values.completedOn) return;
    setBusy(true);
    const result = await record({ ...certificateAudit, domainEntitiesStaffTrainingCreateTrainingRecordsRequest: {
      skillId: values.certificate.value, employeeIds: values.people.map((person) => person.value), completedOn: `${dayValue(values.completedOn)}T00:00:00Z`, expiresOn: values.expiresOn ? `${dayValue(values.expiresOn)}T00:00:00Z` : null,
      documentNumber: values.documentNumber || null, issuedBy: values.issuedBy || null, trainer: values.trainer || null, note: values.note || null } });
    if ("error" in result) { setBusy(false); setMessage(apiErrorMessage(result.error)); return; }
    const recordId = result.data?.length === 1 ? result.data[0] : undefined;
    const refused = recordId && !several && values.files.length ? (await addDocuments(values.files, addTo(recordId))).message : "";
    setBusy(false);
    toast.success(several ? "Certificates recorded" : "Certificate recorded");
    // The certificate is saved. Recording it again to try the file again would make a second record.
    if (refused) toast.error("Not every file was added. Add it again from the certificate's menu", { description: refused });
    onClose();
  });
  return <FormDialog wide allowed={permission.allowed && Boolean(options) && Boolean(people)} title="Record a certificate" description="For a renewal, record the new one. The one before it stays and shows as replaced." form={form} fields={fields}
    submitLabel="Record certificate" busy={busy} message={message || (noOptions || noPeople ? "The certificates or people could not be loaded. Close this and try again." : "")} footnote={notice} onClose={close} onSubmit={(event) => { void submit(event); }} />;
}

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { useIssueTaxCertificateMutation, useSetTaxEvidenceMutation } from "../api/ledger-api";
import { ledgerAudit, ledgerKeys, localDay, type LedgerCompany } from "../lib/ledger";
import { statementAmount } from "../lib/statements";
import { taxKind, type TaxLine } from "../lib/tax";
import { certificateSchema, dayOf, evidenceSchema, type CertificateValues, type EvidenceValues } from "../lib/tax-forms";

interface LineStep { company: LedgerCompany; line: TaxLine; onClose: () => void }
const about = (line: TaxLine) => `${line.document ?? "Document"}${line.party ? ` of ${line.party}` : ""}: ${line.part} ${statementAmount(line.amount, line.currency)}`;

/** The invoice number that lets a purchase tax be claimed, or the certificate a customer gave. It can be added once. */
export function EvidenceDialog({ company, line, onClose }: LineStep) {
  const permission = usePermissionAction(ledgerKeys.editTaxEvidence); const [save, saving] = useSetTaxEvidenceMutation(); const [message, setMessage] = useState("");
  const form = useForm<EvidenceValues>({ resolver: zodResolver(evidenceSchema), defaultValues: { evidence: "", date: localDay(line.date) } }); const certificate = line.kind === taxKind.withheldByCustomer;
  const fields: WizardField<EvidenceValues>[] = [{ type: InputTypes.TEXT, name: "evidence", label: certificate ? "Certificate number" : "Tax invoice number", required: true }, { type: InputTypes.DATE, name: "date", label: "Date on it", required: true, maxDate: new Date() }];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; } setMessage("");
    const result = await save({ ...ledgerAudit.tax, companyId: company.id, id: line.id, domainEntitiesFinanceLedgerSetFinanceTaxEvidenceRequest: { evidence: values.evidence, date: dayOf(values.date) } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success(certificate ? "Certificate recorded" : "Tax invoice recorded"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title={certificate ? "Certificate received" : "Tax invoice received"} description={about(line)} form={form} fields={fields} submitLabel="Save" busy={saving.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose}
    footnote={<p className="text-sm text-muted-foreground">This cannot change after you save it. The other taxes of the same document get the same number.</p>} />;
}

export function CertificateDialog({ company, line, onClose }: LineStep) {
  const permission = usePermissionAction(ledgerKeys.issueTaxCertificate); const [issue, issuing] = useIssueTaxCertificateMutation(); const [message, setMessage] = useState("");
  const form = useForm<CertificateValues>({ resolver: zodResolver(certificateSchema), defaultValues: { date: localDay(line.date) } });
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; } setMessage("");
    const result = await issue({ ...ledgerAudit.tax, companyId: company.id, id: line.id, domainEntitiesFinanceLedgerIssueFinanceTaxCertificateRequest: { date: dayOf(values.date) } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success(typeof result.data === "string" ? `Certificate ${result.data} recorded` : "Certificate recorded"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title="Give a withholding certificate" description={about(line)} form={form} fields={[{ type: InputTypes.DATE, name: "date", label: "Date of the certificate", required: true, minDate: localDay(line.date), maxDate: new Date() }]} columns="" submitLabel="Give number"
    busy={issuing.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose} footnote={<p className="text-sm text-muted-foreground">ORYX gives the next number of the year. The number stays with this payment.</p>} />;
}

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { useCreateTaxCodeMutation } from "../api/ledger-api";
import { ledgerAudit, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { taxKind, taxKinds, taxRecoveries, taxTreatments, type TaxCode } from "../lib/tax";
import { dayOf, kindNumbers, numberOf, taxCodeDefaults, taxCodeFormSchema, threeNumbers, type TaxCodeFormValues } from "../lib/tax-forms";
import { TaxPartsEditor } from "./tax-parts-editor";

/** Enters a tax code, or the next version of one. A decided version never changes. */
export function TaxCodeDialog({ company, from, returns, onClose }: { company: LedgerCompany; from: TaxCode | null; returns: readonly string[]; onClose: () => void }) {
  const permission = usePermissionAction(ledgerKeys.createTaxCode); const [create, creating] = useCreateTaxCodeMutation(); const [message, setMessage] = useState("");
  const form = useForm<TaxCodeFormValues>({ resolver: zodResolver(taxCodeFormSchema), defaultValues: taxCodeDefaults(from) });
  const kind = numberOf(kindNumbers, form.watch("kind")); const profit = kind === taxKind.profit;
  const fields: WizardField<TaxCodeFormValues>[] = [
    { type: InputTypes.TEXT, name: "code", label: "Code", required: true, disabled: Boolean(from) }, { type: InputTypes.TEXT, name: "name", label: "Name", required: true },
    { type: InputTypes.SELECT, name: "kind", label: "What it is for", mode: "single", source: "sync", options: taxKinds, required: true, disabled: Boolean(from) },
    { type: InputTypes.SELECT, name: "treatment", label: "Treatment", mode: "single", source: "sync", options: taxTreatments, required: true },
    ...(kind === taxKind.purchase || kind === taxKind.import ? [{ type: InputTypes.SELECT, name: "recovery", label: "What can be claimed back", mode: "single", source: "sync", options: taxRecoveries, required: true } as const] : []),
    ...(kind === taxKind.withheldFromSupplier ? [{ type: InputTypes.NUMBER, name: "yearlyThreshold", label: "Kept back above, per year", min: 0, description: "Paid to one supplier in a calendar year, in the tax currency." } as const] : []),
    ...(profit ? [] : [{ type: InputTypes.SELECT, name: "return", label: "Return", mode: "single", source: "sync", options: returns.map((item) => ({ value: item, label: item })), placeholder: "None" } as const]),
    { type: InputTypes.DATE, name: "fromDate", label: "First day", required: true, fromYear: 2000, toYear: 2100 }, { type: InputTypes.DATE, name: "toDate", label: "Last day", fromYear: 2000, toYear: 2100, description: "Only when the law ends." },
    { type: InputTypes.TEXT, name: "source", label: "Law or notice", required: true }, { type: InputTypes.DATE, name: "sourceDate", label: "Read on", required: true, maxDate: new Date() },
    { type: InputTypes.TEXTAREA, name: "note", label: "Note", className: "md:col-span-2" },
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    const treatment = numberOf(threeNumbers, values.treatment); const recovery = numberOf(threeNumbers, values.recovery); if (kind === undefined || treatment === undefined || recovery === undefined) return;
    setMessage("");
    const result = await create({ ...ledgerAudit.taxCodes, companyId: company.id, domainEntitiesFinanceLedgerCreateFinanceTaxCodeRequest: { code: values.code, name: values.name, kind, treatment, recovery, return: profit ? null : values.return?.value ?? null,
      yearlyThreshold: kind === taxKind.withheldFromSupplier ? values.yearlyThreshold : null, fromDate: dayOf(values.fromDate), toDate: values.toDate ? dayOf(values.toDate) : null, source: values.source, sourceDate: dayOf(values.sourceDate), note: values.note || null,
      parts: values.parts.map((item) => ({ name: item.name, rate: item.rate, on: item.on.map((other) => other.value), neverClaimed: item.neverClaimed })) } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Tax code sent for approval"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title={from ? `Next version of ${from.code}` : "New tax code"} description="Another person approves it. Documents use the version of their own day." form={form} fields={fields} wide submitLabel="Send for approval" busy={creating.isLoading} message={message}
    footnote={<TaxPartsEditor form={form} />} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}

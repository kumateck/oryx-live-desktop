import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { useAskFileSetupMutation } from "../api/bank-api";
import type { BankAccount } from "../lib/bank";
import { ledgerAudit, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { fieldNumber, fileDates, fileFields, fileSetupFormSchema, fileSetupValues, messageVersions, separators, type FileSetup, type FileSetupFormValues } from "../lib/payment-setup";

const formats = [{ value: "0", label: "CSV, a plain table" }, { value: "1", label: "ISO 20022 (pain.001)" }] as const;
const columnOptions = fileFields.map(({ value, label }) => ({ value, label }));

/** What the bank of this account reads. It starts from the set-up in use, or from the standard file. */
export function FileSetupDialog({ company, account, now, onClose }: { company: LedgerCompany; account: BankAccount; now: FileSetup | undefined; onClose: () => void }) {
  const permission = usePermissionAction(ledgerKeys.editFileSetup); const [ask, asking] = useAskFileSetupMutation(); const [message, setMessage] = useState("");
  const form = useForm<FileSetupFormValues>({ resolver: zodResolver(fileSetupFormSchema), defaultValues: fileSetupValues(now) });
  const table = form.watch("format") === "0"; const columns = form.watch("columns"); const headed = form.watch("hasHeadings");
  const fields: WizardField<FileSetupFormValues>[] = [
    { type: InputTypes.RADIO, name: "format", label: "Format", options: formats, required: true, className: "md:col-span-2" },
    ...(table ? [
      { type: InputTypes.SELECT, name: "columns", label: "Columns, in their order", mode: "multiple", source: "sync", wrapSelectedLabels: true, options: columnOptions, required: true, className: "md:col-span-2", description: "They stand in the file in the order you tick them. To move one to the end, untick it and tick it again." } as const,
      { type: InputTypes.SELECT, name: "separator", label: "Between columns", mode: "single", source: "sync", options: separators, required: true } as const,
      { type: InputTypes.SELECT, name: "dateFormat", label: "Dates", mode: "single", source: "sync", options: fileDates, required: true } as const,
      { type: InputTypes.SWITCH, name: "hasHeadings", label: "Headings on the first line", className: "md:col-span-2" } as const,
      ...(headed ? columns : []).map((item, index) => ({ type: InputTypes.TEXT, name: `headings.${item.value}`, label: `Heading ${index + 1}: ${item.label}`, required: true }) as const),
    ] : [{ type: InputTypes.SELECT, name: "messageVersion", label: "Version", mode: "single", source: "sync", options: messageVersions, required: true, className: "md:col-span-2", description: "Ask the bank which version it reads." } as const]),
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    setMessage("");
    const request = values.format === "0" ? { format: 0 as const, separator: values.separator?.value ?? null, dateFormat: values.dateFormat?.value ?? null, hasHeadings: values.hasHeadings, messageVersion: null,
      columns: values.columns.flatMap((item) => { const field = fieldNumber(item.value); return field === undefined ? [] : [{ field, heading: values.headings[item.value]?.trim() || (fileFields.find((known) => known.value === item.value)?.heading ?? item.label) }]; }) }
      : { format: 1 as const, columns: [], separator: null, dateFormat: null, hasHeadings: false, messageVersion: values.messageVersion?.value ?? null };
    const result = await ask({ ...ledgerAudit.paymentFiles, companyId: company.id, id: account.id, domainEntitiesFinanceLedgerAskFinancePaymentFileSetupRequest: request });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Payment file sent for approval"); onClose();
  });
  return <FormDialog wide allowed={permission.allowed} title={`Payment file of ${account.name}`} description="The current file stays in use until another person approves this one. Amounts always have a point and two decimals." form={form} fields={fields} submitLabel="Send for approval" busy={asking.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}

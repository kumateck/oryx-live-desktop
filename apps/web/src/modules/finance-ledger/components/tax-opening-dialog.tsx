import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { useAccess } from "@/shared/auth/use-access";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { useAddTaxOpeningMutation } from "../api/ledger-api";
import { useAssetSearches } from "../hooks/use-asset-options";
import { blank, given } from "../lib/asset-forms";
import type { TaxBook } from "../lib/assets";
import { currencyName, dateText, ledgerAudit, ledgerKeys, localDay, type LedgerCompany } from "../lib/ledger";

const option = z.object({ value: z.string(), label: z.string() });
const openingSchema = z.object({ taxClass: option.nullable().refine((value): boolean => Boolean(value), "Choose the class"), description: z.string().trim().min(1, "Say what it is").max(200, "Keep this within 200 characters"), date: z.date().nullable().refine((value): boolean => Boolean(value), "Choose the day"), amount: z.number({ message: "Enter the amount" }).positive("Enter an amount above zero"),
  allowedBefore: z.union([z.number().min(0, "Enter zero or more"), z.nan()]), lifeYears: z.union([z.number().int("Enter whole years").min(1, "Enter at least one year"), z.nan()]), asset: option.nullable() });
type OpeningValues = z.infer<typeof openingSchema>;

/** What the tax office still allowed on assets from before ORYX. */
export function TaxOpeningDialog({ company, book, onClose }: { company: LedgerCompany; book: TaxBook; onClose: () => void }) {
  const permission = usePermissionAction(ledgerKeys.addTaxOpening); const { has } = useAccess(); const search = useAssetSearches(company);
  const [add, adding] = useAddTaxOpeningMutation(); const [message, setMessage] = useState("");
  const form = useForm<OpeningValues>({ resolver: zodResolver(openingSchema), defaultValues: { taxClass: null, description: "", date: book.from ? localDay(book.from) : null, amount: blank, allowedBefore: blank, lifeYears: blank, asset: null } });
  const chosen = book.classes.find((item) => item.key === form.watch("taxClass")?.value); const currency = book.currency ? currencyName(book.currency) : "the tax currency"; const own = Boolean(chosen && !chosen.shared);
  const fields: WizardField<OpeningValues>[] = [{ type: InputTypes.SELECT, name: "taxClass", label: "Class", mode: "single", source: "sync", options: book.classes.map((item) => ({ value: item.key, label: item.name })), required: true, className: "md:col-span-2" }, { type: InputTypes.TEXT, name: "description", label: "What it is", required: true },
    { type: InputTypes.DATE, name: "date", label: "First day of the tax year", required: true }, { type: InputTypes.NUMBER, name: "amount", label: `${own ? "First cost" : "Left in the pool"}, in ${currency}`, min: 0, required: true },
    ...(own ? [{ type: InputTypes.NUMBER, name: "allowedBefore", label: `Allowed before, in ${currency}`, min: 0 } as const, ...(chosen?.rate === null ? [{ type: InputTypes.NUMBER, name: "lifeYears", label: "Useful life in years", min: 1, required: true } as const] : []),
      ...(has(ledgerKeys.viewAssets) ? [{ type: InputTypes.SELECT, name: "asset", label: "Asset in the register", mode: "single", source: "async", loadOptions: search.assets, description: "A later sale finds the balance by it." } as const] : [])] : [])];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    if (!values.taxClass || !values.date) return;
    setMessage("");
    const result = await add({ ...ledgerAudit.taxBook, companyId: company.id, domainEntitiesFinanceLedgerCreateFinanceAssetTaxOpeningRequest: { taxClass: values.taxClass.value, date: dateText(values.date), amount: values.amount, allowedBefore: own ? given(values.allowedBefore) ?? 0 : 0, lifeYears: own ? given(values.lifeYears) : null, assetId: own ? values.asset?.value ?? null : null, description: values.description } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Balance added"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title="Balance from before ORYX" description="What was left in the tax books when the company came to ORYX. It posts nothing." form={form} fields={fields} submitLabel="Add balance" busy={adding.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { useCreateProductionRateMutation } from "../api/ledger-api";
import { currencyName, dateText, dayInBooks, ledgerAudit, ledgerKeys, rateText, type LedgerCompany } from "../lib/ledger";
import { productionKinds, productionRateFormSchema, type ProductionRateFormValues } from "../lib/stock";

/** What a month of labour or overhead costs in one work centre, and its hours in a normal month. */
export function ProductionRateDialog({ company, onClose }: { company: LedgerCompany; onClose: () => void }) {
  const permission = usePermissionAction(ledgerKeys.createProductionRate);
  const [create, creating] = useCreateProductionRateMutation();
  const [message, setMessage] = useState("");
  const form = useForm<ProductionRateFormValues>({ resolver: zodResolver(productionRateFormSchema), defaultValues: { kind: null, workCentre: "", monthlyCost: Number.NaN, normalHours: Number.NaN, fromDate: dayInBooks(company) } });
  const [cost, hours] = form.watch(["monthlyCost", "normalHours"]); const ledger = currencyName(company.ledgerCurrency);
  const fields: WizardField<ProductionRateFormValues>[] = [
    { type: InputTypes.SELECT, name: "kind", label: "Cost of", mode: "single", source: "sync", options: [...productionKinds], required: true, placeholder: "Labour or overhead" },
    { type: InputTypes.TEXT, name: "workCentre", label: "Work centre", required: true, placeholder: "For example, Tablet line" },
    { type: InputTypes.NUMBER, name: "monthlyCost", label: `Cost of a month, in ${ledger}`, min: 0, required: true },
    { type: InputTypes.NUMBER, name: "normalHours", label: "Hours in a normal month", min: 0, required: true, description: "Not the hours of a busy or a quiet month." },
    { type: InputTypes.DATE, name: "fromDate", label: "From", required: true },
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    if (!values.kind || !values.fromDate) return;
    setMessage("");
    const result = await create({ ...ledgerAudit.productionRates, companyId: company.id, domainEntitiesFinanceLedgerCreateFinanceProductionRateRequest: {
      kind: values.kind.value === "0" ? 0 : 1, workCentre: values.workCentre, monthlyCost: values.monthlyCost, normalHours: values.normalHours, fromDate: dateText(values.fromDate) } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Rate sent for approval"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title="New production rate" description="Another person approves it before batches can take cost by it." form={form} fields={fields} submitLabel="Send for approval" busy={creating.isLoading}
    message={message} onSubmit={(event) => void submit(event)} onClose={onClose} footnote={cost > 0 && hours > 0 ? <p className="rounded-md bg-muted p-2 text-sm">One hour costs a batch {rateText(Number((cost / hours).toFixed(4)))} {ledger}</p> : null} />;
}

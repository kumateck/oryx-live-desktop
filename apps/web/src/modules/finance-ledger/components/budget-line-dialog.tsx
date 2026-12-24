import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { useSetBudgetLineMutation, useSetForecastLineMutation } from "../api/budget-api";
import { useCostCentres } from "../hooks/use-cost-centres";
import { usePlannedAccounts } from "../hooks/use-planned-accounts";
import { budgetKind, centreText, lineFormSchema, monthNames, signed, spreadOptions, sumOf, type Budget, type BudgetLine, type LineFormValues } from "../lib/budgets";
import { ledgerAudit, ledgerKeys, type LedgerCompany } from "../lib/ledger";

const [even, , each] = spreadOptions;

/** Adds a line to a draft or changes its amounts: a total for ORYX to spread, or each month. */
export function BudgetLineDialog({ company, budget, line, onClose }: { company: LedgerCompany; budget: Budget; line: BudgetLine | null; onClose: () => void }) {
  const forecast = budget.kind === budgetKind.forecast; const permission = usePermissionAction(forecast ? ledgerKeys.editForecast : ledgerKeys.editBudget); const [message, setMessage] = useState("");
  const [setBudget, settingBudget] = useSetBudgetLineMutation(); const [setForecast, settingForecast] = useSetForecastLineMutation();
  const accounts = usePlannedAccounts(company); const centres = useCostCentres(company); const names = monthNames(budget.startDate);
  const form = useForm<LineFormValues>({ resolver: zodResolver(lineFormSchema), defaultValues: { account: line ? { value: line.accountId, label: `${line.accountNumber} ${line.accountName}` } : null,
    centre: line?.costCentreId ? { value: line.costCentreId, label: centreText(line) } : null, spread: (line ? each : even) ?? null, total: line?.total ?? null, months: line ? [...line.months] : names.map(() => null) } });
  const values = form.watch(); const monthly = values.spread?.value === "months";
  const fields: WizardField<LineFormValues>[] = [
    { type: InputTypes.SELECT, name: "account", label: "Account", required: true, mode: "single", source: "sync", searchable: true, options: accounts.options, placeholder: "Income or cost account", disabled: Boolean(line), className: "col-span-2" },
    ...(centres.length || line?.costCentreId ? [{ type: InputTypes.SELECT, name: "centre", label: "Cost centre", mode: "single", source: "sync", searchable: true, options: centres, placeholder: "Whole company", disabled: Boolean(line), className: "col-span-2" } satisfies WizardField<LineFormValues>] : []),
    { type: InputTypes.SELECT, name: "spread", label: "How to enter it", required: true, mode: "single", source: "sync", options: [...spreadOptions], className: monthly ? "col-span-2 md:col-span-4" : "col-span-2" },
    ...(monthly ? names.map((label, index) => ({ type: InputTypes.NUMBER, name: `months.${index}`, label, step: 0.01 }) as WizardField<LineFormValues>)
      : [{ type: InputTypes.NUMBER, name: "total", label: "Total of the year", required: true, step: 0.01, className: "col-span-2" } satisfies WizardField<LineFormValues>]),
  ];
  const submit = form.handleSubmit(async (entered) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    setMessage("");
    const request = { ...ledgerAudit.budgets, companyId: company.id, id: budget.id, domainEntitiesFinanceLedgerSetFinanceBudgetLineRequest: { accountId: entered.account?.value ?? "", costCentreId: entered.centre?.value ?? null, version: budget.version,
      ...(monthly ? { months: entered.months.map((month) => month ?? 0) } : { months: null, total: entered.total, spread: entered.spread?.value === "1" ? 1 as const : 0 as const }) } };
    const result = forecast ? await setForecast(request) : await setBudget(request);
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Line saved"); onClose();
  });
  return <FormDialog wide allowed={permission.allowed} title={line ? "Change line" : "Add line"} description="Enter income and costs both above zero, in the currency of the books. A line for the same account and cost centre is replaced." form={form} fields={fields} columns="grid-cols-2 md:grid-cols-4" submitLabel="Save line"
    busy={settingBudget.isLoading || settingForecast.isLoading} message={message || (line ? "" : accounts.problem ?? "")} onSubmit={(event) => void submit(event)} onClose={onClose}
    footnote={monthly ? <p role="status" className="text-right text-sm">Total of the year <strong>{signed(sumOf(values.months), company.ledgerCurrency.symbol)}</strong></p> : null} />;
}

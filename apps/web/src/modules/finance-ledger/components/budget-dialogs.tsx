import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { useCreateBudgetMoveMutation, useCreateBudgetMutation, useCreateForecastMutation } from "../api/budget-api";
import { useCostCentres } from "../hooks/use-cost-centres";
import { usePlannedAccounts } from "../hooks/use-planned-accounts";
import { budgetPath, budgetStart, moveMonths, moveSchema, newBudgetSchema, newForecastSchema, startOptions, type MoveValues, type NewBudgetValues, type NewForecastValues } from "../lib/budgets";
import { currencyName, ledgerAudit, ledgerKeys, type LedgerCompany } from "../lib/ledger";

interface StepProps { company: LedgerCompany; year: number; onClose: () => void }
/** One number per form, so sending it again after a lost answer finds the version already made. */
const useRequest = () => useState(() => crypto.randomUUID())[0];
const whole = "md:col-span-2";

function useMade({ company, onClose }: StepProps) {
  const navigate = useNavigate();
  return (id: string | undefined, words: string) => { toast.success(words); onClose(); if (id) void navigate(budgetPath(id, company.id)); };
}

export function NewBudgetDialog(props: StepProps) {
  const { company, year, onClose } = props; const permission = usePermissionAction(ledgerKeys.createBudget); const requestId = useRequest(); const made = useMade(props);
  const [create, creating] = useCreateBudgetMutation(); const [message, setMessage] = useState("");
  const form = useForm<NewBudgetValues>({ resolver: zodResolver(newBudgetSchema), defaultValues: { year, name: `Budget ${year}`, start: startOptions[0] ?? null, actualMonths: 12, changePercent: null, reason: "" } });
  const lastYear = form.watch("start")?.value === String(budgetStart.lastYear);
  const fields: WizardField<NewBudgetValues>[] = [
    { type: InputTypes.NUMBER, name: "year", label: "Financial year", required: true, step: 1, description: "The year it starts in." },
    { type: InputTypes.TEXT, name: "name", label: "Name", required: true },
    { type: InputTypes.SELECT, name: "start", label: "Lines to start with", required: true, mode: "single", source: "sync", options: [...startOptions], className: whole, description: "When the year already has an approved budget, this makes a revision of it and starts from its lines." },
    ...(lastYear ? [{ type: InputTypes.NUMBER, name: "actualMonths", label: "Months taken from the books", min: 1, max: 12, step: 1, description: "The other months come from the budget of last year." } satisfies WizardField<NewBudgetValues>] : []),
    { type: InputTypes.NUMBER, name: "changePercent", label: "Change every amount by, percent", step: 0.01, placeholder: "0", description: "Minus five makes everything five percent less." },
    { type: InputTypes.TEXTAREA, name: "reason", label: "Reason", rows: 2, className: whole, description: "Needed for a revision." },
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    setMessage("");
    const result = await create({ ...ledgerAudit.budgets, companyId: company.id, domainEntitiesFinanceLedgerCreateFinanceBudgetRequest: { requestId, year: values.year, name: values.name, reason: values.reason || null, start: lastYear ? budgetStart.lastYear : budgetStart.empty,
      actualMonths: values.actualMonths ?? 12, changePercent: values.changePercent ?? 0 } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    made(result.data, "Draft started");
  });
  return <FormDialog allowed={permission.allowed} title="New budget" description="A draft that only counts once another person approves it." form={form} fields={fields} submitLabel="Start draft" busy={creating.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}

export function NewForecastDialog(props: StepProps) {
  const { company, year, onClose } = props; const permission = usePermissionAction(ledgerKeys.createForecast); const requestId = useRequest(); const made = useMade(props);
  const [create, creating] = useCreateForecastMutation(); const [message, setMessage] = useState("");
  const form = useForm<NewForecastValues>({ resolver: zodResolver(newForecastSchema), defaultValues: { year, name: `Forecast ${year}`, actualMonths: 0, reason: "" } });
  const fields: WizardField<NewForecastValues>[] = [
    { type: InputTypes.NUMBER, name: "year", label: "Financial year", required: true, step: 1, description: "The year it starts in." },
    { type: InputTypes.TEXT, name: "name", label: "Name", required: true },
    { type: InputTypes.NUMBER, name: "actualMonths", label: "Months taken from the books", required: true, min: 0, max: 12, step: 1, className: whole, description: "The other months come from the budget. You then change what you expect to differ." },
    { type: InputTypes.TEXTAREA, name: "reason", label: "Note", rows: 2, className: whole },
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    setMessage("");
    const result = await create({ ...ledgerAudit.budgets, companyId: company.id, domainEntitiesFinanceLedgerCreateFinanceForecastRequest: { requestId, year: values.year, name: values.name, reason: values.reason || null, actualMonths: values.actualMonths } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    made(result.data, "Draft started");
  });
  return <FormDialog allowed={permission.allowed} title="New forecast" description="What you now expect for the year. It stands beside the budget and never allows spending." form={form} fields={fields} submitLabel="Start draft" busy={creating.isLoading} message={message}
    onSubmit={(event) => void submit(event)} onClose={onClose} />;
}

export function MoveBudgetDialog(props: StepProps & { months: readonly string[] }) {
  const { company, year, months, onClose } = props; const permission = usePermissionAction(ledgerKeys.createMove); const requestId = useRequest(); const made = useMade(props);
  const [create, creating] = useCreateBudgetMoveMutation(); const [message, setMessage] = useState(""); const accounts = usePlannedAccounts(company, true); const centres = useCostCentres(company);
  const names = months.map((label, index) => ({ value: String(index), label }));
  const form = useForm<MoveValues>({ resolver: zodResolver(moveSchema), defaultValues: { fromAccount: null, fromCentre: null, toAccount: null, toCentre: null, amount: Number.NaN, first: null, last: null, reason: "" } });
  const place = (account: "fromAccount" | "toAccount", centre: "fromCentre" | "toCentre", label: string): WizardField<MoveValues>[] => [
    { type: InputTypes.SELECT, name: account, label, required: true, mode: "single", source: "sync", searchable: true, options: accounts.options, placeholder: "Choose a cost account", ...(centres.length ? {} : { className: whole }) },
    ...(centres.length ? [{ type: InputTypes.SELECT, name: centre, label: `${label}, cost centre`, mode: "single", source: "sync", searchable: true, options: centres, placeholder: "Whole company" } satisfies WizardField<MoveValues>] : []),
  ];
  const fields: WizardField<MoveValues>[] = [...place("fromAccount", "fromCentre", "Take from"), ...place("toAccount", "toCentre", "Give to"),
    { type: InputTypes.NUMBER, name: "amount", label: `Amount each month (${currencyName(company.ledgerCurrency)})`, required: true, min: 0, step: 0.01, className: whole },
    { type: InputTypes.SELECT, name: "first", label: "First month", required: true, mode: "single", source: "sync", options: names }, { type: InputTypes.SELECT, name: "last", label: "Last month", required: true, mode: "single", source: "sync", options: names },
    { type: InputTypes.TEXTAREA, name: "reason", label: "Reason", required: true, rows: 2, className: whole }];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    setMessage("");
    const result = await create({ ...ledgerAudit.budgets, companyId: company.id, domainEntitiesFinanceLedgerCreateFinanceBudgetTransferRequest: { requestId, year, reason: values.reason, fromAccountId: values.fromAccount?.value ?? "", fromCostCentreId: values.fromCentre?.value ?? null,
      toAccountId: values.toAccount?.value ?? "", toCostCentreId: values.toCentre?.value ?? null, months: moveMonths(values) } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    made(result.data, "Move sent for approval");
  });
  return <FormDialog allowed={permission.allowed} title={`Move budget of ${year}`} description="From one cost line to another. The total of the year stays the same, and another person approves it." form={form} fields={fields} submitLabel="Send for approval" busy={creating.isLoading}
    message={message || (accounts.problem ?? "")} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}

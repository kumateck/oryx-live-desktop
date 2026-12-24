import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { useImportPayrollRunMutation, usePayrollRunOptionsQuery } from "../api/ledger-api";
import { useLedgerCurrencies } from "../hooks/use-ledger-company";
import { currencyName, dateText, ledgerAudit, ledgerDate, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { payrollPath, runFormSchema, runOptionSchema, type RunFormValues } from "../lib/payroll";

/** Brings in a payroll HR approved in ORYX. ORYX adds up the totals; the form shows no amount before that. */
export function PayrollRunDialog({ company, onClose }: { company: LedgerCompany; onClose: () => void }) {
  const navigate = useNavigate(); const permission = usePermissionAction(ledgerKeys.importPayrollRun);
  const query = usePayrollRunOptionsQuery({ ...ledgerAudit.payroll, companyId: company.id }, { refetchOnMountOrArgChange: true });
  const currencies = useLedgerCurrencies(); const [bring, bringing] = useImportPayrollRunMutation();
  const [message, setMessage] = useState(""); const [requestId] = useState(() => crypto.randomUUID());
  const parsed = useMemo(() => query.currentData ? runOptionSchema.array().safeParse(query.currentData) : null, [query.currentData]);
  const runs = (parsed?.success ? parsed.data : []).map((run) => ({ value: run.id, label: `${ledgerDate(run.periodStart)} to ${ledgerDate(run.periodEnd)}` }));
  const form = useForm<RunFormValues>({ resolver: zodResolver(runFormSchema), defaultValues: { run: null, reference: "", currency: { value: company.ledgerCurrency.id, label: currencyName(company.ledgerCurrency) }, payDate: null } });
  const fields: WizardField<RunFormValues>[] = [
    { type: InputTypes.SELECT, name: "run", label: "Payroll run", mode: "single", source: "sync", options: runs, required: true, placeholder: query.isLoading ? "Loading…" : runs.length ? "Choose the period" : "No approved run is left to bring in" },
    { type: InputTypes.TEXT, name: "reference", label: "Payroll number", required: true, placeholder: "For example, PR-2026-01" },
    { type: InputTypes.SELECT, name: "currency", label: "Staff are paid in", mode: "single", source: "sync", options: currencies.options, required: true },
    { type: InputTypes.DATE, name: "payDate", label: "Day staff are paid", required: true },
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    if (!values.run || !values.currency || !values.payDate) return;
    setMessage("");
    const result = await bring({ ...ledgerAudit.payroll, companyId: company.id, domainEntitiesFinanceLedgerImportFinancePayrollRunRequest: { requestId, runId: values.run.value, reference: values.reference, currencyId: values.currency.value, payDate: dateText(values.payDate) } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Payroll sent for approval"); onClose();
    if (typeof result.data === "string") void navigate(payrollPath(result.data, company.id));
  });
  const unread = query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The payroll runs could not be read." : currencies.error;
  return <FormDialog allowed={permission.allowed} title="Bring in ORYX payroll" description="Only runs approved in ORYX payroll and not in any books yet. Another person approves it before it is posted." form={form} fields={fields} submitLabel="Send for approval" busy={bringing.isLoading}
    message={message || (unread ?? "")} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}

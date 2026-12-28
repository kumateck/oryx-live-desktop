import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { useApproveBudgetRuleMutation, useAskBudgetRuleMutation, useRejectBudgetRuleMutation } from "../api/budget-api";
import { usePlannedAccounts } from "../hooks/use-planned-accounts";
import { actionLabel, actionOptions, basisLabel, basisOptions, ruleFormSchema, type BudgetRule, type RuleFormValues } from "../lib/budgets";
import { dateText, ledgerAudit, ledgerDate, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { RequestDecision } from "./request-decision";

const numberOf = <T extends number>(numbers: readonly T[], value: string | undefined) => numbers.find((item) => String(item) === value);
export const ruleName = (rule: BudgetRule) => `${rule.account ?? "Every cost account"} from ${ledgerDate(rule.fromDate)}`;

export function BudgetRuleDialog({ company, onClose }: { company: LedgerCompany; onClose: () => void }) {
  const permission = usePermissionAction(ledgerKeys.editBudgetRules); const [ask, asking] = useAskBudgetRuleMutation(); const [message, setMessage] = useState(""); const accounts = usePlannedAccounts(company, true);
  const form = useForm<RuleFormValues>({ resolver: zodResolver(ruleFormSchema), defaultValues: { account: null, action: actionOptions[1] ?? null, basis: basisOptions[0] ?? null, tolerance: 0, from: new Date(), reason: "" } });
  const fields: WizardField<RuleFormValues>[] = [
    { type: InputTypes.SELECT, name: "account", label: "For", mode: "single", source: "sync", searchable: true, options: accounts.options, placeholder: "Every cost account", className: "md:col-span-2", description: "A rule for one account goes before the rule for all." },
    { type: InputTypes.SELECT, name: "action", label: "When a request is over budget", required: true, mode: "single", source: "sync", options: [...actionOptions], className: "md:col-span-2" },
    { type: InputTypes.SELECT, name: "basis", label: "Months compared", required: true, mode: "single", source: "sync", options: [...basisOptions] },
    { type: InputTypes.NUMBER, name: "tolerance", label: "Accepted over budget, percent", required: true, min: 0, max: 100, step: 0.01 },
    { type: InputTypes.DATE, name: "from", label: "From", required: true, description: "Earlier days keep the rule they had." }, { type: InputTypes.TEXTAREA, name: "reason", label: "Why", required: true, rows: 2, className: "md:col-span-2" },
  ];
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    const action = numberOf([0, 1, 2] as const, values.action?.value); const basis = numberOf([0, 1, 2, 3] as const, values.basis?.value); if (action === undefined || basis === undefined || !values.from) return;
    setMessage("");
    const result = await ask({ ...ledgerAudit.budgets, companyId: company.id, domainEntitiesFinanceLedgerSetFinanceBudgetRuleRequest: { accountId: values.account?.value ?? null, action, basis, tolerancePercent: values.tolerance, fromDate: dateText(values.from), reason: values.reason } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Rule sent for approval"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title="New budget rule" description="What happens when a request or an order costs more than the budget has free." form={form} fields={fields} submitLabel="Send for approval" busy={asking.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose} />;
}

export function BudgetRuleDecision({ company, rule, approving, onClose }: { company: LedgerCompany; rule: BudgetRule; approving: boolean; onClose: () => void }) {
  const [approve] = useApproveBudgetRuleMutation(); const [reject] = useRejectBudgetRuleMutation(); const base = { ...ledgerAudit.budgets, companyId: company.id, id: rule.id };
  return <RequestDecision title={ruleName(rule)} detail={`${actionLabel(rule.action)}, compared over: ${basisLabel(rule.basis).toLowerCase()}, ${rule.tolerancePercent} percent over is accepted. Reason given: ${rule.reason ?? "–"}`} posts={false} approving={approving} approveKey={ledgerKeys.approveBudgetRules} rejectKey={ledgerKeys.rejectBudgetRules}
    approve={() => approve(base)} reject={(reason) => reject({ ...base, domainEntitiesFinanceLedgerFinanceDecisionRequest: { reason } })} onClose={onClose} />;
}

import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { SlidersHorizontal } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormDialog } from "@/shared/forms/form-dialog";
import { InputTypes } from "@/shared/forms/input-types";
import { useApproveLeaseRulesMutation, useChangeLeaseRulesMutation, useLeaseRulesHistoryQuery, useLeaseRulesQuery, useRejectLeaseRulesMutation } from "../api/ledger-api";
import { useRead } from "../hooks/use-read";
import { blank, given } from "../lib/asset-forms";
import { firstRuleDay, leaseRuleRows, leaseRuleSchema, type LeaseRuleValues } from "../lib/asset-rule-forms";
import { newestRule, ruleSetSchema, ruleValuesSchema, type RuleSet, type RuleValues } from "../lib/asset-rules";
import { currencyName, dateText, ledgerAudit, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { RowsSkeleton } from "./figures";
import { LedgerFrame, ProblemNote } from "./ledger-frame";
import { RulesHistory, RulesNow, type RulesText } from "./rules-view";

const leaseRulesSchema = z.object({ usual: ruleValuesSchema, rules: ruleSetSchema });

function LeaseRulesDialog({ company, set, usual, onClose }: { company: LedgerCompany; set: RuleSet; usual: RuleValues; onClose: () => void }) {
  const permission = usePermissionAction(ledgerKeys.changeLeaseRules); const [change, changing] = useChangeLeaseRulesMutation(); const [message, setMessage] = useState(""); const newest = newestRule(set); const now = newest?.values ?? usual;
  const form = useForm<LeaseRuleValues>({ resolver: zodResolver(leaseRuleSchema), defaultValues: { shortMonths: now.shortMonths ?? 0, lowValue: now.lowValue ?? blank, from: firstRuleDay(company, set), reason: "" } });
  const submit = form.handleSubmit(async (values) => {
    const denied = permission.check(); if (denied) { setMessage(denied); return; }
    setMessage(""); const result = await change({ ...ledgerAudit.leases, companyId: company.id, domainEntitiesFinanceLedgerAskFinanceAssetRulesRequest: { fromDate: values.from ? dateText(values.from) : "", basedOn: newest?.id ?? null, reason: values.reason || null, values: { shortMonths: values.shortMonths, lowValue: given(values.lowValue) } } });
    if ("error" in result) { setMessage(apiErrorMessage(result.error)); return; }
    toast.success("Rules sent for approval"); onClose();
  });
  return <FormDialog allowed={permission.allowed} title="Change the rules for leases" description="They count for leases that start on that day or later. Leases that exist stay as they are." form={form} submitLabel="Send for approval" busy={changing.isLoading} message={message} onSubmit={(event) => void submit(event)} onClose={onClose}
    fields={[{ type: InputTypes.NUMBER, name: "shortMonths", label: "Most months of a short lease", min: 0, max: 12, required: true, description: "Zero puts every lease on the balance sheet." }, { type: InputTypes.NUMBER, name: "lowValue", label: `Low value: most it costs when new, in ${currencyName(company.ledgerCurrency)}`, min: 0, description: "Empty sets no limit." }, { type: InputTypes.DATE, name: "from", label: "Counts from", required: true }, { type: InputTypes.TEXT, name: "reason", label: "Reason" }]} />;
}

function LeaseRules({ company, changing, onClose }: { company: LedgerCompany; changing: boolean; onClose: () => void }) {
  const base = { ...ledgerAudit.leases, companyId: company.id }; const query = useLeaseRulesQuery(base, { refetchOnMountOrArgChange: true }); const { data, problem } = useRead(query, leaseRulesSchema, "The rules could not be read.");
  const table = useServerTable({ pageSize: 20, resetKey: company.id }); const history = useLeaseRulesHistoryQuery({ ...base, page: table.page, pageSize: table.pageSize }, { refetchOnMountOrArgChange: true });
  const [approve] = useApproveLeaseRulesMutation(); const [reject] = useRejectLeaseRulesMutation(); const usual = data?.usual ?? null; const symbol = company.ledgerCurrency.symbol; const text = useMemo<RulesText>(() => ({ rows: leaseRuleRows(symbol), usual }), [symbol, usual]);
  if (problem) return <ProblemNote message={problem} onRetry={() => void query.refetch()} />;
  if (!data) return <RowsSkeleton label="Loading rules" />;
  return <><RulesNow set={data.rules} text={text} decide={{ name: "Rules for leases", approveKey: ledgerKeys.approveLeaseRules, rejectKey: ledgerKeys.rejectLeaseRules, approve: (ruleId) => approve({ ...base, ruleId }), reject: (ruleId, reason) => reject({ ...base, ruleId, domainEntitiesFinanceLedgerFinanceDecisionRequest: { reason } }) }}><RulesHistory table={table} query={history} text={text} /></RulesNow>
    {!changing ? null : data.rules.waiting ? <ProblemNote message="A change already waits for approval. It must be decided first." /> : <LeaseRulesDialog company={company} set={data.rules} usual={data.usual} onClose={onClose} />}</>;
}

/** Which leases may stay off the balance sheet. The company chooses, and another person approves. */
export function LeaseRulesPage() {
  const [changing, setChanging] = useState(false);
  return <LedgerFrame title="Lease rules" description="Which leases may stay off the balance sheet and are rent on the day they are paid." action={() => <PermissionGuard require={ledgerKeys.changeLeaseRules}><Button size="sm" onClick={() => setChanging(true)}><SlidersHorizontal />Change the rules</Button></PermissionGuard>}>
    {(company) => <LeaseRules key={company.id} company={company} changing={changing} onClose={() => setChanging(false)} />}
  </LedgerFrame>;
}

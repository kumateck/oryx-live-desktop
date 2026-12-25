import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Settings2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { TableMenu } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import type { WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import { PageSkeleton } from "@/shared/skeleton/page-skeletons";
import { useApproveCreditRuleMutation, useAskCreditRuleMutation, useCreditRulesQuery, useRejectCreditRuleMutation } from "../api/credit-api";
import { useRead } from "../hooks/use-read";
import { creditRulesSchema, deliveryActions, ruleFormSchema, ruleRows, type CreditRule, type CreditRuleChoice, type RuleFormValues } from "../lib/credit";
import { dateText, ledgerAudit, ledgerDate, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { AskedState, SaveDialog, refusal } from "./credit-form";
import { LedgerFrame, ProblemNote } from "./ledger-frame";
import { twoLines } from "./paged-table";
import { DecisionDialog, decisionItems, type Step } from "./setup-decision";

const keys = { approve: ledgerKeys.approveCreditRule, reject: ledgerKeys.rejectCreditRule };
const column = dataTableColumns<CreditRule>();

function RuleDialog({ company, now, onClose }: { company: LedgerCompany; now: CreditRuleChoice; onClose: () => void }) {
  const [ask] = useAskCreditRuleMutation();
  const form = useForm<RuleFormValues>({ resolver: zodResolver(ruleFormSchema), defaultValues: { fromDate: new Date(), action: deliveryActions[now.action] ?? null, lateDays: now.lateDays, countDelivered: now.countDelivered, countOrders: now.countOrders, needsLimit: now.needsLimit, disputedOutOfHolds: now.disputedOutOfHolds, disputedOutOfReminders: now.disputedOutOfReminders, reason: "" } });
  const fields: WizardField<RuleFormValues>[] = [
    { type: InputTypes.SELECT, name: "action", label: "When goods leave for a customer on hold", mode: "single", source: "sync", options: [...deliveryActions], required: true }, { type: InputTypes.DATE, name: "fromDate", label: "First day", required: true },
    { type: InputTypes.NUMBER, name: "lateDays", label: "On hold when an invoice is late by more than, in days", min: 0, max: 365, step: 1, required: true }, { type: InputTypes.SWITCH, name: "needsLimit", label: "A customer without a limit is on hold", description: "Off: only a limit that is passed or a late invoice counts." },
    { type: InputTypes.SWITCH, name: "countDelivered", label: "Count goods delivered and not invoiced" }, { type: InputTypes.SWITCH, name: "countOrders", label: "Count approved orders" },
    { type: InputTypes.SWITCH, name: "disputedOutOfHolds", label: "Leave disputed amounts out of holds" }, { type: InputTypes.SWITCH, name: "disputedOutOfReminders", label: "Leave disputed amounts out of reminders" },
    { type: InputTypes.TEXTAREA, name: "reason", label: "Reason", required: true, className: "md:col-span-2" },
  ];
  return <SaveDialog wide permissionKey={ledgerKeys.editCreditRule} title="Change the credit rule" description="The current rule counts until the first day of the new one, once another person approves it." form={form} fields={fields} submitLabel="Send for approval" done="New rule sent for approval" onClose={onClose}
    send={({ action, fromDate, ...values }) => ask({ ...ledgerAudit.credit, companyId: company.id, domainEntitiesFinanceLedgerAskFinanceCreditRuleRequest: { ...values, fromDate: dateText(fromDate ?? new Date()), action: action?.value === "2" ? 2 : action?.value === "1" ? 1 : 0 } })} />;
}

function Rule({ company }: { company: LedgerCompany }) {
  const me = useCurrentUser()?.id; const [changing, setChanging] = useState(false); const [deciding, setDeciding] = useState<{ row: CreditRule; step: Step } | null>(null);
  const [approve] = useApproveCreditRuleMutation(); const [reject] = useRejectCreditRuleMutation();
  const query = useCreditRulesQuery({ ...ledgerAudit.credit, companyId: company.id }, { refetchOnMountOrArgChange: true }); const { data, problem } = useRead(query, creditRulesSchema, "The credit rule could not be read.");
  const columns = useMemo(() => column.columns([
    column.accessor("fromDate", { header: "First day", size: 100, cell: ({ row }) => ledgerDate(row.original.fromDate) }),
    column.accessor((row) => ruleRows(row)[0]?.value ?? "", { id: "rule", header: "Rule", size: 400, cell: ({ row }) => <ul className="space-y-0.5 whitespace-normal break-words text-sm">{ruleRows(row.original).map((item) => <li key={item.label}>{item.label}: <span className="font-medium">{item.value}</span></li>)}</ul> }),
    column.accessor((row) => row.reason ?? "", { id: "reason", header: "Reason", size: 165, cell: ({ row }) => twoLines(row.original.reason ?? "–") }),
    column.accessor("status", { header: "Status", size: 170, cell: ({ row }) => <AskedState row={row.original} me={me} /> }),
    column.display({ id: "actions", header: "", size: 50, cell: ({ row: { original: row } }) => <TableMenu label={`Actions for the rule from ${ledgerDate(row.fromDate)}`} items={decisionItems(row, me, keys, (step) => setDeciding({ row, step }))} /> }),
  ]), [me]);
  if (problem) return <ProblemNote message={problem} onRetry={() => void query.refetch()} />;
  if (!data) return <PageSkeleton label="Loading the credit rule" />;
  return <><section aria-label="In use now" className="rounded-md border p-4"><div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h2 className="font-medium">In use now</h2><PermissionGuard require={ledgerKeys.editCreditRule}><Button size="sm" onClick={() => setChanging(true)}><Settings2 />Change the rule</Button></PermissionGuard></div>
    <dl className="grid gap-3 text-sm sm:grid-cols-2 xl:grid-cols-3">{ruleRows(data.now).map((row) => <div key={row.label}><dt className="text-muted-foreground">{row.label}</dt><dd className="font-medium">{row.value}</dd></div>)}</dl></section>
    <ClientDataTable label="Credit rules" columns={columns} rows={data.history} getRowId={(row) => row.id} refreshing={query.isFetching} emptyTitle="No changes yet" emptyDescription="The usual rule is in use: nothing happens when goods leave." />
    {changing ? <RuleDialog company={company} now={data.now} onClose={() => setChanging(false)} /> : null}
    {deciding ? <DecisionDialog step={deciding.step} title={`the rule from ${ledgerDate(deciding.row.fromDate)}`} what="It counts from its first day, for every delivery to a customer." rejected="The current rule stays." keys={keys} onClose={() => setDeciding(null)} save={async (reason) => {
      const base = { ...ledgerAudit.credit, companyId: company.id, id: deciding.row.id }; return refusal(reason === null ? await approve(base) : await reject({ ...base, domainEntitiesFinanceLedgerFinanceDecisionRequest: { reason } }));
    }}><ul className="space-y-1 text-sm">{ruleRows(deciding.row).map((row) => <li key={row.label}>{row.label}: <span className="font-medium">{row.value}</span></li>)}</ul></DecisionDialog> : null}</>;
}

/** When a customer is on hold, and what that does to a delivery. Nothing, until a company chooses. */
export function CreditRulePage() {
  return <LedgerFrame title="Credit rule" description="What counts towards a credit limit, when a customer is on hold, and what happens when goods leave.">{(company) => <Rule key={company.id} company={company} />}</LedgerFrame>;
}

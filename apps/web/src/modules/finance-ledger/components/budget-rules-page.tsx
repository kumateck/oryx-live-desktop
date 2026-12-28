import { useMemo, useState } from "react";
import { Plus, ThumbsDown, ThumbsUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TableMenu } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { ClientDataTable, dataTableColumns, useServerTable } from "@/shared/datatable";
import { useBudgetRulesQuery, useHeldMoneyQuery } from "../api/budget-api";
import { useRead } from "../hooks/use-read";
import { actionLabel, basisLabel, budgetRuleSchema, heldOutcome, heldSchema, outcomeLabel, signed, type BudgetRule, type HeldMoney } from "../lib/budgets";
import { decision, ledgerAudit, ledgerDate, ledgerKeys, needsAnother, rateStatusLabel, type LedgerCompany } from "../lib/ledger";
import { BookTabs } from "./book-tabs";
import { BudgetRuleDecision, BudgetRuleDialog, ruleName } from "./budget-rule-dialogs";
import { LedgerFrame, StatusBadge } from "./ledger-frame";
import { PagedTable, rightCell, rightHead, twoLines } from "./paged-table";

const rules = dataTableColumns<BudgetRule>(); const held = dataTableColumns<HeldMoney>(); const rulesSchema = budgetRuleSchema.array();

function RulesTable({ company }: { company: LedgerCompany }) {
  const me = useCurrentUser(); const [deciding, setDeciding] = useState<{ rule: BudgetRule; approving: boolean } | null>(null);
  const query = useBudgetRulesQuery({ ...ledgerAudit.budgets, companyId: company.id }, { refetchOnMountOrArgChange: true }); const { data, problem } = useRead(query, rulesSchema, "The rules could not be read.");
  const columns = useMemo(() => rules.columns([
    rules.accessor("fromDate", { header: "From", size: 90, cell: ({ row }) => ledgerDate(row.original.fromDate) }),
    rules.accessor((row) => row.account ?? "", { id: "account", header: "For", size: 185, cell: ({ row }) => twoLines(row.original.account ?? "Every cost account", row.original.reason) }),
    rules.accessor("action", { header: "Over budget", size: 165, cell: ({ row }) => twoLines(actionLabel(row.original.action), row.original.tolerancePercent ? `${row.original.tolerancePercent} percent over is accepted` : null) }),
    rules.accessor("basis", { header: "Months", size: 115, cell: ({ row }) => basisLabel(row.original.basis) }),
    rules.accessor((row) => row.createdBy ?? "", { id: "asked", header: "Asked by", size: 120, cell: ({ row }) => twoLines(row.original.createdBy ?? "–") }),
    rules.accessor("status", { header: "Status", size: 155, cell: ({ row: { original: rule } }) => <div><StatusBadge status={rule.status} label={rateStatusLabel(rule.status)} /><div className="text-xs break-words text-muted-foreground">{rule.status === decision.waiting && needsAnother(rule, me?.id) ? "Another person must approve it" : [rule.decidedBy, rule.decisionReason].filter(Boolean).join(": ")}</div></div> }),
    rules.display({ id: "actions", header: "", size: 50, cell: ({ row: { original: rule } }) => rule.status === decision.waiting ? <TableMenu label={`Actions for ${ruleName(rule)}`} items={[
      ...(needsAnother(rule, me?.id) ? [] : [{ id: "approve", label: "Approve", icon: ThumbsUp, require: ledgerKeys.approveBudgetRules, onSelect: () => setDeciding({ rule, approving: true }) }]),
      { id: "reject", label: "Reject", icon: ThumbsDown, destructive: true, require: ledgerKeys.rejectBudgetRules, onSelect: () => setDeciding({ rule, approving: false }) }]} /> : null }),
  ]), [me?.id]);
  return <><p className="text-sm text-muted-foreground">Without a rule ORYX warns and asks for a reason, on the budget of the year so far.</p>
    <ClientDataTable label="Budget rules" columns={columns} rows={data ?? []} getRowId={(row) => row.id} loading={query.isLoading} error={problem} onRetry={() => void query.refetch()} emptyTitle="No rules yet" />
    {deciding ? <BudgetRuleDecision company={company} rule={deciding.rule} approving={deciding.approving} onClose={() => setDeciding(null)} /> : null}</>;
}

function HeldTable({ company }: { company: LedgerCompany }) {
  const [unchecked, setUnchecked] = useState(false); const symbol = company.ledgerCurrency.symbol; const table = useServerTable({ pageSize: 20, resetKey: `${company.id}|${unchecked}` });
  const query = useHeldMoneyQuery({ ...ledgerAudit.budgets, companyId: company.id, page: table.page, pageSize: table.pageSize, ...(unchecked ? { outcome: heldOutcome.cannotCheck } : {}) }, { refetchOnMountOrArgChange: true });
  const columns = useMemo(() => held.columns([
    held.accessor("date", { header: "Expected", size: 95, cell: ({ row }) => ledgerDate(row.original.date) }),
    held.accessor((row) => row.reference ?? "", { id: "reference", header: "For", size: 190, cell: ({ row }) => twoLines(row.original.reference ?? row.original.sourceKey, row.original.description) }),
    held.accessor("stage", { header: "Stage", size: 90, cell: ({ row }) => row.original.stage === 0 ? "Requested" : "Ordered" }),
    held.accessor((row) => row.account ?? "", { id: "account", header: "Account", size: 180, cell: ({ row }) => twoLines(row.original.account ?? "Not known", row.original.costCentre) }),
    held.accessor("open", { header: rightHead("Held"), size: 115, cell: ({ row }) => rightCell(signed(row.original.open, symbol)) }),
    held.accessor("outcome", { header: "Budget", size: 215, cell: ({ row: { original: row } }) => <div className="whitespace-normal break-words"><Badge variant={row.outcome >= heldOutcome.warning ? "destructive" : row.outcome === heldOutcome.cannotCheck ? "outline" : "secondary"}>{outcomeLabel(row.outcome)}</Badge><div className="text-xs text-muted-foreground">{[row.message, row.reason].filter(Boolean).join(" ")}</div></div> }),
  ]), [symbol]);
  return <><div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground"><Button size="sm" variant={unchecked ? "default" : "outline"} aria-pressed={unchecked} onClick={() => setUnchecked(!unchecked)}>Only what could not be checked</Button>Money kept free for requests and orders that are not in the books yet.</div>
    <PagedTable label="Held money" query={query} schema={heldSchema} table={table} columns={columns} unread="The held money could not be read." empty="Nothing is held" /></>;
}

/** What happens when somebody wants to spend more than the budget has, and the money held for them. */
export function BudgetRulesPage() {
  const [adding, setAdding] = useState(false);
  return <LedgerFrame title="Budget rules" description="Warn or stop when a request or an order costs more than the budget has free. The purchase screens do not ask yet." keepView action={() => <PermissionGuard require={ledgerKeys.editBudgetRules}><Button size="sm" onClick={() => setAdding(true)}><Plus />New rule</Button></PermissionGuard>}>
    {(company) => <><BookTabs key={company.id} label="Budget rules" tabs={[{ value: "rules", label: "Rules", content: () => <RulesTable company={company} /> }, { value: "held", label: "Held money", content: () => <HeldTable company={company} /> }]} />{adding ? <BudgetRuleDialog company={company} onClose={() => setAdding(false)} /> : null}</>}
  </LedgerFrame>;
}

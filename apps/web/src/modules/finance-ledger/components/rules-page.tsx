import { useMemo, useState } from "react";
import { CopyPlus, Plus, ThumbsDown, ThumbsUp } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmActionDialog, ReasonDialog, TableMenu } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { useApprovePostingRuleMutation, usePostingRulesQuery, useRejectPostingRuleMutation } from "../api/ledger-api";
import { factTypeLabel, lineSentence, ruleSchema, rulesInUse, ruleTitle, type PostingRule } from "../lib/facts";
import { dateText, decision, ledgerAudit, ledgerDate, ledgerKeys, rateStatusLabel, roleLabel, type LedgerCompany, needsAnother } from "../lib/ledger";
import { LedgerFrame, StatusBadge } from "./ledger-frame";
import { RuleDialog } from "./rule-dialog";

const column = dataTableColumns<PostingRule>();

function RuleLines({ rule }: { rule: PostingRule }) {
  return <ul className="whitespace-normal break-words text-sm">{rule.lines.map((line, index) => <li key={index}>{lineSentence(line)}</li>)}
    {rule.differenceRole != null ? <li className="text-muted-foreground">Any difference: {roleLabel(rule.differenceRole)}</li> : null}</ul>;
}

function RuleDecision({ company, rule, approving, onClose }: { company: LedgerCompany; rule: PostingRule; approving: boolean; onClose: () => void }) {
  const [approve] = useApprovePostingRuleMutation(); const [reject] = useRejectPostingRuleMutation();
  const base = { ...ledgerAudit.rules, companyId: company.id, id: rule.id };
  if (approving) return <ConfirmActionDialog title="Approve posting rule?" description={`${ruleTitle(rule)}. ORYX posts entries by this rule without asking anyone again. It cannot change afterwards; entries already posted stay as they are.`} confirmLabel="Approve" busyLabel="Approving…"
    destructive={false} require={ledgerKeys.approveRule} onClose={onClose} onConfirm={async () => {
      const result = await approve(base); if ("error" in result) return apiErrorMessage(result.error);
      toast.success("Posting rule approved"); return null;
    }}><RuleLines rule={rule} /></ConfirmActionDialog>;
  return <ReasonDialog title="Reject posting rule?" description={`${ruleTitle(rule)}. The earlier version stays in use.`} label="Reason" confirmLabel="Reject" busyLabel="Rejecting…" maxLength={500} require={ledgerKeys.rejectRule} onClose={onClose} onConfirm={async (reason) => {
    const result = await reject({ ...base, domainEntitiesFinanceLedgerFinanceDecisionRequest: { reason } }); if ("error" in result) return apiErrorMessage(result.error);
    toast.success("Posting rule rejected"); return null;
  }} />;
}

function RulesTable({ company, onNew }: { company: LedgerCompany; onNew: (from: PostingRule) => void }) {
  const me = useCurrentUser();
  const [deciding, setDeciding] = useState<{ rule: PostingRule; approving: boolean } | null>(null);
  const query = usePostingRulesQuery({ ...ledgerAudit.rules, companyId: company.id }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? ruleSchema.array().safeParse(query.currentData) : null, [query.currentData]);
  const rows = useMemo(() => parsed?.success ? parsed.data : [], [parsed]);
  const columns = useMemo(() => {
    const used = rulesInUse(rows, dateText(new Date()));
    return column.columns([
      column.accessor((row) => factTypeLabel(row.type), { id: "type", header: "When", size: 180, cell: ({ row: { original: rule } }) => <div className="whitespace-normal"><div className="font-medium">{factTypeLabel(rule.type)}</div><div className="text-xs text-muted-foreground">Version {rule.version} from {ledgerDate(rule.fromDate)}</div></div> }),
      column.display({ id: "lines", header: "ORYX posts", size: 340, cell: ({ row }) => <RuleLines rule={row.original} /> }),
      column.accessor((row) => row.createdBy ?? "", { id: "by", header: "Prepared by", size: 150, cell: ({ row: { original: rule } }) => rule.pack ? `Setup pack ${rule.pack}` : rule.createdBy ?? "–" }),
      column.accessor("status", { header: "Status", size: 170, cell: ({ row: { original: rule } }) => <div className="space-y-0.5">{used.has(rule.id) ? <Badge>In use</Badge> : <StatusBadge status={rule.status} label={rateStatusLabel(rule.status)} />}
        {rule.decisionReason ? <div className="whitespace-normal break-words text-xs text-muted-foreground">{rule.decisionReason}</div> : rule.status === decision.waiting && needsAnother(rule, me?.id) ? <div className="whitespace-normal text-xs text-muted-foreground">Another person must approve it</div> : null}</div> }),
      column.display({ id: "actions", header: "", size: 50, cell: ({ row: { original: rule } }) => <TableMenu label={`Actions for ${factTypeLabel(rule.type)} version ${rule.version}`} items={rule.status === decision.waiting ? [
        ...(needsAnother(rule, me?.id) ? [] : [{ id: "approve", label: "Approve", icon: ThumbsUp, require: ledgerKeys.approveRule, onSelect: () => setDeciding({ rule, approving: true }) }]),
        { id: "reject", label: "Reject", icon: ThumbsDown, destructive: true, require: ledgerKeys.rejectRule, onSelect: () => setDeciding({ rule, approving: false }) },
      ] : [{ id: "next", label: "Prepare next version", icon: CopyPlus, require: ledgerKeys.createRule, onSelect: () => onNew(rule) }]} /> }),
    ]);
  }, [me?.id, onNew, rows]);
  return <><ClientDataTable label="Posting rules" columns={columns} rows={rows} getRowId={(row) => row.id} loading={query.isLoading} onRetry={() => void query.refetch()} error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The posting rules could not be read." : null}
    emptyTitle="No posting rules yet" emptyDescription="Apply an industry pack in Company Setup, or prepare the first rule." />
    {deciding ? <RuleDecision company={company} rule={deciding.rule} approving={deciding.approving} onClose={() => setDeciding(null)} /> : null}</>;
}

export function RulesPage() {
  const [editing, setEditing] = useState<{ from: PostingRule | null } | null>(null);
  const [next] = useState(() => (from: PostingRule) => setEditing({ from }));
  return <LedgerFrame title="Posting rules" description="How each fact from daily work becomes an entry. An approved rule never changes; a correction is its next version."
    action={() => <PermissionGuard require={ledgerKeys.createRule}><Button size="sm" onClick={() => setEditing({ from: null })}><Plus />New rule</Button></PermissionGuard>}>
    {(company) => <><RulesTable company={company} onNew={next} />{editing ? <RuleDialog company={company} from={editing.from} onClose={() => setEditing(null)} /> : null}</>}
  </LedgerFrame>;
}

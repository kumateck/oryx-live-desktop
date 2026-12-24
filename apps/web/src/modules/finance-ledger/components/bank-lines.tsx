import { useMemo, useState } from "react";
import { Check, ListChecks, MessageSquareText, Percent, Search, TrendingDown, TrendingUp, Banknote } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { ConfirmActionDialog, ReasonDialog, TableMenu } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { dataTableColumns, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { useAcceptBankSuggestionsMutation, useBankLinesQuery, useConfirmPaymentsMutation, useExplainBankLineMutation, useMatchBankLinesMutation, usePostBankCostMutation } from "../api/bank-api";
import { candidateKind, lineName, suggestionSchema, type BankAccount, type BankCandidate, type BankLine, type BankSuggestion } from "../lib/bank";
import { ledgerAudit, ledgerDate, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { MatchLinesDialog } from "./match-lines-dialog";
import { PagedTable, rightCell, rightHead, twoLines } from "./paged-table";
import { ReceiptDialog } from "./receipt-dialogs";
import { statementAmount } from "../lib/statements";

const column = dataTableColumns<BankSuggestion>();
const costs = [{ kind: 0, label: "Post as a bank charge", title: "Post this as a bank charge?", out: true, icon: Percent }, { kind: 1, label: "Post as interest received", title: "Post this as interest received?", out: false, icon: TrendingUp }, { kind: 2, label: "Post as interest paid", title: "Post this as interest paid?", out: true, icon: TrendingDown }] as const;
type Step = { step: "accept"; line: BankLine; candidate: BankCandidate } | { step: "cost"; line: BankLine; cost: (typeof costs)[number] } | { step: "explain" | "match" | "receipt"; line: BankLine };

/** One step on a bank line that needs only a yes or a reason. */
function LineStepDialog({ company, account, step, onClose }: { company: LedgerCompany; account: BankAccount; step: Step; onClose: () => void }) {
  const [match] = useMatchBankLinesMutation(); const [confirm] = useConfirmPaymentsMutation(); const [post] = usePostBankCostMutation(); const [explain] = useExplainBankLineMutation(); const [requestId] = useState(() => crypto.randomUUID());
  const { line } = step; const base = { ...ledgerAudit.bank, companyId: company.id }; const shown = `${ledgerDate(line.date)}, ${statementAmount(line.amount, account.currency.symbol)}, ${lineName(line)}`;
  if (step.step === "match") return <MatchLinesDialog company={company} account={account} line={line} onClose={onClose} />;
  if (step.step === "receipt") return <ReceiptDialog company={company} from={{ account, line }} onClose={onClose} />;
  if (step.step === "explain") return <ReasonDialog title="Explain this line" description={`${shown}. It stays a difference between the bank and the books, but the account can be agreed with it.`} label="Why it is not in the books" confirmLabel="Save" busyLabel="Saving…" maxLength={500} require={ledgerKeys.explainBankLine} onClose={onClose}
    onConfirm={async (reason) => { const result = await explain({ ...base, id: line.id, domainEntitiesFinanceLedgerFinanceReasonRequest: { reason } }); if ("error" in result) return apiErrorMessage(result.error); toast.success("Explanation saved"); return null; }} />;
  if (step.step === "cost") return <ConfirmActionDialog title={step.cost.title} description={`${shown}. It is posted to the ledger on that day and matched with this line.`} confirmLabel="Post" busyLabel="Posting…" destructive={false} require={ledgerKeys.postBankCost} onClose={onClose}
    onConfirm={async () => { const result = await post({ ...base, id: line.id, domainEntitiesFinanceLedgerPostFinanceBankCostRequest: { kind: step.cost.kind } }); if ("error" in result) return apiErrorMessage(result.error); toast.success("Posted and matched"); return null; }} />;
  if (step.step !== "accept") return null;
  const { candidate } = step; const ledger = candidate.kind === candidateKind.ledgerLine;
  return <ConfirmActionDialog title={ledger ? "Match these two?" : "Did the bank pay this?"} description={ledger ? `The bank: ${shown}. The books: ${ledgerDate(candidate.date)}, ${candidate.description}.` : `The bank: ${shown}. ORYX: ${candidate.description}. The payment is posted on the day of the bank and matched with this line.`}
    confirmLabel={ledger ? "Match" : "Record as paid"} busyLabel="Saving…" destructive={false} require={ledger ? ledgerKeys.matchBankLine : ledgerKeys.confirmPayment} onClose={onClose}
    onConfirm={async () => {
      const result = ledger ? await match({ ...base, id: account.id, domainEntitiesFinanceLedgerMatchFinanceBankLinesRequest: { requestId, statementLineIds: [line.id], entryLineIds: candidate.ids } })
        : await confirm({ ...ledgerAudit.payments, companyId: company.id, domainEntitiesFinanceLedgerConfirmFinancePaymentsPaidRequest: { paymentIds: candidate.ids, date: line.date.slice(0, 10), bankAmount: null, statementLineId: line.id } });
      if ("error" in result) return apiErrorMessage(result.error); toast.success(ledger ? "Matched" : "Payment recorded and matched"); return null;
    }} />;
}

/** What the bank shows and ORYX has no match for yet. ORYX only suggests; a person decides each match. */
export function BankLines({ company, account }: { company: LedgerCompany; account: BankAccount }) {
  const [step, setStep] = useState<Step | null>(null); const table = useServerTable({ pageSize: 20 }); const permission = usePermissionAction(ledgerKeys.matchBankLine); const [accept, accepting] = useAcceptBankSuggestionsMutation();
  const query = useBankLinesQuery({ ...ledgerAudit.bank, companyId: company.id, id: account.id, page: table.page, pageSize: table.pageSize }, { refetchOnMountOrArgChange: true });
  const certain = useMemo(() => { const read = suggestionSchema.array().safeParse(query.currentData?.data ?? []); return read.success ? read.data.filter((row) => row.isCertain && row.candidates[0]?.kind === candidateKind.ledgerLine).map((row) => row.id) : []; }, [query.currentData]);
  const columns = useMemo(() => column.columns([
    column.accessor((row) => row.line.date, { id: "date", header: "Date", size: 105, cell: ({ row }) => ledgerDate(row.original.line.date) }),
    column.accessor((row) => lineName(row.line), { id: "line", header: "The bank shows", size: 250, cell: ({ row: { original: { line } } }) => twoLines(lineName(line), line.explanation ? `Explained: ${line.explanation}` : line.description ? line.reference : null) }),
    column.accessor((row) => row.line.amount, { id: "amount", header: rightHead("Amount"), size: 135, cell: ({ row }) => rightCell(statementAmount(row.original.line.amount, account.currency.symbol)) }),
    column.display({ id: "suggested", header: "Could be", size: 330, cell: ({ row: { original: { line, candidates, isCertain } } }) => { const first = candidates[0]; return first ? <div className="flex items-start justify-between gap-2 whitespace-normal"><div className="min-w-0 break-words"><div>{first.description} {isCertain ? <Badge variant="secondary">Sure</Badge> : null}</div>
      <div className="text-xs text-muted-foreground">{ledgerDate(first.date)}{first.reasons.length ? `, ${first.reasons.join(", ").toLowerCase()}` : ""}{candidates.length > 1 ? `. ${candidates.length - 1} more under the menu` : ""}</div></div>
      <PermissionGuard require={first.kind === candidateKind.ledgerLine ? ledgerKeys.matchBankLine : ledgerKeys.confirmPayment}><Button size="sm" variant="outline" aria-label={`Accept ${first.description}`} onClick={() => setStep({ step: "accept", line, candidate: first })}><Check />{first.kind === candidateKind.ledgerLine ? "Match" : "Paid"}</Button></PermissionGuard></div> : <span className="text-sm text-muted-foreground">Nothing in ORYX has this amount</span>; } }),
    column.display({ id: "actions", header: "", size: 50, cell: ({ row: { original: { line, candidates } } }) => <TableMenu label={`Actions for ${lineName(line)}, ${statementAmount(line.amount, account.currency.symbol)}`} items={[
      ...candidates.slice(1, 6).map((candidate) => ({ id: candidate.ids.join(), label: `${candidate.kind === candidateKind.ledgerLine ? "Match with" : "Paid:"} ${candidate.description}`, icon: Check, require: candidate.kind === candidateKind.ledgerLine ? ledgerKeys.matchBankLine : ledgerKeys.confirmPayment, onSelect: () => setStep({ step: "accept" as const, line, candidate }) })),
      { id: "find", label: "Find in the books", icon: Search, require: ledgerKeys.matchBankLine, onSelect: () => setStep({ step: "match", line }) },
      ...(line.isOpening ? [] : [...(line.amount > 0 ? [{ id: "receipt", label: "Money from a customer", icon: Banknote, require: ledgerKeys.recordReceipt, onSelect: () => setStep({ step: "receipt" as const, line }) }] : []),
        ...costs.filter((cost) => cost.out === line.amount < 0).map((cost) => ({ id: cost.label, label: cost.label, icon: cost.icon, require: ledgerKeys.postBankCost, onSelect: () => setStep({ step: "cost" as const, line, cost }) }))]),
      { id: "explain", label: "Explain the difference", icon: MessageSquareText, require: ledgerKeys.explainBankLine, onSelect: () => setStep({ step: "explain", line }) },
    ]} /> }),
  ]), [account.currency.symbol]);
  const acceptAll = async () => {
    const denied = permission.check(); if (denied) { toast.error(denied); return; }
    const result = await accept({ ...ledgerAudit.bank, companyId: company.id, id: account.id, domainEntitiesFinanceLedgerAcceptFinanceBankSuggestionsRequest: { statementLineIds: certain } });
    if ("error" in result) toast.error(apiErrorMessage(result.error)); else toast.success("Sure matches accepted");
  };
  return <>{certain.length ? <PermissionGuard require={ledgerKeys.matchBankLine}><div><Button size="sm" variant="outline" disabled={accepting.isLoading} onClick={() => void acceptAll()}>{accepting.isLoading ? <Spinner /> : <ListChecks />}Accept the {certain.length} sure {certain.length === 1 ? "match" : "matches"} on this page</Button></div></PermissionGuard> : null}
    <PagedTable label="Bank lines" query={query} schema={suggestionSchema} table={table} columns={columns} unread="The bank lines could not be read." empty="Every bank line is matched" />
    {step ? <LineStepDialog company={company} account={account} step={step} onClose={() => setStep(null)} /> : null}</>;
}

import { useMemo, useState } from "react";
import { Ban, Banknote, CalendarClock, Check, FileX, HandCoins, Settings2, Trash2, X } from "lucide-react";
import { useParams } from "react-router";
import { Badge } from "@/components/ui/badge";
import { ConfirmActionDialog, DropdownButton, ReasonDialog, TableMenu, TableMenuHeader, type ActionEntry } from "@/shared/actions";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { ListDataTable, dataTableColumns } from "@/shared/datatable";
import { KeyFact, KeyFacts } from "@/shared/detail/key-facts";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDate, formatDateTime } from "@/shared/format/dates";
import { send } from "@/shared/hr/hr-records";
import { LoanMonths } from "@/shared/hr/loan-months";
import { RecordProblem, RecordText } from "@/shared/hr/record-problem";
import { LoanStatus, isLoanOpen, loanKindLabels, loanPermissions as keys, loanSchema, loanStatusLabel, staffLoansApi, type LoanRepayment, type StaffLoan } from "@/shared/hr/staff-loans-api";
import { PageHeader } from "@/shared/navigation/page-header";
import { money } from "@/shared/payroll/money";
import { DetailPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { ApproveLoanDialog, PayOutDialog, PlanDialog, RepaymentDialog } from "./loan-dialogs";
import { loansRoot } from "./loans-page";

const list = { label: "Staff loans", to: loansRoot };
const column = dataTableColumns<LoanRepayment>();
type Step = "approve" | "reject" | "cancel" | "pay" | "plan" | "repay" | "write-off";

/** Who has to act next when it is not the reader, or null. The server refuses the same. */
export function loanBlock(loan: StaffLoan): string | null {
  if (loan.isMine) return "This is your own loan, so somebody else handles it.";
  if (loan.status === LoanStatus.Waiting && loan.isMyEntry) return "You entered this, so somebody else approves it.";
  return loan.status === LoanStatus.Approved && loan.isMyApproval ? "You approved this, so somebody else pays it out." : null;
}
function stepsFor(loan: StaffLoan, open: (step: Step) => void): ActionEntry[] {
  if (loan.isMine) return [];
  const waiting = loan.status === LoanStatus.Waiting, approved = loan.status === LoanStatus.Approved, free = loan.status === LoanStatus.PaidOut && loan.balance - loan.inPayroll > 0;
  return [
    ...(waiting && !loan.isMyEntry ? [{ id: "approve", label: "Approve", icon: Check, require: keys.approve, onSelect: () => open("approve") }] : []),
    ...(waiting ? [{ id: "reject", label: "Reject", icon: X, require: keys.reject, onSelect: () => open("reject") }] : []),
    ...(approved && !loan.isMyApproval ? [{ id: "pay", label: "Record payment", icon: Banknote, require: keys.payOut, onSelect: () => open("pay") }] : []),
    ...(free ? [{ id: "repay", label: "Record a repayment", icon: HandCoins, require: keys.repay, onSelect: () => open("repay") }, { id: "plan", label: "Change the months", icon: CalendarClock, require: keys.plan, onSelect: () => open("plan") }] : []),
    ...(waiting || approved ? [{ id: "cancel", label: "Cancel", icon: Ban, require: keys.cancel, destructive: true, separated: true, onSelect: () => open("cancel") }] : []),
    ...(free && loan.inPayroll === 0 ? [{ id: "write-off", label: "Write off the rest", icon: FileX, require: keys.writeOff, destructive: true, separated: true, onSelect: () => open("write-off") }] : []),
  ];
}
const by = (name: string | null, at: string | null) => [name, at].filter(Boolean).join(", ") || null;

function Repayments({ loan }: { loan: StaffLoan }) {
  const [remove] = staffLoansApi.useDeleteLoanRepaymentMutation();
  const permission = usePermissionAction(keys.removeRepayment);
  const [removing, setRemoving] = useState<LoanRepayment | null>(null);
  const may = !loan.isMine && loan.status === LoanStatus.PaidOut;
  const columns = useMemo(() => column.columns([
    column.accessor((row) => formatDate(row.paidOn) ?? "", { id: "paidOn", header: "Paid on", size: 110 }),
    column.accessor((row) => money(row.amount), { id: "amount", header: "Amount (GHS)", size: 125 }),
    column.accessor((row) => row.reference ?? "–", { id: "reference", header: "Reference", size: 130, cell: ({ row }) => <span className="break-words">{row.original.reference ?? "–"}<span className="block text-muted-foreground">{row.original.recordedBy}</span></span> }),
    column.display({ id: "actions", size: 56, enableHiding: false, header: () => <TableMenuHeader />, cell: ({ row }) => <TableMenu label={`Actions for the repayment of ${money(row.original.amount)}`}
      items={may ? [{ id: "delete", label: "Delete", icon: Trash2, destructive: true, require: keys.removeRepayment, onSelect: () => setRemoving(row.original) }] : []} /> }),
  ]), [may]);
  return <section className="min-w-0 space-y-2"><h2 className="text-sm font-semibold">Paid by hand</h2>
    {loan.repayments.length ? <ListDataTable label="Paid by hand" columns={columns} rows={loan.repayments} getRowId={(row) => row.id} /> : <p className="text-sm text-muted-foreground">Nothing was paid outside payroll.</p>}
    {removing ? <ConfirmActionDialog require={keys.removeRepayment} title={`Delete the repayment of ${money(removing.amount)}?`} description="Use this for a mistake. The amount is owed again and is added to the months after the plan." confirmLabel="Delete repayment" busyLabel="Deleting…" onClose={() => setRemoving(null)}
      onConfirm={() => send(permission.check, () => remove({ id: loan.id, repaymentId: removing.id }), "Repayment deleted")} /> : null}</section>;
}

function LoanView({ loan }: { loan: StaffLoan }) {
  const [decide] = staffLoansApi.useDecideStaffLoanMutation();
  const [writeOff] = staffLoansApi.useWriteOffStaffLoanMutation();
  const rejecting = usePermissionAction(keys.reject), cancelling = usePermissionAction(keys.cancel), writing = usePermissionAction(keys.writeOff);
  const [step, setStep] = useState<Step | null>(null);
  const close = () => setStep(null), block = loanBlock(loan), actions = stepsFor(loan, setStep), title = `${loanKindLabels[loan.kind]} for ${loan.employeeName}`;
  return <section className="page-fill">
    <PageHeader title={title} crumbs={[list, { label: loan.employeeName }]} actions={actions.length ? <DropdownButton label="Loan actions" icon={Settings2} items={actions} /> : undefined} />
    <div className="flex flex-wrap items-center gap-2 text-sm"><Badge variant={isLoanOpen(loan) ? "secondary" : "outline"}>{loanStatusLabel(loan)}</Badge><p className="text-muted-foreground">{[loan.staffNumber, loan.department].filter(Boolean).join(" · ")}</p>{block ? <p>{block}</p> : null}</div>
    <KeyFacts>
      <KeyFact label="Amount (GHS)" value={money(loan.amount)} note={`Over ${loan.months} ${loan.months === 1 ? "month" : "months"}`} />
      <KeyFact label="Paid back (GHS)" value={money(loan.repaid)} note={loan.inPayroll ? `${money(loan.inPayroll)} more is in a payroll that waits for approval` : null} />
      <KeyFact label="Still owed (GHS)" value={money(loan.balance)} note={loan.writtenOff === null ? null : `${money(loan.writtenOff)} written off`} />
      <KeyFact label="Paid out" value={formatDate(loan.paidOutOn) ?? "Not yet"} note={by(loan.paidOutBy, loan.paymentReference)} />
      <KeyFact label="Requested" value={formatDate(loan.requestedAt) ?? ""} note={loan.requestedBy} />
    </KeyFacts>
    {loan.paidOutOn ? <div className="grid min-w-0 items-start gap-4 lg:grid-cols-2">
      <section className="min-w-0 space-y-2"><h2 className="text-sm font-semibold">Taken from pay</h2>{loan.plan.length ? <LoanMonths months={loan.plan} /> : <p className="text-sm text-muted-foreground">Nothing is planned.</p>}</section><Repayments loan={loan} /></div> : null}
    <div className="grid min-w-0 gap-4 md:grid-cols-2"><RecordText title="What it is for" text={loan.reason} />
      {loan.decidedAt ? <RecordText title="Decision" text={[by(loan.decidedBy, formatDateTime(loan.decidedAt)), loan.decisionNote].filter(Boolean).join(". ")} /> : null}
      {loan.planReason ? <RecordText title="Why the months changed" text={loan.planReason} /> : null}
      {loan.closedAt ? <RecordText title="Closed" text={[by(loan.closedBy, formatDateTime(loan.closedAt)), loan.closeReason].filter(Boolean).join(". ")} /> : null}</div>
    {step === "approve" ? <ApproveLoanDialog loan={loan} onClose={close} /> : step === "pay" ? <PayOutDialog loan={loan} onClose={close} /> : step === "plan" ? <PlanDialog loan={loan} onClose={close} /> : step === "repay" ? <RepaymentDialog loan={loan} onClose={close} /> : null}
    {step === "reject" ? <ReasonDialog require={keys.reject} title={`Reject for ${loan.employeeName}`} description="The employee sees your reason." label="Reason" confirmLabel="Reject" busyLabel="Rejecting…" maxLength={500} onClose={close}
      onConfirm={(note) => send(rejecting.check, () => decide({ id: loan.id, decision: "reject", note }), "Request rejected")} /> : null}
    {step === "cancel" ? <ReasonDialog require={keys.cancel} title={`Cancel for ${loan.employeeName}`} description="Use this when the loan is no longer wanted. The employee sees your reason." label="Reason" confirmLabel="Cancel the loan" busyLabel="Cancelling…" maxLength={500} onClose={close}
      onConfirm={(note) => send(cancelling.check, () => decide({ id: loan.id, decision: "cancel", note }), "Loan cancelled")} /> : null}
    {step === "write-off" ? <ReasonDialog require={keys.writeOff} title={`Write off ${money(loan.balance)}`} description="The company gives up this money and nothing more is taken from pay. This cannot be undone. Tell Finance, so they record the loss in the ledger." label="Reason" confirmLabel="Write off" busyLabel="Writing off…" maxLength={500} onClose={close}
      onConfirm={(note) => send(writing.check, () => writeOff({ id: loan.id, note }), "Loan written off")} /> : null}
  </section>;
}

export function StaffLoanPage() {
  const { id } = useParams();
  const query = staffLoansApi.useStaffLoanQuery(id ?? "", { skip: !id });
  const parsed = useMemo(() => query.currentData ? loanSchema.safeParse(query.currentData) : null, [query.currentData]);
  if (query.isLoading) return <DetailPageSkeleton label="Loading loan" groups={2} />;
  if (parsed?.success) return <LoanView loan={parsed.data} />;
  return <RecordProblem title="Staff loan" list={list} message={!id ? "The loan is missing from the address." : query.error ? apiErrorMessage(query.error) : "The server returned a loan the app could not read."} onRetry={id ? () => { void query.refetch(); } : undefined} />;
}

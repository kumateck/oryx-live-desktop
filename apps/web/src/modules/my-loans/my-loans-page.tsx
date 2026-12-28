import { useMemo, useState } from "react";
import { Eye, Plus, Undo2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ConfirmActionDialog, TableMenu, TableMenuHeader } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDate, formatDateTime } from "@/shared/format/dates";
import { send } from "@/shared/hr/hr-records";
import { LoanMonths } from "@/shared/hr/loan-months";
import { LoanStatus, isLoanOpen, loanKindLabels, loanStatusLabel, myLoansSchema, ownLoanPermissions as keys, staffLoansApi, type StaffLoan } from "@/shared/hr/staff-loans-api";
import { PageHeader } from "@/shared/navigation/page-header";
import { money } from "@/shared/payroll/money";
import { DetailPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { AskDialog } from "./ask-dialog";

const column = dataTableColumns<StaffLoan>();
const answer = (loan: StaffLoan) => loan.closeReason ?? loan.decisionNote;
const columnsFor = (open: (loan: StaffLoan) => void, withdraw: (loan: StaffLoan) => void) => column.columns([
  column.accessor((row) => loanKindLabels[row.kind], { id: "kind", header: "Request", cell: ({ row }) => <span className="break-words"><span className="font-medium">{loanKindLabels[row.original.kind]}</span><span className="block text-muted-foreground">{formatDateTime(row.original.requestedAt)}</span></span> }),
  column.accessor((row) => money(row.amount), { id: "amount", header: "Amount (GHS)", size: 140 }),
  column.accessor((row) => row.paidOutOn ? money(row.balance) : "–", { id: "balance", header: "Still to pay (GHS)", size: 160 }),
  column.accessor(loanStatusLabel, { id: "status", header: "Status", size: 260, cell: ({ row }) => <span className="break-words"><Badge variant={isLoanOpen(row.original) ? "secondary" : "outline"}>{loanStatusLabel(row.original)}</Badge>
    {answer(row.original) ? <span className="block">{answer(row.original)}</span> : null}</span> }),
  column.display({ id: "actions", size: 56, enableHiding: false, header: () => <TableMenuHeader />, cell: ({ row }) => <TableMenu label={`Actions for ${loanKindLabels[row.original.kind].toLowerCase()}`} items={[
    ...(row.original.paidOutOn ? [{ id: "months", label: "See the months", icon: Eye, require: keys.view, onSelect: () => open(row.original) }] : []),
    ...(row.original.status === LoanStatus.Waiting ? [{ id: "withdraw", label: "Take back", icon: Undo2, destructive: true, require: keys.ask, onSelect: () => withdraw(row.original) }] : [])]} /> }),
]);

function MonthsDialog({ loan, onClose }: { loan: StaffLoan; onClose: () => void }) {
  return <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}><DialogContent className="sm:max-w-xl">
    <DialogHeader><DialogTitle>{loanKindLabels[loan.kind]} of {money(loan.amount)}</DialogTitle><DialogDescription>Paid to you on {formatDate(loan.paidOutOn)}. {money(loan.repaid)} is paid back.</DialogDescription></DialogHeader>
    <DialogBody className="space-y-3"><LoanMonths months={loan.plan} />
      {loan.repayments.length ? <p className="text-sm">You also paid {loan.repayments.map((row) => `${money(row.amount)} on ${formatDate(row.paidOn) ?? ""}`).join(", ")}.</p> : null}</DialogBody>
  </DialogContent></Dialog>;
}

/** What the signed-in person borrowed from the company and what is left. The server decides whose it is. */
export function MyLoansPage() {
  const query = staffLoansApi.useMyLoansQuery();
  const parsed = useMemo(() => query.data ? myLoansSchema.safeParse(query.data) : null, [query.data]);
  const [withdraw] = staffLoansApi.useWithdrawLoanMutation();
  const permission = usePermissionAction(keys.ask);
  const [asking, setAsking] = useState(false);
  const [shown, setShown] = useState<StaffLoan | null>(null);
  const [ending, setEnding] = useState<StaffLoan | null>(null);
  const columns = useMemo(() => columnsFor(setShown, setEnding), []);
  const mine = parsed?.success ? parsed.data : null;
  if (query.isLoading) return <DetailPageSkeleton label="Loading your loans" groups={1} />;
  const crumbs: [] = [];
  if (query.error || !mine) return <section className="page-fill"><PageHeader title="My loans" crumbs={crumbs} /><div role="alert" className="space-y-3"><p>{query.error ? apiErrorMessage(query.error) : "The server returned loans the app could not read."}</p><Button type="button" variant="outline" onClick={() => { void query.refetch(); }}>Retry</Button></div></section>;
  if (!mine.isEmployee) return <section className="page-fill"><PageHeader title="My loans" crumbs={crumbs} /><p role="status">Your login is not linked to an employee record, so there are no loans to show. Ask HR to link it.</p></section>;
  return <section className="page-fill">
    <PageHeader title="My loans" crumbs={crumbs} actions={mine.blocked ? undefined : <PermissionGuard require={keys.ask}><Button type="button" size="sm" onClick={() => setAsking(true)}><Plus />Ask for a loan or advance</Button></PermissionGuard>} />
    {mine.blocked ? <p className="text-sm text-muted-foreground">{mine.blocked}</p> : null}
    <ClientDataTable fill={false} label="My loans" columns={columns} rows={mine.loans} getRowId={(row) => row.id} refreshing={query.isFetching} emptyTitle="No loans" emptyDescription="Loans and salary advances you ask for appear here." />
    {asking ? <AskDialog mine={mine} onClose={() => setAsking(false)} /> : null}
    {shown ? <MonthsDialog loan={shown} onClose={() => setShown(null)} /> : null}
    {ending ? <ConfirmActionDialog require={keys.ask} title="Take back this request?" description="You can ask again later." confirmLabel="Take back request" busyLabel="Taking back…" onClose={() => setEnding(null)}
      onConfirm={() => send(permission.check, () => withdraw(ending.id), "Request taken back")} /> : null}
  </section>;
}

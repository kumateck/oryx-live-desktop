import { useMemo, useState } from "react";
import { Eye, FileCog, Plus, Settings2, ThumbsDown, ThumbsUp, XCircle } from "lucide-react";
import { Link, useNavigate } from "react-router";
import { Button } from "@/components/ui/button";
import { TableMenu } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useCurrentUser } from "@/shared/auth/session-provider";
import { useAccess } from "@/shared/auth/use-access";
import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import { formatMoney } from "@/shared/procurement/price";
import { useBankAccounts } from "../hooks/use-bank-accounts";
import { reconciliationAccess } from "../lib/access";
import { askedBy, bankAccountState, inUse, needsDecision, reconciliationPath, type BankAccount } from "../lib/bank";
import { currencyName, decision, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { paymentFilesPath } from "../lib/payment-setup";
import { BankAccountDialog, BankAccountStepDialog, type BankAccountStep } from "./bank-account-dialogs";
import { FullNumberDialog } from "./full-number-dialog";
import { LedgerFrame, StatusBadge } from "./ledger-frame";
import { rightCell, rightHead, twoLines } from "./paged-table";

const column = dataTableColumns<BankAccount>();
const badge = (account: BankAccount) => account.isClosed || needsDecision(account) ? decision.waiting : account.status;

function AccountsTable({ company }: { company: LedgerCompany }) {
  const navigate = useNavigate(); const me = useCurrentUser(); const { can } = useAccess(); const reconcile = can(reconciliationAccess);
  const bank = useBankAccounts(company);
  const [step, setStep] = useState<{ account: BankAccount; step: BankAccountStep | "number" } | null>(null);
  const columns = useMemo(() => column.columns([
    column.accessor("name", { header: "Account", size: 180, cell: ({ row: { original: account } }) => twoLines(reconcile && inUse(account) ? <Link className="font-medium underline" to={reconciliationPath(company, account.id)}>{account.name}</Link> : <span className="font-medium">{account.name}</span>, [account.bankName, account.branch, account.maskedNumber].filter(Boolean).join(" · ")) }),
    column.accessor((account) => currencyName(account.currency), { id: "currency", header: "Currency", size: 112, cell: ({ row }) => twoLines(currencyName(row.original.currency)) }),
    column.accessor("ledgerAccountName", { header: "In the books", size: 125, cell: ({ row: { original: account } }) => twoLines(`${account.ledgerAccountNumber} ${account.ledgerAccountName}`) }),
    column.accessor("paymentLimit", { header: rightHead("Most in one payment"), size: 142, cell: ({ row: { original: account } }) => rightCell(<><div>{formatMoney(account.paymentLimit, account.currency.symbol)}</div>{account.newPaymentLimit === null ? null : <div className="text-xs text-muted-foreground">asked: <span className="whitespace-nowrap">{formatMoney(account.newPaymentLimit, account.currency.symbol)}</span></div>}</>) }),
    column.accessor("dailyLimit", { header: rightHead("Most in one day"), size: 130, cell: ({ row: { original: account } }) => rightCell(<><div>{formatMoney(account.dailyLimit, account.currency.symbol)}</div>{account.newDailyLimit === null ? null : <div className="text-xs text-muted-foreground">asked: <span className="whitespace-nowrap">{formatMoney(account.newDailyLimit, account.currency.symbol)}</span></div>}</>) }),
    column.accessor((account) => bankAccountState(account), { id: "state", header: "Status", size: 131, cell: ({ row: { original: account } }) => <div className="whitespace-normal"><StatusBadge status={badge(account)} label={bankAccountState(account)} />
      {needsDecision(account) && askedBy(account) === me?.id ? <div className="text-xs text-muted-foreground">Another person must approve it</div> : account.status === decision.rejected && account.decisionReason ? <div className="text-xs text-muted-foreground">{account.decisionReason}</div> : null}</div> }),
    column.display({ id: "actions", header: "", size: 50, cell: ({ row: { original: account } }) => <TableMenu label={`Actions for ${account.name}`} items={[
      ...(needsDecision(account) ? [
        ...(askedBy(account) === me?.id ? [] : [{ id: "approve", label: "Approve", icon: ThumbsUp, require: ledgerKeys.approveBankAccount, onSelect: () => setStep({ account, step: "approve" }) }]),
        { id: "reject", label: "Reject", icon: ThumbsDown, destructive: true, require: ledgerKeys.rejectBankAccount, onSelect: () => setStep({ account, step: "reject" }) }] : []),
      ...(inUse(account) ? [{ id: "limits", label: "Change the limits", icon: Settings2, require: ledgerKeys.editBankLimits, onSelect: () => setStep({ account, step: "limits" }) }] : []),
      ...(account.status === decision.approved ? [{ id: "file", label: "Payment file", icon: FileCog, require: ledgerKeys.viewFileSetups, onSelect: () => void navigate(paymentFilesPath(company, account.id)) }] : []),
      { id: "number", label: "Show the account number", icon: Eye, require: ledgerKeys.viewBankNumbers, onSelect: () => setStep({ account, step: "number" }) },
      ...(inUse(account) ? [{ id: "close", label: "Close", icon: XCircle, destructive: true, require: ledgerKeys.closeBankAccount, onSelect: () => setStep({ account, step: "close" }) }] : []),
    ]} /> }),
  ]), [company, me?.id, navigate, reconcile]);
  const close = () => setStep(null);
  return <><ClientDataTable label="Bank accounts" columns={columns} rows={bank.accounts} getRowId={(row) => row.id} loading={bank.loading} refreshing={bank.refreshing} error={bank.error} onRetry={bank.retry} emptyTitle="No bank accounts yet" emptyDescription="Payments, receipts and statements need one." />
    {step?.step === "number" ? <FullNumberDialog company={company} of="account" id={step.account.id} name={step.account.name} onClose={close} /> : step ? <BankAccountStepDialog company={company} account={step.account} step={step.step} onClose={close} /> : null}</>;
}

/** The company's own accounts at banks. ORYX never connects to a bank. */
export function BankAccountsPage() {
  const [adding, setAdding] = useState(false);
  return <LedgerFrame title="Bank accounts" description="Where the company keeps its money, and how much may leave in one payment and in one day. ORYX keeps records only and never connects to a bank."
    action={() => <PermissionGuard require={ledgerKeys.createBankAccount}><Button size="sm" onClick={() => setAdding(true)}><Plus />New bank account</Button></PermissionGuard>}>
    {(company) => <><AccountsTable key={company.id} company={company} />{adding ? <BankAccountDialog company={company} onClose={() => setAdding(false)} /> : null}</>}
  </LedgerFrame>;
}

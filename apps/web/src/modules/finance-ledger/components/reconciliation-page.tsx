import { useState } from "react";
import { FileUp } from "lucide-react";
import { useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { PageSkeleton } from "@/shared/skeleton/page-skeletons";
import { useBankAccounts } from "../hooks/use-bank-accounts";
import { accountLabel, bankViews, inUse, readBankView } from "../lib/bank";
import { ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { BankAgreementView } from "./bank-agreement";
import { BankLines } from "./bank-lines";
import { BankMatches } from "./bank-matches";
import { BankStatements } from "./bank-statements";
import { LedgerFrame, ProblemNote } from "./ledger-frame";
import { StatementImportDialog } from "./statement-import-dialog";
import { ViewButtons } from "./view-buttons";

const parts = { lines: BankLines, matches: BankMatches, statements: BankStatements, agree: BankAgreementView } as const;

function Reconciliation({ company }: { company: LedgerCompany }) {
  const [params, setParams] = useSearchParams(); const [importing, setImporting] = useState(false); const bank = useBankAccounts(company); const accounts = bank.accounts.filter((account) => inUse(account) || account.isClosed);
  if (bank.loading) return <PageSkeleton label="Loading bank accounts" />;
  if (bank.error) return <ProblemNote message={bank.error} onRetry={bank.retry} />;
  const account = accounts.find((item) => item.id === params.get("account")) ?? accounts[0]; const view = readBankView(params.get("view"));
  if (!account) return <p className="text-sm text-muted-foreground">No bank account is approved yet.</p>;
  const Part = parts[view]; const choose = (id: string) => setParams((now) => { const next = new URLSearchParams(now); next.set("account", id); return next; }, { replace: true });
  return <><div className="flex flex-wrap items-center justify-between gap-3"><ViewButtons label="Show" views={bankViews} current={view} />
    <div className="flex min-w-0 flex-wrap items-center gap-2"><Select value={account.id} onValueChange={choose}><SelectTrigger size="sm" aria-label="Bank account" className="max-w-80"><SelectValue /></SelectTrigger><SelectContent>{accounts.map((item) => <SelectItem key={item.id} value={item.id}>{accountLabel(item)}</SelectItem>)}</SelectContent></Select>
      {inUse(account) ? <PermissionGuard require={ledgerKeys.importStatement}><Button size="sm" onClick={() => setImporting(true)}><FileUp />Import a statement</Button></PermissionGuard> : null}</div></div>
    <Part key={account.id} company={company} account={account} />
    {importing ? <StatementImportDialog company={company} account={account} onClose={() => setImporting(false)} /> : null}</>;
}

/** Holds what the bank shows against the books, until every difference has a name. */
export function ReconciliationPage() {
  return <LedgerFrame title="Bank reconciliation" description="Import the bank's statement, match its lines with the books, then agree the balance with a second person." keepView>
    {(company) => <Reconciliation key={company.id} company={company} />}
  </LedgerFrame>;
}

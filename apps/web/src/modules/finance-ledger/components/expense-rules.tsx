import { useMemo } from "react";
import { useAccess } from "@/shared/auth/use-access";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { useExpenseSettingsQuery } from "../api/ledger-api";
import { useCashBoxes, useExpenseAccounts, useExpenseTypes } from "../hooks/use-expense-choices";
import { countsFrom, rulesStateSchema } from "../lib/expense-rules";
import { ledgerAudit, ledgerDate, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { ProblemNote } from "./ledger-frame";
import { RulesForm } from "./rules-form";
import { RulesWaiting } from "./rules-waiting";

/** What each company decides about its expenses, from which day, and the change that waits for another person. */
export function ExpenseRules({ company }: { company: LedgerCompany }) {
  const { has } = useAccess(); const seesBoxes = has(ledgerKeys.viewPettyCash);
  const { accounts, loading, problem } = useExpenseAccounts(company); const { types, loading: reading, problem: unread } = useExpenseTypes(company); const { boxes, query: asked, problem: missing } = useCashBoxes(company, !seesBoxes);
  const query = useExpenseSettingsQuery({ ...ledgerAudit.expenseSetup, companyId: company.id }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? rulesStateSchema.safeParse(query.currentData) : null, [query.currentData]);
  if (loading || reading || asked.isLoading || query.isLoading) return <FormPageSkeleton label="Loading the rules" />;
  if (!parsed?.success) return <ProblemNote message={query.error ? apiErrorMessage(query.error) : "The rules could not be read."} onRetry={() => void query.refetch()} />;
  const { inUse, next, waiting } = parsed.data; const start = next ?? inUse; const wrong = problem ?? unread ?? missing;
  if (wrong) return <ProblemNote message={wrong} onRetry={() => void query.refetch()} />;
  return <div className="min-h-0 flex-1 space-y-4 overflow-y-auto">
    <p className="text-sm text-muted-foreground">{countsFrom(inUse)}.{next ? ` Other rules are approved and count from ${ledgerDate(next.fromDate)}. They are shown below.` : ""}</p>
    {waiting ? <RulesWaiting company={company} change={waiting} types={types} boxes={boxes} /> : null}
    <RulesForm key={`${start.id}|${waiting?.id ?? ""}`} company={company} start={start} accounts={accounts} types={types} boxes={boxes} locked={waiting !== null} />
  </div>;
}

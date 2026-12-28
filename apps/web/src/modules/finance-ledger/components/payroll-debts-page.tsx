import { payrollViews } from "../lib/open-items";
import { LedgerFrame } from "./ledger-frame";
import { OpenItems } from "./open-items-page";

/** What payrolls left to pay on any day, and what staff owe on loans, from the same posted lines as the trial balance. */
export function PayrollDebtsPage() {
  return <LedgerFrame title="Payroll debts" description="Net pay, tax, social security and pension not paid yet, and loans to staff not paid back. All are totals, without names of staff. An amount in brackets is not matched yet." keepView>
    {(company) => <OpenItems key={company.id} company={company} views={payrollViews} />}
  </LedgerFrame>;
}

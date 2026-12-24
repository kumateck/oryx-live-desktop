import { BookTabs } from "./book-tabs";
import { ExpenseRules } from "./expense-rules";
import { ExpenseTypes } from "./expense-types";
import { RulesHistory } from "./rules-history";
import { LedgerFrame } from "./ledger-frame";
import { TravelAllowances } from "./travel-allowances";

export function ExpenseSetupPage() {
  return <LedgerFrame title="Expense setup" description="The types of expense, the travel allowances and the rules of this company. Every limit is yours to set." keepView>
    {(company) => <BookTabs label="Expense setup" tabs={[
      { value: "types", label: "Types", content: () => <ExpenseTypes company={company} /> },
      { value: "allowances", label: "Travel allowances", content: () => <TravelAllowances company={company} /> },
      { value: "rules", label: "Rules", content: () => <ExpenseRules company={company} /> },
      { value: "changes", label: "Changes of the rules", content: () => <RulesHistory company={company} /> },
    ]} />}
  </LedgerFrame>;
}

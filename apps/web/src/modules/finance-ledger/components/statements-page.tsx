import { Button } from "@/components/ui/button";
import { useCompleteAddress, useStatementChoice } from "../hooks/use-statement-choice";
import type { LedgerCompany } from "../lib/ledger";
import { statementViews } from "../lib/statements";
import { LedgerFrame } from "./ledger-frame";
import { StatementDates } from "./statement-dates";
import { StatementExportButton } from "./statement-export-button";
import { StatementResult } from "./statement-table";
import { TrialBalanceView } from "./trial-balance-view";

function Statements({ company }: { company: LedgerCompany }) {
  const { choice, change } = useStatementChoice(company);
  useCompleteAddress(company);
  const current = statementViews.find((item) => item.view === choice.view) ?? statementViews[0];
  return <>
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div role="group" aria-label="Statement" className="flex flex-wrap gap-1">{statementViews.map((item) => <Button key={item.view} size="sm" variant={item === current ? "default" : "outline"} aria-pressed={item === current} onClick={() => change({ view: item.view })}>{item.label}</Button>)}</div>
      <StatementDates company={company} choice={choice} onChange={change} />
    </div>
    {choice.view === "trial-balance" ? <TrialBalanceView company={company} choice={choice} /> : <StatementResult company={company} choice={choice} title={current.label} />}
  </>;
}

/** The profit and loss, balance sheet and trial balance of a company, from posted entries only. */
export function StatementsPage() {
  return <LedgerFrame title="Financial statements" description="From posted entries only. An amount in brackets is below zero." keepView action={(company) => <StatementExportButton company={company} />}>
    {(company) => <Statements key={company.id} company={company} />}
  </LedgerFrame>;
}

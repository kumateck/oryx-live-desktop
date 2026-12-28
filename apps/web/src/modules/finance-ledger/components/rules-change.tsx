import type { ReactNode } from "react";
import type { CashBox, ExpenseType } from "../lib/expenses";
import { rulesChanges, type RulesChange } from "../lib/expense-rules";
import type { LedgerCompany } from "../lib/ledger";

/** What one change of the rules alters. */
export function ChangeList({ company, change, types, boxes }: { company: LedgerCompany; change: RulesChange; types: readonly ExpenseType[]; boxes: readonly CashBox[] }): ReactNode {
  const changes = change.before ? rulesChanges(change.before, change, company.ledgerCurrency.symbol, types, boxes) : [];
  if (!changes.length) return <p className="text-sm text-muted-foreground">No rule has another value.</p>;
  return <ul className="space-y-1 text-sm">{changes.map((item) => <li key={item.label} className="whitespace-normal break-words"><span className="text-muted-foreground">{item.label}:</span> {item.from} → <strong className="font-medium">{item.to}</strong></li>)}</ul>;
}

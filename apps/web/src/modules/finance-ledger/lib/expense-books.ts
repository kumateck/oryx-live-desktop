import type { AccessRule } from "@/shared/auth/access";
import { advancesAccess, billsAccess, claimsAccess, ownExpensesAccess, pettyCashAccess, prepaidAccess, projectsAccess } from "./access";
import { expenseKind, type ExpenseKind } from "./expenses";
import { ledgerAudit, ledgerRoot, type LedgerPage } from "./ledger";

/** Where documents are kept: each has its own address on the server, with its own key. */
export type ExpenseBook = "my-expenses" | "expense-claims" | "staff-advances" | "staff-advance-returns" | "petty-cash-documents" | "service-bills" | "prepaid-ends" | "project-decisions";
export const expenseBooks: Readonly<Record<ExpenseBook, { label: string; list: LedgerPage; access: AccessRule; audit: { module: string; subModule: string } }>> = {
  "my-expenses": { label: "My expenses", list: "my-expenses", access: ownExpensesAccess, audit: ledgerAudit.expenses },
  "expense-claims": { label: "Expense claims", list: "expense-claims", access: claimsAccess, audit: ledgerAudit.expenses },
  "staff-advances": { label: "Advances to staff", list: "staff-advances", access: advancesAccess, audit: ledgerAudit.advances },
  "staff-advance-returns": { label: "Advances to staff", list: "staff-advances", access: advancesAccess, audit: ledgerAudit.advances },
  "petty-cash-documents": { label: "Petty cash", list: "petty-cash", access: pettyCashAccess, audit: ledgerAudit.pettyCash },
  "service-bills": { label: "Service bills", list: "service-bills", access: billsAccess, audit: ledgerAudit.bills },
  "prepaid-ends": { label: "Prepaid costs", list: "prepaid-costs", access: prepaidAccess, audit: ledgerAudit.prepaid },
  "project-decisions": { label: "Projects", list: "projects", access: projectsAccess, audit: ledgerAudit.projects },
};

export function bookOf(kind: ExpenseKind): ExpenseBook {
  switch (kind) {
    case expenseKind.claim: return "expense-claims";
    case expenseKind.advance: return "staff-advances";
    case expenseKind.advanceReturn: return "staff-advance-returns";
    case expenseKind.bill: return "service-bills";
    case expenseKind.prepaidEnd: return "prepaid-ends";
    case expenseKind.capitalise: case expenseKind.finish: return "project-decisions";
    default: return "petty-cash-documents";
  }
}
export const documentPath = (book: ExpenseBook, id: string, company: string) => `${ledgerRoot}/${book}/${encodeURIComponent(id)}?company=${encodeURIComponent(company)}`;
export const editClaimPath = (id: string, company: string) => `${ledgerRoot}/my-expenses/${encodeURIComponent(id)}/edit?company=${encodeURIComponent(company)}`;
export const projectPath = (id: string, company: string) => `${ledgerRoot}/projects/${encodeURIComponent(id)}?company=${encodeURIComponent(company)}`;

/** Where the person can see a document they just made: the full list if they may open it, otherwise their own expenses, otherwise nowhere. */
export function seenIn(kind: ExpenseKind, allows: (rule: AccessRule) => boolean): ExpenseBook | null {
  const book = bookOf(kind);
  if (allows(expenseBooks[book].access)) return book;
  return (kind === expenseKind.claim || kind === expenseKind.advance) && allows(ownExpensesAccess) ? "my-expenses" : null;
}

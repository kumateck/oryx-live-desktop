import { useMemo } from "react";
import { z } from "zod";
import { useAdvanceReturnQuery, useAdvanceReturnsQuery, useExpenseClaimQuery, useExpenseClaimsQuery, useMyExpenseQuery, useMyExpensesQuery, usePettyCashDocumentQuery, usePettyCashDocumentsQuery, usePrepaidEndQuery, usePrepaidEndsQuery, useProjectDecisionQuery, useProjectDecisionsQuery,
  useServiceBillQuery, useServiceBillsQuery, useStaffAdvanceQuery, useStaffAdvancesQuery } from "../api/ledger-api";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { expenseBooks, type ExpenseBook } from "../lib/expense-books";
import { detailSchema, documentSchema } from "../lib/expenses";
import type { LedgerCompany } from "../lib/ledger";

const fresh = { refetchOnMountOrArgChange: true } as const;
const statusSchema = z.literal([0, 1, 2, 3, 4, 5]);
/** `about` narrows the list to one employee, advance, box, prepaid cost or project. */
export interface DocumentsAsked { page: number; pageSize: number; status?: number | null; search?: string; about?: string | null; skip?: boolean }

/** The documents of one book. Each book has its own address and key, so only the one shown is asked. */
export function useExpenseDocuments(company: LedgerCompany, book: ExpenseBook, asked: DocumentsAsked) {
  const status = statusSchema.safeParse(asked.status); const about = asked.about ?? null; const hide = asked.skip ?? false;
  const ask = { ...expenseBooks[book].audit, companyId: company.id, page: asked.page, pageSize: asked.pageSize, ...(asked.search ? { searchQuery: asked.search } : {}), ...(status.success ? { status: status.data } : {}) };
  const own = useMyExpensesQuery(ask, { ...fresh, skip: hide || book !== "my-expenses" });
  const claims = useExpenseClaimsQuery({ ...ask, ...(about ? { employeeId: about } : {}) }, { ...fresh, skip: hide || book !== "expense-claims" });
  const advances = useStaffAdvancesQuery({ ...ask, ...(about ? { employeeId: about } : {}) }, { ...fresh, skip: hide || book !== "staff-advances" });
  const returns = useAdvanceReturnsQuery({ ...ask, ...(about ? { advanceId: about } : {}) }, { ...fresh, skip: hide || book !== "staff-advance-returns" });
  const cash = usePettyCashDocumentsQuery({ ...ask, ...(about ? { boxId: about } : {}) }, { ...fresh, skip: hide || book !== "petty-cash-documents" });
  const bills = useServiceBillsQuery(ask, { ...fresh, skip: hide || book !== "service-bills" });
  const ends = usePrepaidEndsQuery({ ...ask, ...(about ? { prepaidId: about } : {}) }, { ...fresh, skip: hide || book !== "prepaid-ends" });
  const decisions = useProjectDecisionsQuery({ ...ask, ...(about ? { projectId: about } : {}) }, { ...fresh, skip: hide || book !== "project-decisions" });
  const query = { "my-expenses": own, "expense-claims": claims, "staff-advances": advances, "staff-advance-returns": returns, "petty-cash-documents": cash, "service-bills": bills, "prepaid-ends": ends, "project-decisions": decisions }[book];
  const parsed = useMemo(() => query.currentData ? documentSchema.array().safeParse(query.currentData.data ?? []) : null, [query.currentData]);
  return { query, rows: parsed?.success ? parsed.data : [], problem: query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The documents could not be read." : null };
}

export function useExpenseDocument(company: LedgerCompany, book: ExpenseBook, id: string) {
  const ask = { ...expenseBooks[book].audit, companyId: company.id, id };
  const own = useMyExpenseQuery(ask, { ...fresh, skip: book !== "my-expenses" });
  const claim = useExpenseClaimQuery(ask, { ...fresh, skip: book !== "expense-claims" });
  const advance = useStaffAdvanceQuery(ask, { ...fresh, skip: book !== "staff-advances" });
  const back = useAdvanceReturnQuery(ask, { ...fresh, skip: book !== "staff-advance-returns" });
  const cash = usePettyCashDocumentQuery(ask, { ...fresh, skip: book !== "petty-cash-documents" });
  const bill = useServiceBillQuery(ask, { ...fresh, skip: book !== "service-bills" });
  const end = usePrepaidEndQuery(ask, { ...fresh, skip: book !== "prepaid-ends" });
  const decision = useProjectDecisionQuery(ask, { ...fresh, skip: book !== "project-decisions" });
  const query = { "my-expenses": own, "expense-claims": claim, "staff-advances": advance, "staff-advance-returns": back, "petty-cash-documents": cash, "service-bills": bill, "prepaid-ends": end, "project-decisions": decision }[book];
  const parsed = useMemo(() => query.currentData ? detailSchema.safeParse(query.currentData) : null, [query.currentData]);
  return { loading: query.isLoading || (query.isFetching && !query.currentData), retry: () => void query.refetch(), document: parsed?.success ? parsed.data : null, problem: query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The document could not be read." : null };
}

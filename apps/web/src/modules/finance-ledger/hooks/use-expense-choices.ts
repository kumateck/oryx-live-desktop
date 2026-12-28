import { useCallback, useMemo } from "react";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import type { SelectLoader } from "@/shared/forms/form-wizard-types";
import { useExpenseAccountsQuery, useExpenseChoicesQuery, useExpenseTypesQuery, useLazyExpenseEmployeesQuery, useLazyLedgerPartiesQuery, useLazyServiceBillMemosQuery, usePettyCashBoxesQuery } from "../api/ledger-api";
import { boxSchema, choicesSchema, expenseAccountSchema, expenseTypeSchema, memoSchema, moneyText, optionSchema } from "../lib/expenses";
import { currencyName, ledgerAudit, type LedgerCompany } from "../lib/ledger";
import { partySchema } from "../lib/open-items";

const fresh = { refetchOnMountOrArgChange: true } as const;
const one = { hasNext: false, hasPrevious: false } as const;

/** What the expense forms offer: open types, currencies, allowances and projects, and the employee record of the person signed in. */
export function useExpenseChoices(company: LedgerCompany) {
  const query = useExpenseChoicesQuery({ ...ledgerAudit.expenseSetup, companyId: company.id }, fresh);
  const parsed = useMemo(() => query.currentData ? choicesSchema.safeParse(query.currentData) : null, [query.currentData]);
  const choices = parsed?.success ? parsed.data : null;
  return { choices, currencies: (choices?.currencies ?? []).map((item) => ({ value: item.id, label: currencyName(item) })), retry: () => void query.refetch(), problem: query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The choices could not be read." : null };
}

export function useExpenseAccounts(company: LedgerCompany) {
  const query = useExpenseAccountsQuery({ ...ledgerAudit.expenseSetup, companyId: company.id }, fresh);
  const parsed = useMemo(() => query.currentData ? expenseAccountSchema.array().safeParse(query.currentData) : null, [query.currentData]);
  return { accounts: parsed?.success ? parsed.data : [], loading: query.isLoading, problem: query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The accounts could not be read." : null };
}

/** Every type of expense, with the limits that count today. */
export function useExpenseTypes(company: LedgerCompany) {
  const query = useExpenseTypesQuery({ ...ledgerAudit.expenseSetup, companyId: company.id }, fresh);
  const parsed = useMemo(() => query.currentData ? expenseTypeSchema.array().safeParse(query.currentData) : null, [query.currentData]);
  return { query, types: useMemo(() => parsed?.success ? parsed.data : [], [parsed]), loading: query.isLoading, problem: query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The types could not be read." : null };
}

/** The petty cash boxes. Asked only when the person may see them. */
export function useCashBoxes(company: LedgerCompany, skip = false) {
  const query = usePettyCashBoxesQuery({ ...ledgerAudit.pettyCash, companyId: company.id }, { ...fresh, skip });
  const parsed = useMemo(() => query.currentData ? boxSchema.array().safeParse(query.currentData) : null, [query.currentData]);
  return { query, boxes: useMemo(() => parsed?.success ? parsed.data : [], [parsed]), problem: query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The boxes could not be read." : null };
}

export function useEmployeeLoader(company: LedgerCompany): SelectLoader {
  const [load] = useLazyExpenseEmployeesQuery();
  return useCallback(async (search, _page, signal) => {
    const request = load({ ...ledgerAudit.expenses, companyId: company.id, ...(search ? { searchQuery: search } : {}) });
    signal.addEventListener("abort", () => request.abort(), { once: true });
    return { ...one, options: optionSchema.array().parse(await request.unwrap()).map((item) => ({ value: item.id, label: [item.name, item.symbol].filter(Boolean).join(" · ") })) };
  }, [company.id, load]);
}

export function useSupplierLoader(company: LedgerCompany): SelectLoader {
  const [load] = useLazyLedgerPartiesQuery();
  return useCallback(async (search, page, signal) => {
    const request = load({ ...ledgerAudit.parties, companyId: company.id, page, pageSize: 20, ...(search ? { searchQuery: search } : {}) });
    signal.addEventListener("abort", () => request.abort(), { once: true });
    const answer = await request.unwrap();
    return { options: partySchema.array().parse(answer.data ?? []).map((item) => ({ value: item.id, label: item.name })), hasNext: page < (answer.pageCount ?? 1), hasPrevious: page > 1 };
  }, [company.id, load]);
}

export function useMemoLoader(company: LedgerCompany): SelectLoader {
  const [load] = useLazyServiceBillMemosQuery();
  return useCallback(async (search, _page, signal) => {
    const request = load({ ...ledgerAudit.bills, companyId: company.id, ...(search ? { searchQuery: search } : {}) });
    signal.addEventListener("abort", () => request.abort(), { once: true });
    return { ...one, options: memoSchema.array().parse(await request.unwrap()).map((item) => ({ value: item.id, label: [item.number, item.provider, item.currency ? moneyText(item.agreed, item.currency) : null].filter(Boolean).join(" · ") })) };
  }, [company.id, load]);
}

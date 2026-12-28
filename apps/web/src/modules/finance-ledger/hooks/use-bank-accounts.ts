import { useMemo } from "react";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { useLedgerBankAccountsQuery } from "../api/bank-api";
import { accountLabel, bankAccountSchema, inUse, type BankAccount } from "../lib/bank";
import { ledgerAudit, type LedgerCompany } from "../lib/ledger";

/** The bank accounts of a company; the ones in use as choices for a form. */
export function useBankAccounts(company: LedgerCompany) {
  const query = useLedgerBankAccountsQuery({ ...ledgerAudit.bankAccounts, companyId: company.id }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? bankAccountSchema.array().safeParse(query.currentData) : null, [query.currentData]);
  const accounts = useMemo<BankAccount[]>(() => parsed?.success ? parsed.data : [], [parsed]);
  const options = useMemo(() => accounts.filter(inUse).map((account) => ({ value: account.id, label: accountLabel(account) })), [accounts]);
  return { accounts, options, loading: query.isLoading, refreshing: query.isFetching && !query.isLoading, error: query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The bank accounts could not be read." : null, retry: () => void query.refetch() };
}

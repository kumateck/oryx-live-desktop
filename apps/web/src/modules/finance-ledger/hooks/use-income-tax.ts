import { useMemo } from "react";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { useIncomeTaxQuery } from "../api/ledger-api";
import { ledgerAudit, type LedgerCompany } from "../lib/ledger";
import { incomeTaxSchema } from "../lib/tax";

/** Every income tax calculation of a company, the newest first. */
export function useIncomeTax(company: LedgerCompany) {
  const query = useIncomeTaxQuery({ ...ledgerAudit.incomeTax, companyId: company.id }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? incomeTaxSchema.array().safeParse(query.currentData) : null, [query.currentData]);
  return { papers: useMemo(() => parsed?.success ? parsed.data : [], [parsed]), loading: query.isLoading, refreshing: query.isFetching && !query.isLoading, refetch: () => void query.refetch(), error: query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The calculations could not be read." : null };
}

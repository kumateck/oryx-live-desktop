import { useMemo } from "react";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { useTaxCodesQuery } from "../api/ledger-api";
import { ledgerAudit, type LedgerCompany } from "../lib/ledger";
import { taxCodeSchema } from "../lib/tax";

/** Every tax code of a company with its versions. */
export function useTaxCodes(company: LedgerCompany, skip = false) {
  const query = useTaxCodesQuery({ ...ledgerAudit.taxCodes, companyId: company.id }, { refetchOnMountOrArgChange: true, skip });
  const parsed = useMemo(() => query.currentData ? taxCodeSchema.array().safeParse(query.currentData) : null, [query.currentData]);
  return { codes: useMemo(() => parsed?.success ? parsed.data : [], [parsed]), loading: query.isLoading, refreshing: query.isFetching && !query.isLoading, refetch: () => void query.refetch(), error: query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The tax codes could not be read." : null };
}

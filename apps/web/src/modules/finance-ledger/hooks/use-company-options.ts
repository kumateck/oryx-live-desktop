import { useMemo } from "react";
import { useLedgerCompaniesQuery } from "../api/ledger-api";
import { companySchema, ledgerAudit } from "../lib/ledger";
import { useRead } from "./use-read";

/** The companies this person may open, for choosing one. */
export function useCompanyOptions() {
  const query = useLedgerCompaniesQuery(ledgerAudit.companies); const { data, problem } = useRead(query, companySchema.array(), "The companies could not be read.");
  return { options: useMemo(() => (data ?? []).map((item) => ({ value: item.id, label: item.legalName })), [data]), loaded: data !== null, problem };
}

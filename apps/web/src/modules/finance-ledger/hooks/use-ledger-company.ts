import { useEffect, useMemo } from "react";
import { useSearchParams } from "react-router";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { useLedgerCompaniesQuery, useLedgerCurrenciesQuery } from "../api/ledger-api";
import { companySchema, currenciesSchema, currencyName, ledgerAudit, type LedgerCompany } from "../lib/ledger";

export type LedgerCompanyState =
  | { status: "loading" }
  | { status: "error"; message: string; retry: () => void }
  | { status: "ready"; companies: LedgerCompany[]; company: LedgerCompany | null; choose: (id: string) => void };

/** The last company opened in this window, so the sidebar links return to it. */
let lastCompany: string | null = null;

/** The companies this person is allowed into, and the one the page shows. The address decides; then the last one opened. With `keepView`, choosing another company keeps the view shown. */
export function useLedgerCompany(keepView = false): LedgerCompanyState {
  const [params, setParams] = useSearchParams();
  const query = useLedgerCompaniesQuery(ledgerAudit.companies);
  const parsed = useMemo(() => query.data ? companySchema.array().safeParse(query.data) : null, [query.data]);
  const asked = params.get("company");
  const companies = parsed?.success ? parsed.data : null;
  // A link to a company this person cannot open must not quietly show another company's books.
  const company = (asked ? companies?.find((item) => item.id === asked) : companies?.find((item) => item.id === lastCompany) ?? companies?.[0]) ?? null;
  const companyId = company?.id;
  useEffect(() => { if (companyId) lastCompany = companyId; }, [companyId]);
  if (query.isLoading) return { status: "loading" };
  if (query.error || !companies) return { status: "error", message: query.error ? apiErrorMessage(query.error) : "The companies could not be read.", retry: () => void query.refetch() };
  return { status: "ready", companies, company, choose: (id) => setParams((current) => { const view = keepView ? current.get("view") : null; return { company: id, ...(view ? { view } : {}) }; }) };
}

export function useLedgerCurrencies() {
  const query = useLedgerCurrenciesQuery(ledgerAudit.companies);
  return useMemo(() => {
    const parsed = currenciesSchema.safeParse(query.data ?? []);
    return { options: (parsed.success ? parsed.data : []).map((item) => ({ value: item.id, label: currencyName(item) })), error: query.error ? apiErrorMessage(query.error) : parsed.success ? null : "The currencies could not be read." };
  }, [query.data, query.error]);
}

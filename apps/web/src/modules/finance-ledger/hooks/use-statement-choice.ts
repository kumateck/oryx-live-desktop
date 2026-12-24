import { useCallback, useEffect, useMemo } from "react";
import { useSearchParams } from "react-router";
import type { LedgerCompany } from "../lib/ledger";
import { choiceParams, readChoice, type StatementChoice } from "../lib/statements";

/** The statement the address asks for, and a way to change it. */
export function useStatementChoice(company: LedgerCompany) {
  const [params, setParams] = useSearchParams();
  const choice = useMemo(() => readChoice(params, company), [params, company]);
  const change = useCallback((next: Partial<StatementChoice>) => setParams(choiceParams({ ...choice, ...next }, company.id), { replace: true }), [choice, company.id, setParams]);
  return { choice, change };
}

/** Writes the dates into the address when it leaves them out, so a copied link opens the same statement on a later day. */
export function useCompleteAddress(company: LedgerCompany) {
  const [params, setParams] = useSearchParams();
  const complete = useMemo(() => choiceParams(readChoice(params, company), company.id), [params, company]);
  useEffect(() => { if (complete.toString() !== params.toString()) setParams(complete, { replace: true }); }, [complete, params, setParams]);
}

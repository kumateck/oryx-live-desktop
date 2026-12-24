import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router";
import { searchParam, withSearchTerm } from "@/shared/search/search-term";
import type { LedgerCompany } from "../lib/ledger";
import { readStockChoice, stockParams, type StockChoice } from "../lib/stock";

/** The day and place in the address, so a shared link shows the same stock. */
export function useStockChoice(company: LedgerCompany) {
  const [params, setParams] = useSearchParams();
  const choice = useMemo(() => readStockChoice(params, company), [params, company]);
  const change = useCallback((next: Partial<StockChoice>) => setParams((current) => withSearchTerm(stockParams({ ...choice, ...next }, company.id), current.get(searchParam) ?? ""), { replace: true }), [choice, company.id, setParams]);
  return { choice, change };
}

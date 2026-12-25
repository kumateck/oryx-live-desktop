import { useCallback, useMemo } from "react";
import type { SelectLoader } from "@/shared/forms/form-wizard-types";
import { useDealingPartnersQuery, useLazyDealingStockQuery } from "../api/group-api";
import { useLazyLedgerAccountsQuery } from "../api/ledger-api";
import { dealingStockSchema, partnerSchema } from "../lib/dealings";
import { accountSchema, ledgerAudit, type LedgerCompany } from "../lib/ledger";
import { useRead } from "./use-read";

/** The other companies of the group, by name only. */
export function usePartners(company: LedgerCompany) {
  const query = useDealingPartnersQuery({ ...ledgerAudit.dealings, companyId: company.id });
  const { data, problem } = useRead(query, partnerSchema.array(), "The companies of the group could not be read.");
  return { options: useMemo(() => (data ?? []).map((item) => ({ value: item.companyId, label: item.name })), [data]), loaded: data !== null, problem, retry: () => void query.refetch() };
}

/** Searches the batches this company can sell. */
export function useStockLoader(company: LedgerCompany): SelectLoader {
  const [load] = useLazyDealingStockQuery();
  return useCallback<SelectLoader>(async (search, page, signal) => {
    const request = load({ ...ledgerAudit.dealings, companyId: company.id, page, pageSize: 20, ...(search ? { searchQuery: search } : {}) });
    signal.addEventListener("abort", () => request.abort(), { once: true });
    const answer = await request.unwrap();
    return { options: dealingStockSchema.array().parse(answer.data ?? []).map((item) => ({ value: item.lotId, label: `${item.number} ${item.itemName}, ${item.quantity.toLocaleString("en-US", { maximumFractionDigits: 10 })} ${item.unit}` })), hasNext: page < (answer.pageCount ?? 1), hasPrevious: page > 1 };
  }, [company.id, load]);
}

/** The open cost accounts of this company. */
export function useCostAccountLoader(company: LedgerCompany): SelectLoader {
  const [load] = useLazyLedgerAccountsQuery();
  return useCallback<SelectLoader>(async (search) => {
    const accounts = accountSchema.array().parse(await load({ ...ledgerAudit.accounts, companyId: company.id }, true).unwrap()); const words = search.trim().toLowerCase();
    return { options: accounts.filter((item) => item.type === 4 && !item.isClosed).map((item) => ({ value: item.id, label: `${item.number} ${item.name}` })).filter((item) => item.label.toLowerCase().includes(words)), hasNext: false, hasPrevious: false };
  }, [company.id, load]);
}

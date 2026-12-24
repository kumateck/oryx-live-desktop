import { useCallback } from "react";
import type { SelectLoader } from "@/shared/forms/form-wizard-types";
import { useLazyLedgerPartiesQuery } from "../api/ledger-api";
import { ledgerAudit, type LedgerCompany } from "../lib/ledger";
import { partySchema } from "../lib/open-items";

/** Searches the customers and suppliers of a company on the server, page by page. */
export function usePartyLoader(company: LedgerCompany): SelectLoader {
  const [load] = useLazyLedgerPartiesQuery();
  return useCallback<SelectLoader>(async (search, page, signal) => {
    const request = load({ ...ledgerAudit.parties, companyId: company.id, page, pageSize: 20, ...(search ? { searchQuery: search } : {}) });
    signal.addEventListener("abort", () => request.abort(), { once: true });
    const answer = await request.unwrap();
    return { options: partySchema.array().parse(answer.data ?? []).map((item) => ({ value: item.id, label: item.name })), hasNext: page < (answer.pageCount ?? 1), hasPrevious: page > 1 };
  }, [company.id, load]);
}

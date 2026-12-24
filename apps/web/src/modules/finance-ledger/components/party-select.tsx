import { useCallback } from "react";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import type { SelectLoader, SelectOption } from "@/shared/forms/form-wizard-types";
import { SearchableSelect } from "@/shared/forms/searchable-select";
import { useLazyLedgerPartiesQuery } from "../api/ledger-api";
import { ledgerAudit, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { partySchema } from "../lib/open-items";

/** A customer or supplier of the company, searched on the server. The list has its own key. */
export function PartySelect({ company, label, value, invalid, onChange }: { company: LedgerCompany; label: string; value: SelectOption | null; invalid: boolean; onChange: (value: SelectOption | null) => void }) {
  const { allowed } = usePermissionAction(ledgerKeys.viewParties);
  const [load] = useLazyLedgerPartiesQuery();
  const loadOptions = useCallback<SelectLoader>(async (search, page, signal) => {
    const request = load({ ...ledgerAudit.parties, companyId: company.id, page, pageSize: 20, ...(search ? { searchQuery: search } : {}) });
    signal.addEventListener("abort", () => request.abort(), { once: true });
    const answer = await request.unwrap();
    return { options: partySchema.array().parse(answer.data ?? []).map((item) => ({ value: item.id, label: item.name })), hasNext: page < (answer.pageCount ?? 1), hasPrevious: page > 1 };
  }, [company.id, load]);
  if (!allowed) return <p className="text-xs text-muted-foreground">You need access to the list of customers and suppliers to choose one here.</p>;
  return <SearchableSelect label={label} size="sm" className="w-full" placeholder="Customer or supplier" emptyMessage="No name matches" loadOptions={loadOptions} value={value} aria-invalid={invalid} onChange={onChange} />;
}

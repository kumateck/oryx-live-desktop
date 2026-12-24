import { usePermissionAction } from "@/shared/auth/use-permission-action";
import type { SelectOption } from "@/shared/forms/form-wizard-types";
import { SearchableSelect } from "@/shared/forms/searchable-select";
import { usePartyOptions } from "../hooks/use-party-options";
import { ledgerKeys, type LedgerCompany } from "../lib/ledger";

/** A customer or supplier of the company, searched on the server. The list has its own key. */
export function PartySelect({ company, label, value, invalid, onChange }: { company: LedgerCompany; label: string; value: SelectOption | null; invalid: boolean; onChange: (value: SelectOption | null) => void }) {
  const { allowed } = usePermissionAction(ledgerKeys.viewParties);
  const loadOptions = usePartyOptions(company);
  if (!allowed) return <p className="text-xs text-muted-foreground">You need access to the list of customers and suppliers to choose one here.</p>;
  return <SearchableSelect label={label} size="sm" className="w-full" placeholder="Customer or supplier" emptyMessage="No name matches" loadOptions={loadOptions} value={value} aria-invalid={invalid} onChange={onChange} />;
}

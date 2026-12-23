import { useCallback, useState } from "react";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import type { SelectLoader } from "@/shared/forms/form-wizard-types";
import { formatCount } from "@/shared/packing/packs";
import { useLazyHoldingsQuery, useLazyTransferCustomersQuery } from "../api/customer-transfers-api";
import { customerTransferAudit, holdingKey, holdingSchema, transferCustomerSchema, type Holding } from "../lib/customer-transfers";

/** Who has a batch, found by its number, and the customers it can go to. `find` returns the packs behind a chosen entry. */
export function useTransferChoices() {
  const [loadHoldings] = useLazyHoldingsQuery();
  const [loadCustomers] = useLazyTransferCustomersQuery();
  const [known, setKnown] = useState<ReadonlyMap<string, Holding>>(new Map());
  const holdings = useCallback<SelectLoader>(async (search) => {
    const nothing = { options: [], hasNext: false, hasPrevious: false };
    if (!search.trim()) return nothing;
    const result = await loadHoldings({ ...customerTransferAudit, searchQuery: search.trim() });
    if (result.error) throw new Error(apiErrorMessage(result.error));
    const parsed = holdingSchema.array().safeParse(result.data ?? []);
    if (!parsed.success) throw new Error("The server returned batches the app could not read.");
    setKnown((current) => new Map([...current, ...parsed.data.map((item) => [holdingKey(item), item] as const)]));
    return { ...nothing, options: parsed.data.map((item) => ({ value: holdingKey(item), label: `${item.batchNumber ?? "–"} · ${item.customerName ?? "Unnamed customer"} · ${item.productName ?? ""} · ${formatCount(item.heldPacks)} packs` })) };
  }, [loadHoldings]);
  const customers = useCallback<SelectLoader>(async (search) => {
    const result = await loadCustomers({ ...customerTransferAudit, ...(search.trim() ? { searchQuery: search.trim() } : {}) });
    if (result.error) throw new Error(apiErrorMessage(result.error));
    const parsed = transferCustomerSchema.array().safeParse(result.data ?? []);
    if (!parsed.success) throw new Error("The server returned customers the app could not read.");
    return { options: parsed.data.map((item) => ({ value: item.id, label: item.name ?? "Unnamed customer" })), hasNext: false, hasPrevious: false };
  }, [loadCustomers]);
  return { holdings, customers, find: (key: string | undefined) => key ? known.get(key) ?? null : null };
}

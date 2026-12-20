import { useCallback } from "react";
import type { SelectLoader } from "@/shared/forms/form-wizard-types";
import { useLazyCustomersQuery } from "../api/quotation-api";
import { audit } from "../lib/quotations";

/** Customers to choose from on Create Quotation, searched on the server. */
export function useCustomerChoices(): SelectLoader {
  const [load] = useLazyCustomersQuery();
  return useCallback<SelectLoader>(async (search, page) => {
    const result = await load({ ...audit, searchQuery: search, page, pageSize: 20 });
    const data = result.data;
    return { options: (data?.data ?? []).flatMap((customer) => customer.id ? [{ value: customer.id, label: customer.name?.trim() || "Unnamed customer" }] : []),
      hasNext: (data?.pageIndex ?? 1) < (data?.pageCount ?? 1), hasPrevious: (data?.pageIndex ?? 1) > 1 };
  }, [load]);
}

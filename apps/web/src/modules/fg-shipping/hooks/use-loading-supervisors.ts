import { useCallback } from "react";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import type { SelectLoader } from "@/shared/forms/form-wizard-types";
import { useLazyGetApiV1ShippingLoadingSupervisorsQuery } from "../api/shipping-api";
import { shippingAudit } from "../lib/shipping";

/** Active users to name as loading supervisor. The server sends at most 50, so the search runs there and reaches everyone. */
export function useLoadingSupervisors(): SelectLoader {
  const [load] = useLazyGetApiV1ShippingLoadingSupervisorsQuery();
  return useCallback<SelectLoader>(async (search) => {
    const result = await load({ ...shippingAudit, ...(search.trim() ? { searchQuery: search.trim() } : {}) });
    if (result.error) throw new Error(apiErrorMessage(result.error));
    return { options: (result.data ?? []).flatMap((person) => person.id ? [{ value: person.id, label: `${person.name ?? "Unnamed"}${person.departmentName ? ` · ${person.departmentName}` : ""}` }] : []), hasNext: false, hasPrevious: false };
  }, [load]);
}

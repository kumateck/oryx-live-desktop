import { useCallback, useMemo } from "react";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import type { SelectLoader } from "@/shared/forms/form-wizard-types";
import { useBatchHistoryQuery, useLazyBatchesQuery } from "../api/exceptions-api";
import { batchHistorySchema, batchSchema, exceptionAudit } from "../lib/exceptions";

/** Finished goods batches by number. The server needs part of the number, so nothing is listed before one is typed. */
export function useBatchChoices(): SelectLoader {
  const [load] = useLazyBatchesQuery();
  return useCallback<SelectLoader>(async (search) => {
    const nothing = { options: [], hasNext: false, hasPrevious: false };
    if (!search.trim()) return nothing;
    const result = await load({ ...exceptionAudit, searchQuery: search.trim() });
    if (result.error) throw new Error(apiErrorMessage(result.error));
    const parsed = batchSchema.array().safeParse(result.data ?? []);
    if (!parsed.success) throw new Error("The server returned batches the app could not read.");
    return { ...nothing, options: parsed.data.map((batch) => ({ value: batch.batchManufacturingRecordId, label: `${batch.batchNumber ?? "No number"} · ${batch.productName ?? "Unnamed product"}` })) };
  }, [load]);
}

/** Everything known about one batch: stock, waybills, who has it, exceptions and customer transfers. */
export function useBatchHistory(batchId: string | null) {
  const query = useBatchHistoryQuery({ ...exceptionAudit, batchId: batchId ?? "" }, { skip: !batchId });
  const parsed = useMemo(() => query.currentData ? batchHistorySchema.safeParse(query.currentData) : null, [query.currentData]);
  return { history: batchId && parsed?.success ? parsed.data : null, loading: Boolean(batchId) && query.isFetching && !query.currentData, refetch: query.refetch,
    error: !batchId ? null : query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned a batch the app could not read." : null };
}

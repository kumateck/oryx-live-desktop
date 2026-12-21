import { useMemo } from "react";
import { useAccess } from "@/shared/auth/use-access";
import { useGetApiV1FinishedGoodsRepackagingByIdQuery } from "../api/repackaging-api";
import { repackagingAudit, repackagingKeys, repackagingSchema } from "../lib/repackaging";

/** One repackaging record, for a page that acts on it. Null id reads nothing. */
export function useRepackagingRecord(id: string | null) {
  const allowed = useAccess().has(repackagingKeys.view);
  const query = useGetApiV1FinishedGoodsRepackagingByIdQuery({ ...repackagingAudit, id: id ?? "" }, { skip: !id || !allowed });
  const record = useMemo(() => { const parsed = repackagingSchema.safeParse(query.currentData ?? null); return parsed.success ? parsed.data : null; }, [query.currentData]);
  return { record, loading: query.isLoading, error: query.error };
}

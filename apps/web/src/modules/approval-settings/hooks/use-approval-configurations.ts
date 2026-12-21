import { useMemo, useState } from "react";
import { useAccess } from "@/shared/auth/use-access";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { approvalSettingsApi, approvalSettingsAudit } from "../api/approval-settings-api";
import { matchesApproval } from "../lib/documents";
import { approvalsListSchema, readApprovalRows } from "../schemas/approval-settings-schema";

/**
 * Every approval workflow, searched on the device: the server knows documents only by internal names ("Response" for test
 * results), so its search misses the names and approvers shown here. There is one workflow per document, so one page holds them.
 */
export function useApprovalConfigurations() {
  const [search, setSearch] = useState("");
  const { has } = useAccess();
  const query = approvalSettingsApi.useGetApiV1ApprovalQuery({ ...approvalSettingsAudit, page: 1, pageSize: 500 }, { skip: !has("CanViewApprovals") });
  const parsed = useMemo(() => query.currentData ? approvalsListSchema.safeParse(query.currentData) : null, [query.currentData]);
  // One malformed workflow is set aside and named, rather than hiding every other workflow.
  const read = useMemo(() => parsed?.success ? readApprovalRows(parsed.data.data) : { rows: [], unreadable: [], repairable: [] }, [parsed]);
  const rows = useMemo(() => read.rows.filter((row) => matchesApproval(row, search)), [read, search]);
  return { search, setSearch, rows, unreadable: read.unreadable, repairable: read.repairable,
    loading: query.isFetching && !query.currentData, refreshing: query.isFetching && Boolean(query.currentData),
    error: query.error ? apiErrorMessage(query.error) : parsed?.success === false ? "These workflows cannot be read safely." : null,
    retry: () => { void query.refetch(); },
  };
}

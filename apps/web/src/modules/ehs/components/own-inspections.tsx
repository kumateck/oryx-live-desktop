import { useMemo } from "react";
import { useNavigate } from "react-router";
import { pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { inspectionAudit, useOwnInspectionsQuery } from "../api/inspection-api";
import { answerPath } from "../lib/inspections";
import { inspectionLinesSchema } from "../schemas/inspection-schema";
import { InspectionsTable } from "./inspections-table";

/** The inspections this person must carry out, or with `finished` those that are off their hands. */
export function OwnInspections({ finished }: { finished: boolean }) {
  const navigate = useNavigate();
  const table = useServerTable({ pageSize: 20 });
  const query = useOwnInspectionsQuery({ ...inspectionAudit, finished, page: table.page, pageSize: table.pageSize });
  const parsed = useMemo(() => query.data ? inspectionLinesSchema.safeParse(query.data.data ?? []) : null, [query.data]);
  const rows = parsed?.success ? parsed.data : [];
  const error = query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned inspections this app could not read." : null;
  return <InspectionsTable mine label={finished ? "Finished inspections" : "Inspections to do"} rows={rows} page={table.page} pageSize={table.pageSize} totalRows={pageMeta(query.data, table, rows.length).totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
    loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} error={error} onRetry={() => void query.refetch()} onRowOpen={(row) => void navigate(answerPath(row.id))}
    emptyTitle={finished ? "No finished inspections" : "No inspections to do"} emptyDescription={finished ? "Inspections you submitted appear here." : "You get a message when somebody gives you an inspection."} />;
}

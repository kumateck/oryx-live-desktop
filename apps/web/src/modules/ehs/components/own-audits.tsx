import { useMemo } from "react";
import { useNavigate } from "react-router";
import { pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { auditAudit, useOwnAuditsQuery } from "../api/audit-api";
import { auditAnswerPath } from "../lib/audits";
import { auditLinesSchema } from "../schemas/audit-schema";
import { AuditsTable } from "./audits-table";

/** The audits this person leads or is in the team of, or with `finished` those that are off their hands. */
export function OwnAudits({ finished }: { finished: boolean }) {
  const navigate = useNavigate();
  const table = useServerTable({ pageSize: 20 });
  const query = useOwnAuditsQuery({ ...auditAudit, finished, page: table.page, pageSize: table.pageSize });
  const parsed = useMemo(() => query.data ? auditLinesSchema.safeParse(query.data.data ?? []) : null, [query.data]);
  const rows = parsed?.success ? parsed.data : [];
  const error = query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned audits this app could not read." : null;
  return <AuditsTable mine label={finished ? "Finished audits" : "Audits to do"} rows={rows} page={table.page} pageSize={table.pageSize} totalRows={pageMeta(query.data, table, rows.length).totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange}
    loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} error={error} onRetry={() => void query.refetch()} onRowOpen={(row) => void navigate(auditAnswerPath(row.id))}
    emptyTitle={finished ? "No finished audits" : "No audits to do"} emptyDescription={finished ? "Audits you worked on appear here once they are submitted." : "You get a message when somebody makes you the lead auditor or part of the team."} />;
}

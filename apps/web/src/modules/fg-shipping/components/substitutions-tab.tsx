import { useMemo, useState } from "react";
import { Check, Plus, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmActionDialog, ReasonDialog, TableMenu, TableMenuHeader } from "@/shared/actions";
import { useAccess } from "@/shared/auth/use-access";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDate } from "@/shared/format/dates";
import { useGetApiV1ShippingBatchSubstitutionsQuery, usePutApiV1ShippingBatchSubstitutionsByIdApproveMutation, usePutApiV1ShippingBatchSubstitutionsByIdRejectMutation } from "../api/shipping-api";
import { shippingAudit, shippingKeys, substitutionStatuses, substitutionsSchema, type Substitution } from "../lib/shipping";
import { SubstitutionDialog } from "./substitution-dialog";

const column = dataTableColumns<Substitution>();
const variants = ["secondary", "default", "destructive"] as const;

/** Tab 4: batch substitutions recorded before dispatch, and their approval. */
export function SubstitutionsTab({ search }: { search: string }) {
  const { has } = useAccess();
  const table = useServerTable({ pageSize: 30, resetKey: search });
  const query = useGetApiV1ShippingBatchSubstitutionsQuery({ ...shippingAudit, page: table.page, pageSize: table.pageSize, ...(search.trim() ? { searchQuery: search } : {}) });
  const parsed = useMemo(() => query.data ? substitutionsSchema.safeParse(query.data.data ?? []) : null, [query.data]);
  const rows = useMemo(() => parsed?.success ? parsed.data : [], [parsed]);
  const meta = pageMeta(query.data, table, rows.length);
  const [recording, setRecording] = useState(false);
  const [approving, setApproving] = useState<Substitution | null>(null);
  const [rejecting, setRejecting] = useState<Substitution | null>(null);
  const [approve] = usePutApiV1ShippingBatchSubstitutionsByIdApproveMutation();
  const [reject] = usePutApiV1ShippingBatchSubstitutionsByIdRejectMutation();
  const columns = useMemo(() => column.columns([
    column.accessor((row) => row.code ?? "", { id: "code", header: "Reference", size: 140, cell: ({ row }) => <span className="font-medium">{row.original.code}</span> }),
    column.accessor((row) => row.createdAt ?? "", { id: "date", header: "Date", size: 110, cell: ({ row }) => formatDate(row.original.createdAt) ?? "–" }),
    column.accessor((row) => row.packingListCode ?? "", { id: "list", header: "Packing list", size: 140, cell: ({ row }) => row.original.packingListCode ?? "–" }),
    column.accessor((row) => row.productName ?? "", { id: "product", header: "Product", cell: ({ row }) => row.original.productName ?? "–" }),
    column.accessor((row) => row.originalBatch ?? "", { id: "batches", header: "Original → replacement", cell: ({ row }) => `${row.original.originalBatch ?? "–"} → ${row.original.replacementBatch ?? "–"}` }),
    column.accessor("packs", { header: "Packs", size: 90, cell: ({ row }) => <span className="tabular-nums">{row.original.packs.toLocaleString()}</span> }),
    column.accessor((row) => row.reason ?? "", { id: "reason", header: "Reason", cell: ({ row }) => <span className="break-words">{row.original.reason ?? "–"}
      {row.original.decisionComments ? <span className="block text-xs text-muted-foreground">{row.original.decisionComments}</span> : null}</span> }),
    column.accessor((row) => row.supervisorName ?? "", { id: "supervisor", header: "Supervisor", size: 140, cell: ({ row }) => row.original.supervisorName ?? "–" }),
    column.accessor("status", { header: "Status", size: 110, cell: ({ row }) => <Badge variant={variants[row.original.status] ?? "secondary"}>{substitutionStatuses[row.original.status] ?? "–"}</Badge> }),
    column.display({ id: "actions", size: 56, enableHiding: false, header: () => <TableMenuHeader />, cell: ({ row }) => <TableMenu label={`Actions for ${row.original.code ?? "substitution"}`} items={[
      row.original.status === 0 && { id: "approve", label: "Approve", icon: Check, require: shippingKeys.approveSubstitution, onSelect: () => setApproving(row.original) },
      row.original.status === 0 && { id: "reject", label: "Reject", icon: X, destructive: true, require: shippingKeys.rejectSubstitution, onSelect: () => setRejecting(row.original) },
    ]} /> }),
  ]), []);
  return <>
    <ServerDataTable label="Batch substitutions" columns={columns} rows={rows} getRowId={(row) => row.id} page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows}
      onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange} loading={query.isLoading} refreshing={query.isFetching && !query.isLoading}
      onRetry={() => void query.refetch()}
      toolbar={has(shippingKeys.requestSubstitution) ? <Button size="sm" onClick={() => setRecording(true)}><Plus />Record Batch Substitution</Button> : null}
      error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned substitutions the app could not read." : null}
      emptyTitle={search.trim() ? "Nothing matches this search" : "No batch substitutions"} emptyDescription="A batch can be swapped for another of the same product until it is dispatched." />
    {recording ? <SubstitutionDialog onClose={() => setRecording(false)} /> : null}
    {approving ? <ConfirmActionDialog title={`Approve ${approving.code ?? "substitution"}?`} destructive={false} require={shippingKeys.approveSubstitution}
      description={`${approving.packs.toLocaleString()} packs of ${approving.originalBatch ?? "the original batch"} on ${approving.packingListCode ?? "the packing list"} are replaced by ${approving.replacementBatch ?? "the replacement"}, on its loading record and waybill too.`}
      confirmLabel="Approve" busyLabel="Approving…" onClose={() => setApproving(null)}
      onConfirm={async () => { const result = await approve({ ...shippingAudit, id: approving.id, domainEntitiesShippingDecideBatchSubstitutionRequest: { comments: null } });
        return "error" in result ? apiErrorMessage(result.error) : null; }} /> : null}
    {rejecting ? <ReasonDialog title={`Reject ${rejecting.code ?? "substitution"}?`} description="The packing list keeps its original batch." label="Reason"
      confirmLabel="Reject" busyLabel="Rejecting…" require={shippingKeys.rejectSubstitution} onClose={() => setRejecting(null)}
      onConfirm={async (reason) => { const result = await reject({ ...shippingAudit, id: rejecting.id, domainEntitiesShippingDecideBatchSubstitutionRequest: { comments: reason } });
        return "error" in result ? apiErrorMessage(result.error) : null; }} /> : null}
  </>;
}

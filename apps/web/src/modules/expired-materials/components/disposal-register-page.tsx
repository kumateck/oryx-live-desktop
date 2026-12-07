import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { TableMenu, TableMenuHeader } from "@/shared/actions";
import type { DomainEntitiesMaterialsBatchMaterialDisposalRow as Disposal } from "@/shared/api/generated/warehouse";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useAccess } from "@/shared/auth/use-access";
import { ServerDataTable, dataTableColumns, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDateTime } from "@/shared/format/dates";
import { KindSwitch } from "@/shared/reference-data/kind-switch";
import type { MaterialKind } from "@/shared/reference-data/kind-tabs";
import { toLargestUnit } from "@/shared/units/quantity";
import { disposalApi } from "../api/disposal-api";
import { disposalAudit, disposalPermissions } from "../lib/disposals";
import { DisposalDecisionDialog, type DisposalDecision } from "./disposal-decision-dialog";

const statuses = [{ value: 0, label: "Awaiting approval" }, { value: 1, label: "Approved for disposal" },
  { value: 3, label: "Disposed" }, { value: 2, label: "Rejected" }] as const;
type Status = typeof statuses[number]["value"];
const sizes = [50] as const;
const column = dataTableColumns<Disposal>();

export function DisposalRegisterPage() {
  const { has } = useAccess();
  const [params, setParams] = useSearchParams();
  const selectedKind: MaterialKind = params.get("kind") === "packaging" ? 1 : 0;
  const [status, setStatus] = useState<Status>(0);
  const [action, setAction] = useState<{ row: Disposal; decision: DisposalDecision } | null>(null);
  const tabs = ([0, 1] as const).filter(value => has(disposalPermissions[value].view)).map(value => ({ value }));
  const kind = tabs.find(tab => tab.value === selectedKind)?.value ?? tabs[0]?.value ?? null;
  const table = useServerTable({ pageSize: 50, resetKey: `${kind}|${status}` });
  const args = { ...disposalAudit, status, page: table.page };
  const raw = disposalApi.useListRawMaterialDisposalsQuery(args, { skip: kind !== 0 });
  const packaging = disposalApi.useListPackagingMaterialDisposalsQuery(args, { skip: kind !== 1 });
  const query = kind === 0 ? raw : packaging;
  const columns = useMemo(() => column.columns([
    column.accessor("materialName", { header: "Material", cell: ({ row }) => <div>{row.original.materialName}
      <div className="text-xs text-muted-foreground">{row.original.materialCode}</div></div> }),
    column.accessor("batchNumber", { header: "Batch", cell: ({ row }) => <div>{row.original.batchNumber}
      <div className="text-xs text-muted-foreground">AR {row.original.arNumber || "not recorded"}</div></div> }),
    column.accessor("warehouseName", { header: "Shelf location", cell: ({ row }) => [row.original.warehouseName, row.original.shelfName].filter(Boolean).join(" · ") }),
    column.accessor("quantity", { header: "Quantity", cell: ({ row }) => toLargestUnit(row.original.quantity, row.original.unit, "calculated")?.text
      ?? [row.original.quantity, row.original.unit].filter(Boolean).join(" ") }),
    column.accessor("requestReason", { header: "Requested", cell: ({ row }) => <div className="max-w-xs break-words">
      {row.original.requestReason}<div className="text-xs text-muted-foreground">{row.original.requestedBy} · {formatDateTime(row.original.requestedAt)}</div></div> }),
    column.accessor("reviewReason", { header: "Reviewed", cell: ({ row }) => row.original.reviewedAt ? <div className="max-w-xs break-words">
      {row.original.reviewReason}<div className="text-xs text-muted-foreground">{row.original.reviewedBy} · {formatDateTime(row.original.reviewedAt)}</div></div> : "–" }),
    ...(status === 3 ? [column.accessor("disposalReference", { header: "Disposal evidence", cell: ({ row }) => <div className="max-w-xs break-words">
      {row.original.disposalReference}<div className="text-xs text-muted-foreground">{row.original.disposedBy} · {formatDateTime(row.original.disposedAt)}</div></div> })] : []),
    ...(kind !== null && (status === 0 || status === 1) ? [column.display({ id: "actions", header: TableMenuHeader, size: 56, cell: ({ row }) =>
      <TableMenu label={`Actions for ${row.original.batchNumber}`} items={[
        status === 0 && !row.original.ownRequest && { id: "approve", label: "Approve disposal", require: disposalPermissions[kind].approve,
          onSelect: () => setAction({ row: row.original, decision: "approve" }) },
        status === 0 && !row.original.ownRequest && { id: "reject", label: "Reject disposal", require: disposalPermissions[kind].reject,
          onSelect: () => setAction({ row: row.original, decision: "reject" }) },
        status === 1 && { id: "complete", label: "Record permanent disposal", require: disposalPermissions[kind].complete,
          onSelect: () => setAction({ row: row.original, decision: "complete" }) },
      ]} /> })] : []),
  ]), [kind, status]);
  return <section className="page-fill">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-xl font-semibold">Material disposals</h1>
      <PermissionGuard require="CanViewExpiredMaterials"><Button asChild variant="outline" size="sm">
        <Link to="/warehouse/expired-materials">Expired materials</Link>
      </Button></PermissionGuard>
    </div>
    <div className="flex flex-wrap gap-3">
      <KindSwitch tabs={tabs} kind={kind} onSelect={(value) => setParams((current) => {
        const next = new URLSearchParams(current);
        next.set("kind", value === 1 ? "packaging" : "raw");
        return next;
      }, { replace: true })} />
      <div role="group" aria-label="Disposal status" className="flex flex-wrap gap-1">{statuses.map(item =>
        <Button key={item.value} size="sm" variant={status === item.value ? "default" : "outline"}
          aria-pressed={status === item.value} onClick={() => setStatus(item.value)}>{item.label}</Button>)}</div>
    </div>
    <ServerDataTable label="Material disposals" rows={query.currentData?.data ?? []} columns={columns} getRowId={row => row.id ?? ""}
      page={table.page} pageSize={50} pageSizes={sizes} totalRows={query.currentData?.totalRecordCount ?? 0}
      onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange} loading={query.isFetching && !query.currentData}
      refreshing={query.isFetching && Boolean(query.currentData)} onRetry={() => void query.refetch()}
      error={query.error ? apiErrorMessage(query.error) : null} emptyTitle="No disposals in this status" />
    {kind !== null && action?.row.id ? <DisposalDecisionDialog key={action.row.id} id={action.row.id} batch={action.row.batchNumber ?? "Batch"}
      kind={kind} decision={action.decision} requestReason={action.row.requestReason} onClose={() => setAction(null)} /> : null}
  </section>;
}

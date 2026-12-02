import { MigrationBatchDetailsDialog, migrationBatchDetailsPermission } from "./migration-batch-details-dialog";
import { DisposalDialog, disposalShelves } from "./disposal-dialog";
import { disposalPath, disposalPermissions, disposalRegisterAccess } from "../lib/disposals";
import { BatchStockLocations } from "./batch-stock-locations";
import { StockBatchLocation } from "@/shared/warehouse/stock-batch-location";
import { stockShelfLocation } from "@/shared/warehouse/stock-location";
import { MigrationRetestDialog, migrationRetestPermission, type MigrationCorrectionMode } from "./migration-retest-dialog";
import { useState } from "react";
import { useLocation, useParams } from "react-router";
import { expiryApi as materialsApi } from "../api/expiry-api";
import { RequestMaterialRetestDialog, retestPermissions } from "@/modules/material-retests/public";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { Button } from "@/components/ui/button";
import { DetailGroup, DetailItem } from "@/shared/detail/detail-list";
import { PageHeader } from "@/shared/navigation/page-header";
import { RecordState } from "@/shared/workflows/record-state";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatMonthYear } from "@/shared/format/dates";
import { toLargestUnit } from "@/shared/units/quantity";
import { Link } from "react-router";
export function ExpiryDetailPage() {
  const { id = "" } = useParams();
  const aboutToExpire = useLocation().pathname.startsWith("/warehouse/about-to-expire-materials");
  const label = aboutToExpire ? "Expiring materials" : "Expired materials";
  const root = aboutToExpire ? "/warehouse/about-to-expire-materials" : "/warehouse/expired-materials";
  const query = materialsApi.useGetApiV1MaterialBatchByBatchIdQuery({ batchId: id, module: "Warehouse", subModule: "Expired Materials" });
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [request, setRequest] = useState(false);
  const [correction, setCorrection] = useState<MigrationCorrectionMode | null>(null);
  const [disposing, setDisposing] = useState(false);
  const shelves = !aboutToExpire && query.currentData ? disposalShelves(query.currentData) : [];
  const kind = query.currentData?.shelves?.find((shelf) => shelf.materialBatch?.material?.kind !== undefined)?.materialBatch?.material?.kind;
  const disposalKind = kind === 0 || kind === 1 ? kind : null;
  return <article className="min-w-0 space-y-4"><PageHeader title="Material batch expiry" crumbs={[{ label, to: root }, { label: "Batch" }]} />
    <RecordState loading={query.isLoading} data={query.data} error={query.error ? apiErrorMessage(query.error) : null} retry={() => void query.refetch()}>{(record) => <>
      <DetailGroup title="Batch">
        <DetailItem label="Material" value={record.material?.name} />
        <DetailItem label="Batch" value={<>
          <span>{record.batchNumber}</span>
          <StockBatchLocation locations={[
            ...(record.shelves ?? [])
              .filter((shelf) => shelf.quantity === undefined || shelf.quantity > 0)
              .map((shelf) => stockShelfLocation(shelf.warehouseLocationShelf)),
            ...(record.reservedQuantities ?? [])
              .filter((allocation) => (allocation.quantity ?? 0) > 0)
              .map((allocation) => `Reserved · ${allocation.warehouse?.name ?? "Warehouse not recorded"}`),
          ]} />
        </>} />
        <DetailItem label="AR number" value={record.arNumber} />{record.isOpeningBalanceBatch ? <DetailItem label="GRN No" value={record.migrationGrnNumber} /> : null}
        <DetailItem label="Manufactured" value={formatMonthYear(record.manufacturingDate)} />
        <DetailItem label="Expiry" value={formatMonthYear(record.expiryDate)} />
        <DetailItem label="Retest date" value={formatMonthYear(record.retestDate)} />
        <DetailItem label="Valid until" value={formatMonthYear(record.effectiveExpiryDate)} />
        <DetailItem label="Total batch quantity" value={toLargestUnit(record.totalQuantity, record.uoM?.symbol, "calculated")?.text} />
      </DetailGroup>
      <BatchStockLocations record={record} />
      <div className="flex flex-wrap gap-2">{record.isOpeningBalanceBatch && record.status === 3 ? <PermissionGuard require={migrationRetestPermission}>
        <Button variant="outline" onClick={() => setCorrection("retest")}>Update migration retest date</Button>
        <Button variant="outline" onClick={() => setCorrection("ar-number")}>Update migration AR number</Button>
        <Button variant="outline" onClick={() => setCorrection("batch-number")}>Update migration batch number</Button>
      </PermissionGuard> : null}
        {record.isOpeningBalanceBatch && record.status === 3 ? <PermissionGuard require={migrationBatchDetailsPermission}>
          <Button variant="outline" onClick={() => setDetailsOpen(true)}>Correct migrated batch details</Button>
        </PermissionGuard> : null}{!record.retestDate && (record.status === 3 || record.status === 4 || record.status === 8) ? <PermissionGuard require={retestPermissions.request}><Button onClick={() => setRequest(true)}>Request governed retest</Button></PermissionGuard> : null}
        <PermissionGuard require={retestPermissions.view}><Button asChild variant="outline"><Link to={`/qc/material-retests?batchId=${encodeURIComponent(id)}`}>View batch retests</Link></Button></PermissionGuard>
        {shelves.length && disposalKind !== null ? <PermissionGuard require={disposalPermissions[disposalKind].request}>
          <Button variant="outline" onClick={() => setDisposing(true)}>Request disposal</Button></PermissionGuard> : null}
        {!aboutToExpire ? <PermissionGuard require={disposalRegisterAccess}>
          <Button asChild variant="outline"><Link to={disposalPath}>Material disposals</Link></Button></PermissionGuard> : null}</div>
      {record.retestDate ? <p className="text-muted-foreground">Expiry applies while active. After expiry, an active retest date extends raw-material usability. Quality and stock restrictions still apply.</p> : null}
      {correction ? <MigrationRetestDialog record={record} mode={correction} onClose={() => setCorrection(null)} onDone={() => { setCorrection(null); void query.refetch(); }} /> : null}
      {detailsOpen ? <MigrationBatchDetailsDialog record={record} onClose={() => setDetailsOpen(false)} onDone={() => { setDetailsOpen(false); void query.refetch(); }} /> : null}
      {request ? <RequestMaterialRetestDialog batchId={id} onClose={() => { setRequest(false); void query.refetch(); }} /> : null}
      {disposing && disposalKind !== null ? <DisposalDialog record={record} kind={disposalKind} shelves={shelves} onClose={() => setDisposing(false)}
        onDone={() => { setDisposing(false); void query.refetch(); }} /> : null}
    </>}</RecordState>
  </article>;
}

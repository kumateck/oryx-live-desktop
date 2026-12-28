import { useState } from "react";
import { Button } from "@/components/ui/button";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { ListDataTable, dataTableColumns } from "@/shared/datatable";
import { DetailGroup, DetailItem } from "@/shared/detail/detail-list";
import { formatDateTime } from "@/shared/format/dates";
import { Skeleton, SkeletonRegion } from "@/shared/skeleton/skeleton";
import { useGetProductReleaseTestsQuery } from "../../api/product-api";
import { useParsedQuery } from "../../hooks/use-parsed-query";
import { productReleaseTestPermissions } from "../../lib/product-access";
import { requiredStages } from "../../lib/release-tests";
import { releaseTestsSchema, type ReleaseTests } from "../../schemas/release-tests-schema";
import { ReleaseTestGaps } from "./release-test-gaps";
import { ReleaseTestsDialog } from "./release-tests-dialog";

const dash = "–";
const column = dataTableColumns<ReleaseTests["history"][number]>();
const columns = column.columns([
  column.accessor((item) => formatDateTime(item.changedAt) ?? dash, { id: "changedAt", header: "Changed" }),
  column.accessor((item) => item.changedBy?.name ?? dash, { id: "changedBy", header: "Changed by" }),
  column.accessor((item) => requiredStages(item), { id: "stages", header: "Stages required" }),
  column.accessor((item) => item.reason ?? dash, { id: "reason", header: "Reason" }),
]);

/** The tests a product must pass before QA may release a batch, and what its setup is missing for them. */
export function ReleaseTestsTab({ productId }: { productId: string }) {
  const [editing, setEditing] = useState(false);
  // Its procedure and analytical raw data change elsewhere, so what is missing is asked for each time the tab opens.
  const result = useParsedQuery(useGetProductReleaseTestsQuery({ productId, module: "Quality Assurance", subModule: "Products" }, { refetchOnMountOrArgChange: true }), releaseTestsSchema);
  const tests = result.rows;
  if (result.loading) return <SkeletonRegion label="Loading release tests" className="space-y-2"><Skeleton className="h-16 w-full" /><Skeleton className="h-16 w-full" /></SkeletonRegion>;
  if (result.error || !tests) return <div role="alert" className="flex flex-wrap items-center gap-2 text-sm">
    {result.error ?? "The tests required for release could not be found."} <Button type="button" size="sm" variant="outline" onClick={result.onRetry}>Retry</Button>
  </div>;
  return <div className="space-y-4">
    <ReleaseTestGaps gaps={tests.gaps} />
    <DetailGroup title="Tests required for release">
      <DetailItem label="Stages" value={requiredStages(tests)} />
      <DetailItem label="Finished stage microbial analysis" value={tests.finishedMicrobialRequired ? "Required" : "Not required"} />
      <DetailItem label="Set by" value={tests.number === 0 ? "Standard list" : tests.history[0]?.changedBy?.name ?? dash} />
    </DetailGroup>
    <PermissionGuard require={{ kind: "all", permissions: [productReleaseTestPermissions.edit] }}>
      <Button type="button" size="sm" variant="outline" onClick={() => setEditing(true)}>Change required tests</Button>
    </PermissionGuard>
    <ListDataTable label="Changes to the required tests" columns={columns} rows={tests.history} getRowId={(item) => String(item.number)} loading={false}
      refreshing={result.refreshing} error={null} onRetry={result.onRetry} emptyTitle="No changes yet. The product uses the standard list." />
    {editing ? <ReleaseTestsDialog productId={productId} tests={tests} onClose={() => setEditing(false)} /> : null}
  </div>;
}

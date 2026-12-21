import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { repackagingPath, returnedText, useRepackagingRecord } from "@/modules/fg-repackaging/public";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { PageHeader } from "@/shared/navigation/page-header";
import { FormPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { EarlierRequests } from "./earlier-requests";
import { ExtraMaterialForm } from "./extra-material-form";

/**
 * Extra material to repackage shippers the store sent back. The batch is usually finished by then, so this does not depend
 * on the batch's current step; it needs a repackaging record that still has something to send.
 */
export function RepackagingExtraMaterial({ activityId, repackagingId }: { activityId: string; repackagingId: string }) {
  const { record, loading, error } = useRepackagingRecord(repackagingId);
  if (loading) return <FormPageSkeleton label="Loading repackaging record" />;
  const usable = record && record.productionActivityId === activityId && record.remainingQuantity > 0;
  return <section className="min-w-0 space-y-4">
    <PageHeader title="Request extra material" crumbs={[{ label: "Repackaging", to: repackagingPath }, { label: record?.code ?? "Record" }, { label: "Extra material" }]} />
    {usable ? <>
      <p className="text-sm text-muted-foreground">{record.productName}{record.batchNumber ? ` · batch ${record.batchNumber}` : ""} · to repackage {returnedText(record)}</p>
      <EarlierRequests batchId={record.productionScheduleProductId} />
      <ExtraMaterialForm activityId={activityId} batchId={record.productionScheduleProductId} repackagingId={record.id} backTo={repackagingPath} />
    </> : <div role="alert" className="flex flex-wrap items-center gap-2 rounded-md border bg-muted/50 p-3 text-sm">
      {error ? apiErrorMessage(error) : record ? "Everything on this repackaging record has been sent again, so it needs no more material." : "This repackaging record could not be opened."}
      <Button asChild size="sm" variant="outline"><Link to={repackagingPath}>Back to Repackaging</Link></Button></div>}
  </section>;
}

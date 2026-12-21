import { useMemo, useState } from "react";
import { ApprovalBadge } from "@/shared/approvals/approval-badge";
import { RejectionNotice } from "@/shared/approvals/rejection-notice";
import { formatShippers } from "@/shared/packing/packs";
import { Pencil } from "lucide-react";
import { Link, useParams } from "react-router";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAccess } from "@/shared/auth/use-access";
import { DetailGroup, DetailItem } from "@/shared/detail/detail-list";
import { KeyFact, KeyFacts } from "@/shared/detail/key-facts";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDate, formatDateTime } from "@/shared/format/dates";
import { PageHeader } from "@/shared/navigation/page-header";
import { ReviewPanel } from "@/shared/reviews/review-panel";
import { useReviewOpen } from "@/shared/reviews/use-document-signatures";
import { PrintButton } from "@/shared/print/print-button";
import { DetailPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { useGetApiV1ProductionOrdersAllocateByAllocateProductionOrderIdQuery } from "../api/dispatch-api";
import { allocationsPath, audit, packingRows, packingTotals } from "../lib/dispatch";
import { allocationSchema, type Allocation } from "../schemas/dispatch-schema";
import { packingListKeys } from "../lib/packing-lists";
import { PackingListPrint, PackingListTable } from "./packing-list-view";
import { DeliveryEvidence } from "./delivery-evidence";
import { RevisionNotice } from "./revision-notice";
import { EditPackingListDialog } from "@/modules/production-orders/components/edit-packing-list";
import { orderPermissions } from "@/modules/production-orders/lib/orders";

/**
 * A packing list can be changed only while it waits for approval: not loaded, no proforma invoice, no waybill.
 * The server enforces the same rule. Returns what the edit dialog needs, or null.
 */
function editablePackingList(allocation: Allocation) {
  if (allocation.approved || allocation.status !== 0 || allocation.revisionRequiredAt || allocation.hasInvoice || allocation.hasWaybill || !allocation.orderId) return null;
  const lines = allocation.products.flatMap((product) => product.sources.flatMap((source) => product.productId && source.noteId ? [{ productId: product.productId, packingId: product.packingId, noteId: source.noteId, packs: source.quantity }] : []));
  return lines.length > 0 ? { orderId: allocation.orderId, list: { id: allocation.id, lines, ...(allocation.fefoExceptionReason ? { fefoExceptionReason: allocation.fefoExceptionReason } : {}) } } : null;
}

function Detail({ allocation }: { allocation: Allocation }) {
  const { has } = useAccess();
  const [editing, setEditing] = useState(false);
  const editable = useMemo(() => editablePackingList(allocation), [allocation]);
  const totals = packingTotals(packingRows(allocation.products.map((product) => ({ name: product.name, sources: product.sources }))));
  // Its review (the "Checked by" step before approval); "Edit packing list" corrects it while it is in review.
  const review = { modelType: "AllocateProductionOrder", modelId: allocation.id };
  const inReview = useReviewOpen(review);
  return <article className="min-w-0 space-y-4">
    <PageHeader title={`Packing list · ${allocation.code ?? allocation.orderCode ?? "order"}`} crumbs={[{ label: "Packing lists", to: allocationsPath }, { label: allocation.code ?? allocation.orderCode ?? "Packing list" }]} actions={<>
      <PrintButton preview={(close) => <PackingListPrint allocation={allocation} onClose={close} />} />
      {editable && has(packingListKeys.edit) ? <Button type="button" size="sm" variant="outline" onClick={() => setEditing(true)}><Pencil />Edit packing list</Button> : null}
    </>} />
    <div className="flex flex-wrap items-center gap-2"><ApprovalBadge approved={allocation.approved} rejected={allocation.rejected}
      request={{ modelType: "AllocateProductionOrder", modelId: allocation.id }} />
      {allocation.revisionNumber > 0 ? <Badge variant="outline">Revision {allocation.revisionNumber}</Badge> : null}{allocation.revisedAt ? <Badge variant="destructive">Retired</Badge> : null}</div>
    <RevisionNotice allocation={allocation} />
    <ReviewPanel record={review} label="packing list" keys={{ confirm: "CanReviewPackingList", return: "CanReturnPackingList", resubmit: orderPermissions.generatePackingList }} />
    {allocation.rejected ? <RejectionNotice modelType="AllocateProductionOrder" modelId={allocation.id} label="packing list" require={orderPermissions.generatePackingList} hint={editable ? "Use Edit packing list to correct it." : undefined} /> : null}
    {!allocation.approved && !allocation.rejected && !inReview ? <p role="status" className="rounded-md border border-amber-500/50 bg-amber-500/10 p-3 text-sm">This packing list is waiting for approval. Costing can price it once it is approved.</p> : null}
    <KeyFacts>
      <KeyFact label="Shippers and loose" value={formatShippers(totals)} note={`${totals.packs.toLocaleString()} packs`} />
      <KeyFact label="Products" value={allocation.products.length} />
      <KeyFact label="Created" value={formatDateTime(allocation.createdAt) ?? "–"} />
      <KeyFact label="Loaded" value={formatDate(allocation.loadedAt) ?? "Not yet"} note={`Delivered ${formatDate(allocation.deliveredAt) ?? "not yet"}`} />
    </KeyFacts>
    <DetailGroup title="Customer"><DetailItem label="Company" value={allocation.customer.name} /><DetailItem label="Email" value={allocation.customer.email} /><DetailItem label="Phone" value={allocation.customer.phone} /><DetailItem label="Address" value={allocation.customer.address} />
      <DetailItem label="Production order" value={allocation.orderId ? <Link className="text-primary underline-offset-2 hover:underline" to={`/crm/production-order/${allocation.orderId}`}>{allocation.orderCode ?? "Open order"}</Link> : allocation.orderCode} /></DetailGroup>
    {allocation.fefoExceptionReason ? <DetailGroup title="FEFO exception"><DetailItem label="Authorised reason" value={allocation.fefoExceptionReason} /></DetailGroup> : null}
    <PackingListTable allocation={allocation} />
    {allocation.deliveredAt && (allocation.deliveryReceiver || allocation.deliveryLines.length > 0) ? <DeliveryEvidence allocation={allocation} /> : null}
    {editing && editable ? <EditPackingListDialog orderId={editable.orderId} list={editable.list} onClose={() => setEditing(false)} /> : null}
  </article>;
}

/** One packing list, before or after approval: who it is for, what is packed, and where it stands. */
export function AllocationDetailPage() {
  const { id = "" } = useParams();
  const query = useGetApiV1ProductionOrdersAllocateByAllocateProductionOrderIdQuery({ ...audit, allocateProductionOrderId: id }, { skip: !id });
  const allocation = useMemo(() => { const parsed = allocationSchema.safeParse(query.data ?? null); return parsed.success ? parsed.data : null; }, [query.data]);
  if (query.isLoading) return <DetailPageSkeleton label="Loading packing list" groups={3} />;
  if (!allocation) return <div role="alert" className="mx-auto max-w-md space-y-3 py-12 text-center">
    <h1 className="text-lg font-semibold">Packing list unavailable</h1><p className="text-sm text-muted-foreground">{query.error ? apiErrorMessage(query.error) : "The server returned a packing list the app could not read."}</p>
    <div className="flex justify-center gap-2"><Button size="sm" variant="outline" onClick={() => void query.refetch()}>Retry</Button><Button asChild size="sm"><Link to={allocationsPath}>Packing lists</Link></Button></div></div>;
  return <Detail allocation={allocation} />;
}

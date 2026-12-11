import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { useAccess } from "@/shared/auth/use-access";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { useGetApiV1ProductionOrdersProformaInvoiceByProformaInvoiceIdQuery } from "../api/dispatch-api";
import type { useGetApiV1FinishedGoodsAllocationsByIdDocumentsQuery } from "../api/goods-api";
import { allocationPath, dispatchPermissions, invoiceAudit, invoiceStatus, proformaInvoicePath } from "../lib/dispatch";
import { invoiceSchema, type ProformaInvoice } from "../schemas/dispatch-schema";

type DocumentsQuery = ReturnType<typeof useGetApiV1FinishedGoodsAllocationsByIdDocumentsQuery>;

function outstandingSteps(hasProforma: boolean, verifiedPo: boolean, proforma: ProformaInvoice | null) {
  const steps: string[] = [];
  if (!hasProforma) steps.push("Generate proforma invoice on the allocation.");
  if (!hasProforma || proforma?.status === invoiceStatus.pending) steps.push("Send the proforma to the customer.");
  if (!verifiedPo) {
    if (!hasProforma || proforma?.attachments.length === 0) steps.push("Attach the customer's purchase order.");
    steps.push("Verify customer PO on the proforma.");
  }
  if (!hasProforma || proforma?.approved === false) steps.push("Complete the proforma approval.");
  steps.push("Issue the invoice against the verified customer PO.");
  return steps;
}

export function WaybillPrerequisites({ documents, allocationId, onClose }: {
  documents: DocumentsQuery;
  allocationId: string;
  onClose: () => void;
}) {
  if (documents.isFetching) return <p role="status">Checking waybill prerequisites…</p>;
  if (documents.isError) return <div className="space-y-2">
    <p role="alert" className="text-destructive">Could not check the allocation documents. {apiErrorMessage(documents.error)}</p>
    <Button type="button" size="sm" variant="outline" onClick={() => void documents.refetch()}>Retry document lookup</Button>
  </div>;
  const paperwork = documents.currentData;
  if (paperwork?.waybillId) return <p role="status">A waybill already exists for this allocation.</p>;
  if (paperwork?.invoiceId && paperwork.customerPoVerifiedAt) {
    return <p role="status">{paperwork.invoiceCode ? `Issued invoice ${paperwork.invoiceCode}` : "Issued invoice linked"}</p>;
  }
  if (paperwork?.invoiceId) return <p role="alert">
    The linked invoice requires a verified customer PO. Ask Finance to review the invoice before creating the waybill.
  </p>;
  return <OutstandingWaybillSteps proformaId={paperwork?.proformaId ?? null} verifiedPo={Boolean(paperwork?.customerPoVerifiedAt)}
    allocationId={allocationId} onClose={onClose} />;
}

function OutstandingWaybillSteps({ proformaId, verifiedPo, allocationId, onClose }: {
  proformaId: string | null;
  verifiedPo: boolean;
  allocationId: string;
  onClose: () => void;
}) {
  const { has } = useAccess();
  const mayViewProforma = has(dispatchPermissions.viewProforma);
  const lookup = useGetApiV1ProductionOrdersProformaInvoiceByProformaInvoiceIdQuery(
    { ...invoiceAudit, proformaInvoiceId: proformaId ?? "" },
    { skip: !mayViewProforma || !proformaId, refetchOnMountOrArgChange: true },
  );
  if (lookup.isFetching) return <p role="status">Checking the proforma and customer PO…</p>;

  const parsed = lookup.isSuccess ? invoiceSchema.safeParse(lookup.currentData) : null;
  const proforma = parsed?.success ? parsed.data : null;
  const missing = outstandingSteps(Boolean(proformaId), verifiedPo || Boolean(proforma?.customerPoVerifiedAt), proforma);
  return <section aria-label="Waybill prerequisites" className="space-y-2 rounded-md border border-amber-500/50 bg-amber-500/10 p-3">
    <div role="status">
      <p className="font-medium">Before you create the waybill</p>
      <ol className="mt-1 list-decimal space-y-1 pl-5">{missing.map((step) => <li key={step}>{step}</li>)}</ol>
    </div>
    {lookup.isError ? <div className="space-y-2">
      <p role="alert" className="text-destructive">Could not check the proforma. {apiErrorMessage(lookup.error)}</p>
      <Button type="button" size="sm" variant="outline" onClick={() => void lookup.refetch()}>Retry proforma lookup</Button>
    </div> : null}
    {proformaId && mayViewProforma ? <Button asChild size="sm" variant="outline">
      <Link to={proformaInvoicePath(proformaId)} onClick={onClose}>Open proforma invoice</Link>
    </Button> : null}
    {!proformaId && has(dispatchPermissions.generateProforma) ? <Button asChild size="sm" variant="outline">
      <Link to={allocationPath(allocationId)} onClick={onClose}>Open allocation</Link>
    </Button> : null}
  </section>;
}

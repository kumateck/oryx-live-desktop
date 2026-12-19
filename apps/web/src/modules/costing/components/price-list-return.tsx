import { useMemo, useState } from "react";
import { Undo2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAccess } from "@/shared/auth/use-access";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { ReviewActionDialog } from "@/shared/reviews/review-action-dialog";
import { usePriceListQuery, useReturnPriceListMutation } from "../api/price-list-api";
import { priceListAudit, priceListDetailSchema, priceListKeys } from "../lib/price-lists";

/** The assigned approver sends a price list back to its preparer instead of deciding it. Shown only when the server says they may. */
export function PriceListReturn({ id, onReturned }: { id: string; onReturned?: () => void }) {
  const { has } = useAccess();
  const query = usePriceListQuery({ ...priceListAudit, id }, { skip: !id || !has(priceListKeys.view) });
  const revision = useMemo(() => { const parsed = priceListDetailSchema.safeParse(query.data); return parsed.success ? parsed.data : null; }, [query.data]);
  const [send] = useReturnPriceListMutation();
  const [open, setOpen] = useState(false);
  if (!revision?.canReturnFromApproval || !has(priceListKeys.returnFromApproval)) return null;
  const name = `Price list ${revision.documentNumber} · revision ${revision.revisionNumber}`;
  const act = async (comments: string | null) => {
    const result = await send({ ...priceListAudit, id, domainEntitiesCostingReturnCostingPriceListRequest: { version: revision.version, comments } });
    if ("error" in result) return apiErrorMessage(result.error);
    toast.success("Returned for correction", { description: name });
    onReturned?.();
    return null;
  };
  return <><Button type="button" variant="outline" onClick={() => setOpen(true)}><Undo2 />Return for correction</Button>
    {open ? <ReviewActionDialog title={`Return ${name} for correction`} commentRequired require={priceListKeys.returnFromApproval} onClose={() => setOpen(false)}
      description="The price list goes back to whoever prepared it, with your comment and all its prices. After they correct it, it is checked and approved again from the start."
      actLabel="Return" busyLabel="Returning…" onAct={act} /> : null}</>;
}

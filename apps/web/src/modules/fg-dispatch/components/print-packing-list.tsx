import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { useGetApiV1ProductionOrdersAllocateByAllocateProductionOrderIdQuery } from "../api/dispatch-api";
import { audit } from "../lib/dispatch";
import { allocationSchema } from "../schemas/dispatch-schema";
import { PackingListPrint } from "./packing-list-view";

/** Print from the list: reads the whole packing list, then opens its print preview. */
export function PrintPackingList({ id, onClose }: { id: string; onClose: () => void }) {
  const query = useGetApiV1ProductionOrdersAllocateByAllocateProductionOrderIdQuery({ ...audit, allocateProductionOrderId: id });
  const allocation = useMemo(() => { const parsed = allocationSchema.safeParse(query.data ?? null); return parsed.success ? parsed.data : null; }, [query.data]);
  if (allocation) return <PackingListPrint allocation={allocation} onClose={onClose} />;
  const failed = !query.isFetching;
  return <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
    <DialogContent className="sm:max-w-md">
      <DialogHeader><DialogTitle>Print packing list</DialogTitle><DialogDescription>{failed ? "The packing list could not be read." : "Reading the packing list…"}</DialogDescription></DialogHeader>
      <DialogBody>{failed ? <p role="alert" className="text-sm text-destructive">{query.error ? apiErrorMessage(query.error) : "The server returned a packing list the app could not read."}</p>
        : <p role="status" className="flex items-center gap-2 text-sm text-muted-foreground"><Spinner />Loading…</p>}</DialogBody>
      <DialogFooter><Button type="button" variant="outline" onClick={onClose}>Close</Button>{failed ? <Button type="button" onClick={() => void query.refetch()}>Retry</Button> : null}</DialogFooter>
    </DialogContent>
  </Dialog>;
}

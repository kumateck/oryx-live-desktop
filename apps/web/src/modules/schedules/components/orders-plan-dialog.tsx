import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDate } from "@/shared/format/dates";
import { Skeleton } from "@/shared/skeleton/skeleton";
import { useGetApiV1ProductionOrdersQuery, usePostApiV1ProductionScheduleBatchPlanMutation } from "../api/schedule-api";
import { readBatchPlan } from "../lib/batch-plan";
import { orderScheduleLines, plannableOrdersSchema } from "../lib/order-lines";
import { audit, schedulePermissions } from "../lib/schedule-access";
import type { ScheduleLineValues } from "../schemas/schedule-schema";

/**
 * Production picks the customer orders it received for its own department's products; each order line becomes a schedule line with the customer as
 * its market and the full batches the server works out for the packs ordered. The planner reviews them before saving.
 */
export function OrdersPlanDialog({ onAdd, onClose }: { onAdd: (lines: ScheduleLineValues[], problems: string[]) => void; onClose: () => void }) {
  const query = useGetApiV1ProductionOrdersQuery({ ...audit, page: 1, pageSize: 200, ownDepartment: true });
  const [plan, mutation] = usePostApiV1ProductionScheduleBatchPlanMutation();
  const permission = usePermissionAction(schedulePermissions.create);
  const parsed = useMemo(() => plannableOrdersSchema.safeParse(query.data?.data ?? []), [query.data]);
  const orders = useMemo(() => parsed.success ? parsed.data : [], [parsed]);
  const [chosen, setChosen] = useState<ReadonlySet<string>>(new Set());
  const [message, setMessage] = useState("");
  const busy = mutation.isLoading;

  const add = async () => {
    setMessage("");
    const picked = orders.filter((order) => chosen.has(order.id));
    if (picked.length === 0) { setMessage("Choose at least one production order."); return; }
    const denied = permission.check();
    if (denied) { setMessage(denied); return; }
    const requested = picked.flatMap((order) => order.lines.map((line) => ({ productId: line.productId, productPackingId: line.packingId, packs: line.packs })));
    const answer = await plan({ ...audit, domainEntitiesProductionSchedulesScheduleBatchPlanRequest: { lines: requested } });
    if ("error" in answer) { setMessage(apiErrorMessage(answer.error)); return; }
    const { lines, problems } = orderScheduleLines(picked, requested.map((_line, index) => readBatchPlan(answer.data?.[index])));
    onAdd(lines, problems);
    onClose();
  };

  const toggle = (id: string, on: boolean) => setChosen((current) => { const next = new Set(current); if (on) next.add(id); else next.delete(id); return next; });
  return <Dialog open onOpenChange={(open) => { if (!open && !busy) onClose(); }}>
    <DialogContent className="sm:max-w-2xl">
      <DialogHeader><DialogTitle>Add from production orders</DialogTitle>
        <DialogDescription>Approved orders for your department's products that are still outstanding. Each product becomes a line with the customer as market type and the batches worked out from the packs still to make; a small remainder is suggested as a half batch.</DialogDescription></DialogHeader>
      <form noValidate className="flex min-h-0 min-w-0 flex-1 flex-col gap-4" onSubmit={(event) => { event.preventDefault(); event.stopPropagation(); void add(); }}>
        <DialogBody className="space-y-2">
          {query.isLoading ? <Skeleton className="h-32 w-full" /> : query.error ? <p role="alert" className="text-sm text-destructive">{apiErrorMessage(query.error)}</p>
            : !parsed.success ? <p role="alert" className="text-sm text-destructive">The server returned production orders the app could not read.</p>
            : orders.length === 0 ? <p className="text-sm text-muted-foreground">No approved production order is waiting to be made.</p>
            : <ul className="space-y-2">{orders.map((order) => <li key={order.id} className="rounded-md border p-3">
              <label className="flex items-start gap-3">
                <Checkbox checked={chosen.has(order.id)} onCheckedChange={(value) => toggle(order.id, value === true)} aria-label={`Plan ${order.code}`} />
                <span className="min-w-0 flex-1 space-y-1 text-sm">
                  <span className="block font-medium">{order.code} · {order.customer?.label ?? "No customer"}{order.promised ? <span className="font-normal text-muted-foreground"> · due {formatDate(order.promised)}</span> : null}</span>
                  {order.lines.map((line) => <span key={`${line.productId}-${line.packingId}`} className="block text-xs text-muted-foreground">{line.productName} · {line.packingName} · {line.packs.toLocaleString()} packs to make{line.packs < line.ordered ? ` of ${line.ordered.toLocaleString()} ordered` : ""}</span>)}
                </span>
              </label>
            </li>)}</ul>}
          {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
        </DialogBody>
        <DialogFooter><Button type="button" variant="outline" disabled={busy} onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={busy || chosen.size === 0}>{busy ? <><Spinner />Working out batches…</> : "Add to schedule"}</Button></DialogFooter>
      </form>
    </DialogContent>
  </Dialog>;
}

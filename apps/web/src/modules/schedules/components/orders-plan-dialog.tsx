import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { departmentOrderRowsSchema, departmentOrderSchema, useGetApiV1DepartmentProductionOrdersQuery, useLazyGetApiV1DepartmentProductionOrdersByIdQuery, type DepartmentOrderRow } from "@/modules/department-orders/public";
import { usePermissionAction } from "@/shared/auth/use-permission-action";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDate } from "@/shared/format/dates";
import { Skeleton } from "@/shared/skeleton/skeleton";
import { usePostApiV1ProductionScheduleBatchPlanMutation } from "../api/schedule-api";
import { readBatchPlan } from "../lib/batch-plan";
import { combineDemands, orderScheduleLines, plannableDemands, type PlannableDemand } from "../lib/order-lines";
import { audit, schedulePermissions } from "../lib/schedule-access";
import type { ScheduleLineValues } from "../schemas/schedule-schema";

function OrderChoice({ order, added, checked, onChange }: { order: DepartmentOrderRow; added: boolean; checked: boolean; onChange: (on: boolean) => void }) {
  return <li className="rounded-md border p-3"><label className="flex items-start gap-3">
    <Checkbox checked={checked} onCheckedChange={(value) => onChange(value === true)} aria-label={`Plan ${order.code}`} />
    <span className="min-w-0 flex-1 space-y-1 text-sm">
      <span className="block font-medium">{order.code} <span className="font-normal text-muted-foreground">· {order.department.name} · raised {formatDate(order.createdAt) ?? "–"}</span></span>
      <span className="block text-xs text-muted-foreground">{order.products} {order.products === 1 ? "product" : "products"} for {order.customers} {order.customers === 1 ? "customer" : "customers"} · {order.remaining.toLocaleString()} of {order.ordered.toLocaleString()} packs still to make</span>
      {added ? <span className="block text-xs font-medium text-amber-700 dark:text-amber-400">Already added to this schedule. Adding it again counts its packs twice.</span> : null}
    </span>
  </label></li>;
}

/**
 * Production picks its department's production orders. What the orders still need of one product, packing style and customer is added up and becomes
 * one schedule line, with the customer as its market and the batches the server works out for the total. The planner reviews them before saving.
 */
export function OrdersPlanDialog({ current, added, onAdd, onClose }: { current: () => readonly ScheduleLineValues[]; added: readonly string[]; onAdd: (lines: ScheduleLineValues[], problems: string[], orderIds: string[]) => void; onClose: () => void }) {
  // The server keeps a production department's user to their own department's orders.
  const query = useGetApiV1DepartmentProductionOrdersQuery({ ...audit, page: 1, pageSize: 100, fulfilled: false });
  const [read, reading] = useLazyGetApiV1DepartmentProductionOrdersByIdQuery();
  const [plan, mutation] = usePostApiV1ProductionScheduleBatchPlanMutation();
  const permission = usePermissionAction(schedulePermissions.create);
  const parsed = useMemo(() => departmentOrderRowsSchema.safeParse(query.data?.data ?? []), [query.data]);
  const orders = useMemo(() => parsed.success ? parsed.data.filter((order) => order.remaining > 0) : [], [parsed]);
  const [chosen, setChosen] = useState<ReadonlySet<string>>(new Set());
  const [message, setMessage] = useState("");
  const busy = mutation.isLoading || reading.isFetching;

  const add = async () => {
    setMessage("");
    const picked = orders.filter((order) => chosen.has(order.id));
    if (picked.length === 0) { setMessage("Choose at least one production order."); return; }
    const found: PlannableDemand[] = [];
    for (const order of picked) {
      const answer = await read({ ...audit, id: order.id }, true);
      const detail = departmentOrderSchema.safeParse(answer.data ?? null);
      if (answer.error || !detail.success) { setMessage(answer.error ? apiErrorMessage(answer.error) : `The server returned ${order.code} in a form the app could not read.`); return; }
      found.push(...plannableDemands(detail.data));
    }
    const demands = combineDemands(found, current());
    if (demands.length === 0) { setMessage("Nothing on the chosen orders is approved and still to make."); return; }
    const denied = permission.check();
    if (denied) { setMessage(denied); return; }
    const requested = demands.map((demand) => ({ productId: demand.productId, productPackingId: demand.packingId, packs: demand.packs }));
    const answer = await plan({ ...audit, domainEntitiesProductionSchedulesScheduleBatchPlanRequest: { lines: requested } });
    if ("error" in answer) { setMessage(apiErrorMessage(answer.error)); return; }
    const { lines, problems } = orderScheduleLines(demands, requested.map((_line, index) => readBatchPlan(answer.data?.[index])));
    onAdd(lines, problems, picked.map((order) => order.id));
    onClose();
  };

  const toggle = (id: string, on: boolean) => setChosen((current) => { const next = new Set(current); if (on) next.add(id); else next.delete(id); return next; });
  return <Dialog open onOpenChange={(open) => { if (!open && !busy) onClose(); }}>
    <DialogContent className="sm:max-w-2xl">
      <DialogHeader><DialogTitle>Add from production orders</DialogTitle>
        <DialogDescription>Your department's production orders with something still to make. Orders for the same product, packing style and customer are added together on one line, with the customer as market type and the batches worked out from the total packs still to make; a small remainder is suggested as a half batch.</DialogDescription></DialogHeader>
      <form noValidate className="flex min-h-0 min-w-0 flex-1 flex-col gap-4" onSubmit={(event) => { event.preventDefault(); event.stopPropagation(); void add(); }}>
        <DialogBody className="space-y-2">
          {query.isLoading ? <Skeleton className="h-32 w-full" /> : query.error ? <p role="alert" className="text-sm text-destructive">{apiErrorMessage(query.error)}</p>
            : !parsed.success ? <p role="alert" className="text-sm text-destructive">The server returned production orders the app could not read.</p>
            : orders.length === 0 ? <p className="text-sm text-muted-foreground">No production order is waiting to be made.</p>
            : <ul className="space-y-2">{orders.map((order) => <OrderChoice key={order.id} order={order} added={added.includes(order.id)} checked={chosen.has(order.id)} onChange={(on) => toggle(order.id, on)} />)}</ul>}
          {message ? <p role="alert" className="text-sm text-destructive">{message}</p> : null}
        </DialogBody>
        <DialogFooter><Button type="button" variant="outline" disabled={busy} onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={busy || chosen.size === 0}>{busy ? <><Spinner />Working out batches…</> : "Add to schedule"}</Button></DialogFooter>
      </form>
    </DialogContent>
  </Dialog>;
}

import { useState } from "react";
import { ClipboardList, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAccess } from "@/shared/auth/use-access";
import type { ScheduleLinesState } from "../hooks/use-schedule-lines";
import { schedulePermissions } from "../lib/schedule-access";
import { OrdersPlanDialog } from "./orders-plan-dialog";
import { ScheduleLine } from "./schedule-line";

/**
 * The product lines of a schedule: add, remove, and fill in each one. When planning a new schedule, lines can also
 * come from customer production orders, and a line's batches can be worked out from the packs needed.
 */
export function ScheduleLinesEditor({ lines, title = "Products", planning = false }: { lines: ScheduleLinesState; title?: string; planning?: boolean }) {
  const { form, options, fields } = lines;
  const { has } = useAccess();
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [problems, setProblems] = useState<string[]>([]);
  const [added, setAdded] = useState<string[]>([]);
  const canPlan = planning && has(schedulePermissions.create);
  const fromOrders = canPlan && has(schedulePermissions.viewOrders);
  const listError = form.formState.errors.products?.root?.message ?? form.formState.errors.products?.message;
  return <section className="space-y-3 rounded-lg border bg-card p-4">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div><h2 className="text-sm font-semibold">{title}</h2><p className="text-xs text-muted-foreground">Each batch becomes its own entry on the schedule. Full batches of one product, packing style and market share a line; a half batch has its own.</p></div>
      <div className="flex flex-wrap gap-2">
        {fromOrders ? <Button type="button" size="sm" variant="outline" onClick={() => setOrdersOpen(true)}><ClipboardList />Add from production orders</Button> : null}
        <Button type="button" size="sm" variant="outline" onClick={lines.add}><Plus />Add product</Button>
      </div>
    </div>
    {options.marketsUnavailable ? <p className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">Market types could not be loaded; your account may not be allowed to view customers. The field is optional.
      <Button type="button" size="xs" variant="ghost" onClick={options.retryMarkets}>Retry</Button></p> : null}
    {problems.length ? <div role="alert" className="space-y-1 rounded-md border border-amber-500/40 bg-amber-500/5 p-3 text-xs">
      <p className="font-medium">Check the batches of these lines; they were set to one full batch:</p>{problems.map((problem) => <p key={problem}>{problem}</p>)}</div> : null}
    <ul className="space-y-2">{fields.fields.map((field, index) => <ScheduleLine key={field.id} form={form} index={index} options={options} planning={canPlan} onAddLines={lines.addPlanned}
      onRemove={fields.fields.length > 1 ? () => fields.remove(index) : null} />)}</ul>
    {listError ? <p role="alert" className="text-sm text-destructive">{listError}</p> : null}
    {ordersOpen ? <OrdersPlanDialog onClose={() => setOrdersOpen(false)} current={() => form.getValues("products")} added={added}
      onAdd={(planned, found, orderIds) => { lines.addFromOrders(planned); setProblems(found); setAdded((earlier) => [...earlier, ...orderIds]); }} /> : null}
  </section>;
}

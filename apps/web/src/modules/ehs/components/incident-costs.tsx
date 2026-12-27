import { useMemo, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmActionDialog } from "@/shared/actions/confirm-action-dialog";
import { TableMenu, TableMenuHeader } from "@/shared/actions/table-menu";
import { useAccess } from "@/shared/auth/use-access";
import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { reportAudit, useRemoveCostMutation } from "../api/report-api";
import { useIncidentCosts } from "../hooks/use-incident-costs";
import { showDay } from "../lib/actions";
import { rateTimesQuantity, showMoney } from "../lib/costs";
import { costKeys, inProgress } from "../lib/reports";
import type { IncidentCost } from "../schemas/cost-schema";
import type { Report } from "../schemas/report-schema";
import { CostDialog } from "./cost-dialog";

const column = dataTableColumns<IncidentCost>();
const facts = [
  column.accessor("title", { header: "Cost", cell: ({ row: { original: cost } }) => <span className="block min-w-0 break-words"><span className="font-medium">{cost.title}</span><span className="block text-muted-foreground">{cost.type.name} · {showDay(cost.date)}</span>{cost.notes ? <span className="block whitespace-pre-wrap text-muted-foreground">{cost.notes}</span> : null}{cost.action ? <span className="block text-muted-foreground">For action {cost.action}</span> : null}</span> }),
  column.accessor("total", { header: "Total", size: 170, cell: ({ row }) => <span className="tabular-nums"><span className="block font-medium">{showMoney(row.original.total, row.original.currency)}</span><span className="block text-muted-foreground">{rateTimesQuantity(row.original)}</span></span> }),
];

/** What an incident cost, for people who may see it. The others are told that, so an empty step is never mistaken for "no costs". */
export function IncidentCostsPanel({ report }: { report: Report }) {
  const { has } = useAccess();
  const { allowed, query, costs } = useIncidentCosts(report);
  const [remove] = useRemoveCostMutation();
  const [dialog, setDialog] = useState<{ cost: IncidentCost | null } | null>(null), [removing, setRemoving] = useState<{ cost: IncidentCost; version: number } | null>(null);
  const open = report.status === inProgress, mayAct = open && (has(costKeys.edit) || has(costKeys.remove));
  const columns = useMemo(() => column.columns([...facts, ...(mayAct ? [column.display({ id: "actions", header: TableMenuHeader, size: 48, enableSorting: false, cell: ({ row: { original: cost } }) => <TableMenu label={`Actions for ${cost.title}`} items={[
    { id: "edit", label: "Edit", icon: Pencil, require: costKeys.edit, onSelect: () => setDialog({ cost }) },
    { id: "remove", label: "Remove", icon: Trash2, destructive: true, require: costKeys.remove, onSelect: () => setRemoving({ cost, version: report.version }) }]} /> })] : [])]), [mayAct, report.version]);
  if (!allowed) return <p role="status" className="text-sm text-muted-foreground">What this incident cost is shown only to people who may see incident costs.</p>;
  const error = query.error ? apiErrorMessage(query.error) : query.data && !costs ? "The server returned costs this app could not read." : null;
  return <section className="space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-2"><p className="min-w-0 flex-1 text-sm text-muted-foreground">These costs are a part of the incident only. Nothing is posted to finance.</p>
      {open && has(costKeys.add) ? <Button type="button" size="sm" variant="outline" disabled={!costs} onClick={() => setDialog({ cost: null })}><Plus />Add cost</Button> : null}</div>
    <ClientDataTable label="Costs" rows={costs?.costs ?? null} columns={columns} getRowId={(cost) => cost.id} loading={query.isLoading} refreshing={query.isFetching && !query.isLoading} error={error} onRetry={() => void query.refetch()} emptyTitle="No costs are recorded yet" />
    {costs?.totals.length ? <dl aria-label="Totals" className="flex flex-wrap justify-end gap-x-6 gap-y-1 text-sm">{costs.totals.map(({ currency, total }) => <div key={currency.id} className="flex gap-2"><dt className="text-muted-foreground">Total in {currency.name}</dt><dd className="font-semibold tabular-nums">{showMoney(total, currency)}</dd></div>)}</dl> : null}
    {dialog ? <CostDialog report={report} cost={dialog.cost} onClose={() => setDialog(null)} /> : null}
    {removing ? <ConfirmActionDialog title="Remove cost" description={`Remove "${removing.cost.title}" from ${report.number}? The history keeps that it was there.`} confirmLabel="Remove" busyLabel="Removing…" require={{ kind: "all", permissions: [costKeys.view, costKeys.remove] }} onClose={() => setRemoving(null)}
      onConfirm={async () => { const result = await remove({ ...reportAudit, id: report.id, costId: removing.cost.id, version: removing.version }); if ("error" in result) return apiErrorMessage(result.error); toast.success("Cost removed"); return null; }} /> : null}
  </section>;
}

import { useMemo, type ReactNode } from "react";
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import { compareReportCells } from "@/shared/reports/report-quantity";
import { reportQuantity } from "@/shared/reports/report-data";
import { allGroups, amountText, costText, daysText, expiryText, groupName, isExpired, kindName, money, noEstimate, placeText, quantityText } from "../lib/expiry-risk";
import type { HeldRow, RiskRow, RiskStock, RiskTotal } from "../schemas/expiry-risk";

const right = (main: ReactNode, below?: ReactNode) => <div className="text-right tabular-nums">{main}{below ? <div className="text-muted-foreground">{below}</div> : null}</div>;
const words = (text: string) => <div className="text-right text-muted-foreground">{text}</div>;
const head = (text: string) => () => <span className="block text-right">{text}</span>;

/** The value and what is at risk in each group. Quantities are in many units, so they are never added up. */
export function RiskTotals({ groups, currency }: { groups: readonly RiskTotal[]; currency: string }) {
  const line = (name: string, total: Omit<RiskTotal, "group">) => <TableRow key={name}><TableCell className="font-medium">{name}</TableCell>
    <TableCell className="text-right tabular-nums">{total.batches}</TableCell><TableCell className="text-right tabular-nums">{amountText(total.value)}</TableCell><TableCell className="text-right tabular-nums">{total.notCosted || "–"}</TableCell>
    <TableCell className="text-right font-medium tabular-nums">{amountText(total.leftValue)}</TableCell><TableCell className="text-right tabular-nums">{total.notEstimated || "–"}</TableCell></TableRow>;
  return <div className="rounded-lg border bg-card"><Table aria-label="Totals"><TableHeader><TableRow><TableHead>Expires</TableHead><TableHead className="text-right">Batches</TableHead><TableHead className="text-right">Value ({currency})</TableHead>
    <TableHead className="text-right">Without cost</TableHead><TableHead className="text-right">Value at risk ({currency})</TableHead><TableHead className="text-right">Without estimate</TableHead></TableRow></TableHeader>
    <TableBody>{groups.map((group) => line(groupName(group.group), group))}</TableBody><TableFooter>{line("All", allGroups(groups))}</TableFooter></Table></div>;
}

function stockColumns<T extends RiskStock>(currency: string) {
  const column = dataTableColumns<T>();
  return [
    column.accessor((row) => row.name ?? "", { id: "item", header: "Item, batch and store", size: 230, cell: ({ row: { original: row } }) => <div className="min-w-0 break-words"><div className="font-medium">{row.name ?? "Unnamed"}</div>
      <div className="text-muted-foreground">{[kindName(row.kind), row.code, row.packingStyle].filter(Boolean).join(" · ")}</div><div>Batch {row.batchNumber ?? "–"}</div>
      <div className="text-muted-foreground">{[placeText(row), row.departmentName].filter(Boolean).join(" · ")}</div></div> }),
    column.accessor((row) => row.daysLeft ?? Number.MAX_SAFE_INTEGER, { id: "expiry", header: "Expires", size: 90, cell: ({ row: { original: row } }) => <div><span className={isExpired(row) ? "font-medium text-destructive" : undefined}>{expiryText(row)}</span>
      {row.retest ? <div className="text-muted-foreground">Retest date</div> : null}<div className="text-muted-foreground">{daysText(row.daysLeft)}</div></div> }),
    column.accessor((row) => row.quantity, { id: "quantity", header: head("Quantity"), size: 95, sortFn: (a, b) => compareReportCells(reportQuantity(a.original.quantity, a.original.unit), reportQuantity(b.original.quantity, b.original.unit)),
      cell: ({ row: { original: row } }) => right(quantityText(row.quantity, row.unit)) }),
    column.accessor((row) => row.value ?? -1, { id: "value", header: head(`Value (${currency})`), size: 115, cell: ({ row: { original: row } }) => row.value === null ? words(row.notCosted ?? "No cost") : right(money(row.value), costText(row)) }),
  ];
}

export function RiskBatches({ rows, currency }: { rows: readonly RiskRow[]; currency: string }) {
  const columns = useMemo(() => {
    const column = dataTableColumns<RiskRow>();
    return [...stockColumns<RiskRow>(currency),
      column.accessor((row) => row.usePer30Days ?? -1, { id: "use", header: head("Use per 30 days"), size: 90, sortFn: (a, b) => compareReportCells(reportQuantity(a.original.usePer30Days, a.original.unit), reportQuantity(b.original.usePer30Days, b.original.unit)),
        cell: ({ row: { original: row } }) => row.usePer30Days === null ? words("–") : right(quantityText(row.usePer30Days, row.unit)) }),
      column.accessor((row) => row.leftQuantity ?? -1, { id: "left", header: head("Left at expiry"), size: 105, sortFn: (a, b) => compareReportCells(reportQuantity(a.original.leftQuantity, a.original.unit), reportQuantity(b.original.leftQuantity, b.original.unit)),
        cell: ({ row: { original: row } }) => { const reason = noEstimate(row); return reason ? words(reason) : right(row.leftQuantity === 0 ? "Nothing" : quantityText(row.leftQuantity, row.unit)); } }),
      column.accessor((row) => row.leftValue ?? -1, { id: "risk", header: head(`Value at risk (${currency})`), size: 100, cell: ({ row: { original: row } }) => row.leftValue === null ? words("–") : <div className="text-right font-medium tabular-nums">{money(row.leftValue)}</div> }),
    ];
  }, [currency]);
  return <ClientDataTable label="Batches" columns={columns} rows={rows} getRowId={(row) => `${row.batchId}:${row.warehouseId}:${row.issuedToProduction}:${row.packingStyle}:${row.unit}`} initialPageSize={30} maxHeight="34rem"
    emptyTitle="No stock expires in this time" emptyDescription="No released stock matches these filters." />;
}

export function HeldBatches({ rows, currency }: { rows: readonly HeldRow[]; currency: string }) {
  const columns = useMemo(() => [...stockColumns<HeldRow>(currency), dataTableColumns<HeldRow>().accessor((row) => row.reason ?? "", { id: "reason", header: "Why", size: 180 })], [currency]);
  return <ClientDataTable label="Cannot be used now" columns={columns} rows={rows} getRowId={(row) => `${row.batchId}:${row.warehouseId}:${row.issuedToProduction}:${row.packingStyle}:${row.unit}:${row.reason}`} initialPageSize={10} maxHeight="24rem" emptyTitle="Nothing" />;
}

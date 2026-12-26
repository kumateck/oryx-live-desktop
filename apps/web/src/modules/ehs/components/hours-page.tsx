import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Pencil, Plus } from "lucide-react";
import { useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { TableMenu, TableMenuHeader } from "@/shared/actions/table-menu";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { hoursAudit, useHoursQuery } from "../api/hours-api";
import { hoursKeys, missingHours, monthName, workerNames } from "../lib/hours";
import { hoursYearSchema, type HoursLine } from "../schemas/hours-schema";
import { EhsHeader } from "./ehs-header";
import { HoursDialog } from "./hours-dialog";

const column = dataTableColumns<HoursLine>();
const getRowId = (row: HoursLine) => `${row.month}:${row.siteId}:${row.workers}`;

/** The hours worked, month by month. Without them the KPI reports cannot give injury rates. */
export function HoursPage() {
  const [params, setParams] = useSearchParams(), current = new Date().getFullYear(), asked = Number(params.get("year"));
  const year = Number.isInteger(asked) && asked >= 2000 && asked <= current ? asked : current;
  const query = useHoursQuery({ ...hoursAudit, year });
  const [open, setOpen] = useState<{ line: HoursLine | null } | null>(null);
  const parsed = useMemo(() => query.currentData ? hoursYearSchema.safeParse(query.currentData) : null, [query.currentData]);
  const data = parsed?.success ? parsed.data : null;
  const error = query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned hours this app could not read." : null;
  const missing = data ? missingHours(year, data.hours, data.sites) : [];
  const columns = useMemo(() => column.columns([
    column.accessor("month", { header: "Month", size: 170, cell: ({ row }) => <span className="font-medium">{monthName(row.original.year, row.original.month)}</span> }),
    column.accessor("site", { header: "Site" }),
    column.accessor((row) => workerNames[row.workers], { id: "workers", header: "Who", size: 130 }),
    column.accessor("people", { header: "People", size: 110, cell: ({ row }) => row.original.people.toLocaleString("en-GB") }),
    column.accessor("hours", { header: "Hours", size: 130, cell: ({ row }) => row.original.hours.toLocaleString("en-GB") }),
    column.accessor((row) => row.note ?? "", { id: "note", header: "Note", cell: ({ row }) => <span className="break-words">{row.original.note ?? "–"}</span> }),
    column.display({ id: "actions", header: TableMenuHeader, size: 48, enableSorting: false, cell: ({ row }) => <TableMenu label={`Actions for ${monthName(row.original.year, row.original.month)}, ${row.original.site}, ${workerNames[row.original.workers]}`}
      items={[{ id: "edit", label: "Edit", icon: Pencil, require: hoursKeys.record, onSelect: () => setOpen({ line: row.original }) }]} /> }),
  ]), []);
  const go = (next: number) => setParams({ year: String(next) }, { replace: true });
  return <section className="page-fill">
    <EhsHeader title="Hours worked" description="Injury rates divide by these hours, so every site needs them for every month.">
      <div className="flex flex-wrap items-center gap-2">
        <div role="group" aria-label="Year" className="flex items-center gap-1"><Button type="button" size="icon-sm" variant="outline" aria-label="Year before" disabled={year <= 2000} onClick={() => go(year - 1)}><ChevronLeft /></Button><span className="w-12 text-center text-sm font-medium">{year}</span>
          <Button type="button" size="icon-sm" variant="outline" aria-label="Year after" disabled={year >= current} onClick={() => go(year + 1)}><ChevronRight /></Button></div>
        <PermissionGuard require={hoursKeys.record}><Button type="button" size="sm" disabled={!data} onClick={() => setOpen({ line: null })}><Plus />Record hours</Button></PermissionGuard>
      </div></EhsHeader>
    {missing.length ? <details className="rounded-lg border p-3 text-sm"><summary className="cursor-pointer">Hours of employees are missing for {missing.length} {missing.length === 1 ? "month" : "months"}. Injury rates need them.</summary>
      <ul className="mt-2 space-y-1 text-muted-foreground">{missing.map((item) => <li key={item.month}>{monthName(year, item.month)}: {item.sites.join(", ")}</li>)}</ul></details> : null}
    <ClientDataTable label="Hours worked" rows={data?.hours ?? null} columns={columns} getRowId={getRowId} loading={query.isFetching && !query.currentData} refreshing={query.isFetching && Boolean(query.currentData)} error={error} onRetry={() => void query.refetch()} emptyTitle={`No hours recorded for ${year}`} />
    {open && data ? <HoursDialog year={data} line={open.line} onClose={() => setOpen(null)} /> : null}
  </section>;
}

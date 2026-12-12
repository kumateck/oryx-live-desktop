import { useMemo, useState } from "react";
import { ArrowLeftRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TableMenu, TableMenuHeader } from "@/shared/actions";
import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { PageHeader } from "@/shared/navigation/page-header";
import { SwapRule } from "@/shared/shifts/roster-api";
import { myShiftsSchema, ownShiftPermissions, shiftDay, shiftHoursText, swapApi, type MyShift } from "@/shared/shifts/swap-api";
import { MySwaps } from "./my-swaps";
import { RequestSwapDialog } from "./request-swap-dialog";

const column = dataTableColumns<MyShift>();
const none: MyShift[] = [];
const today = () => { const now = new Date(); return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`; };
/** The last eight weeks, ending yesterday. */
function pastPeriod(now = new Date()) {
  const day = (back: number) => new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate() - back)).toISOString();
  return { from: day(56), to: day(1) };
}

/** The signed-in person's own published shifts and swaps. The server decides whose they are. */
export function MyShiftsPage() {
  const [past, setPast] = useState(false);
  const [asking, setAsking] = useState<MyShift | null>(null);
  const period = useMemo(() => past ? pastPeriod() : {}, [past]);
  const query = swapApi.useMyShiftsQuery(period);
  const parsed = useMemo(() => query.currentData ? myShiftsSchema.safeParse(query.currentData) : null, [query.currentData]);
  const mine = parsed?.success ? parsed.data : null;
  const maySwap = !past && mine?.swaps === SwapRule.StaffAsk;
  const columns = useMemo(() => column.columns([
    column.accessor("scheduleDate", { header: "Day", size: 145, cell: ({ row }) => <span className="font-medium">{shiftDay(row.original.scheduleDate)}</span> }),
    column.accessor("shiftName", { header: "Shift", size: 120 }),
    column.accessor((row) => shiftHoursText(row.startTime, row.endTime), { id: "hours", header: "Hours", size: 180 }),
    column.accessor((row) => row.categoryName ?? "", { id: "category", header: "Work", size: 150 }),
    column.accessor((row) => row.scheduleName ?? "", { id: "schedule", header: "Roster", cell: ({ row }) => <span className="flex flex-wrap items-center gap-2 break-words">{row.original.scheduleName ?? "–"}{row.original.swapPending ? <Badge variant="secondary">Swap waiting</Badge> : null}</span> }),
    column.display({ id: "actions", size: 56, enableHiding: false, header: () => <TableMenuHeader />, cell: ({ row }) => <TableMenu label={`Actions for ${shiftDay(row.original.scheduleDate)}`}
      items={maySwap && row.original.scheduleDate.slice(0, 10) >= today() ? [{ id: "swap", label: "Ask to swap", icon: ArrowLeftRight, require: ownShiftPermissions.swap, onSelect: () => setAsking(row.original),
        ...(row.original.swapPending ? { disabled: true, disabledReason: "A swap is already waiting on this shift" } : {}) }] : []} /> }),
  ]), [maySwap]);
  return <section className="page-fill">
    <PageHeader title="My shifts" crumbs={[{ label: "My shifts" }]} actions={<div role="group" aria-label="Period" className="flex gap-1">
      <Button size="sm" variant={past ? "ghost" : "secondary"} aria-pressed={!past} onClick={() => setPast(false)}>Coming up</Button>
      <Button size="sm" variant={past ? "secondary" : "ghost"} aria-pressed={past} onClick={() => setPast(true)}>Last 8 weeks</Button></div>} />
    {mine && !mine.isEmployee ? <p role="status">Your login is not linked to an active employee record, so there are no shifts to show. Ask HR to link it.</p> : <>
      {mine?.employeeId ? <MySwaps employeeId={mine.employeeId} /> : null}
      <ClientDataTable label="My shifts" columns={columns} rows={mine?.shifts ?? none} getRowId={(row) => row.id} loading={query.isLoading || (!query.currentData && query.isFetching)} refreshing={query.isFetching && Boolean(query.currentData)}
        error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned shifts the app could not read." : null} onRetry={() => { void query.refetch(); }}
        emptyTitle={past ? "No shifts in this period" : "No shifts coming up"} emptyDescription={past ? "Your earlier shifts appear here." : "Your shifts appear here as soon as your roster is published."} /></>}
    {asking ? <RequestSwapDialog shift={asking} onClose={() => setAsking(null)} /> : null}
  </section>;
}

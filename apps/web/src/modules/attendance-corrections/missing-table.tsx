import { useMemo } from "react";
import { ClockPlus } from "lucide-react";
import { attendanceAnalysisApi } from "@/modules/reports/api/attendance-analysis";
import type { AttendanceDay } from "@/modules/reports/schemas/attendance-analysis";
import { TableMenu, TableMenuHeader } from "@/shared/actions";
import { ClockState, correctionPermissions, type CorrectionPeriod } from "@/shared/attendance/corrections-api";
import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { writtenDay } from "@/shared/hr/hr-records";
import type { CorrectionStart } from "./correction-dialog";
import { siteDay, siteTimeText } from "./site-time";

/** One line for each missing time, so each is completed on its own. */
export interface MissingTime { id: string; day: AttendanceDay; state: ClockState }
export function missingTimes(days: readonly AttendanceDay[]): MissingTime[] {
  return days.flatMap((day) => [...(day.missingClockIn ? [ClockState.In] : []), ...(day.missingClockOut ? [ClockState.Out] : [])]
    .map((state) => ({ id: `${day.employeeId ?? day.staffNumber ?? ""}|${day.date}|${day.plannedStart ?? ""}|${day.clockIn ?? ""}|${day.clockOut ?? ""}|${state}`, day, state })));
}
/** A shift that ends the next morning is clocked out on that day. */
export function startOf({ day, state }: MissingTime): CorrectionStart | null {
  const date = writtenDay((state === ClockState.Out ? day.plannedEnd : day.plannedStart) ?? day.date);
  return day.employeeId && date ? { employeeId: day.employeeId, name: day.staffName ?? day.staffNumber ?? "this employee", date, state } : null;
}

const column = dataTableColumns<MissingTime>();
const time = (value: string | null | undefined) => value ? siteTimeText(value) : "–";
const columnsFor = (enter: (start: CorrectionStart) => void) => column.columns([
  column.accessor((row) => row.day.staffName ?? "", { id: "name", header: "Employee", cell: ({ row: { original: { day } } }) => <span className="break-words"><span className="font-medium">{day.staffName}</span><span className="block text-muted-foreground">{[day.staffNumber, day.department].filter(Boolean).join(" · ")}</span></span> }),
  column.accessor((row) => row.day.date, { id: "date", header: "Day", size: 120, cell: ({ row }) => siteDay(row.original.day.date) }),
  column.accessor((row) => row.state === ClockState.In ? "Clock-in" : "Clock-out", { id: "missing", header: "Missing", size: 100 }),
  column.accessor((row) => row.day.shiftName ?? "No shift planned", { id: "shift", header: "Shift", size: 150 }),
  column.accessor((row) => (row.state === ClockState.In ? row.day.plannedStart : row.day.plannedEnd) ?? "", { id: "planned", header: "Planned time", size: 170, cell: ({ row: { original: { day, state } } }) => time(state === ClockState.In ? day.plannedStart : day.plannedEnd) }),
  column.accessor((row) => row.day.clockIn ?? row.day.clockOut ?? "", { id: "recorded", header: "Recorded time", size: 170, cell: ({ row: { original: { day, state } } }) => time(state === ClockState.In ? day.clockOut : day.clockIn) }),
  column.display({ id: "actions", size: 56, enableHiding: false, header: () => <TableMenuHeader />, cell: ({ row }) => {
    const start = startOf(row.original);
    return start ? <TableMenu label={`Actions for ${start.name}`} items={[{ id: "enter", label: "Enter the time", icon: ClockPlus, require: correctionPermissions.create, onSelect: () => enter(start) }]} /> : null;
  } }),
]);

/** Clock-ins and clock-outs the attendance system does not have, from the exceptions report. */
export function MissingTable({ period, search, onEnter }: { period: CorrectionPeriod; search: string; onEnter: (start: CorrectionStart) => void }) {
  const query = attendanceAnalysisApi.useReadAttendanceExceptionsQuery(period);
  const rows = useMemo(() => {
    const text = search.trim().toLowerCase();
    return missingTimes(query.currentData?.missingPunches ?? []).filter(({ day }) => !text || `${day.staffName ?? ""} ${day.staffNumber ?? ""} ${day.department ?? ""}`.toLowerCase().includes(text));
  }, [query.currentData, search]);
  const columns = useMemo(() => columnsFor(onEnter), [onEnter]);
  return <ClientDataTable label="Missing clock-ins and clock-outs" columns={columns} rows={rows} getRowId={(row) => row.id} loading={query.isLoading} refreshing={query.isFetching && !query.isLoading}
    error={query.error ? apiErrorMessage(query.error) : null} onRetry={() => { void query.refetch(); }} emptyTitle="Nothing is missing" emptyDescription="Every clock-in in this period has its clock-out, or the days were not uploaded yet." />;
}

import { useMemo, useState } from "react";
import { Undo2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { ReasonDialog, TableMenu, TableMenuHeader } from "@/shared/actions";
import { attendanceCorrectionsApi, clockStates, correctionPermissions as keys, correctionsSchema, type Correction, type CorrectionPeriod } from "@/shared/attendance/corrections-api";
import { ClientDataTable, dataTableColumns } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDateTime } from "@/shared/format/dates";
import { siteTimeText } from "./site-time";

const column = dataTableColumns<Correction>();
const columnsFor = (withdraw: (row: Correction) => void) => column.columns([
  column.accessor("staffName", { header: "Employee", cell: ({ row }) => <span className="break-words"><span className="font-medium">{row.original.staffName}</span><span className="block text-muted-foreground">{[row.original.staffNumber, row.original.department].filter(Boolean).join(" · ")}</span></span> }),
  column.accessor("timeStamp", { header: "Time entered", size: 170, cell: ({ row }) => siteTimeText(row.original.timeStamp) }),
  column.accessor((row) => clockStates[row.workState], { id: "state", header: "For", size: 100 }),
  column.accessor((row) => row.reason ?? "", { id: "reason", header: "Reason", enableSorting: false, cell: ({ row }) => <span className="break-words">{row.original.reason}</span> }),
  column.accessor((row) => row.enteredBy ?? "", { id: "by", header: "Entered by", size: 180, cell: ({ row }) => <span className="break-words">{row.original.enteredBy ?? "–"}<span className="block text-muted-foreground">{formatDateTime(row.original.enteredAt)}</span></span> }),
  column.accessor((row) => row.withdrawnAt ? "Withdrawn" : "Counts", { id: "status", header: "Status", size: 200, cell: ({ row }) => row.original.withdrawnAt
    ? <span className="break-words"><Badge variant="outline">Withdrawn</Badge><span className="block text-muted-foreground">{[row.original.withdrawnBy, row.original.withdrawnReason].filter(Boolean).join(": ")}</span></span> : <Badge variant="secondary">Counts</Badge> }),
  column.display({ id: "actions", size: 56, enableHiding: false, header: () => <TableMenuHeader />, cell: ({ row }) => row.original.withdrawnAt ? null : <TableMenu label={`Actions for ${row.original.staffName}`}
    items={[{ id: "withdraw", label: "Withdraw", icon: Undo2, require: keys.withdraw, onSelect: () => withdraw(row.original) }]} /> }),
]);

/** Every time HR entered in the period, with those withdrawn. */
export function CorrectionsTable({ period, search }: { period: CorrectionPeriod; search: string }) {
  const [chosen, setChosen] = useState<Correction | null>(null);
  const [withdraw] = attendanceCorrectionsApi.useWithdrawAttendanceCorrectionMutation();
  const query = attendanceCorrectionsApi.useAttendanceCorrectionsQuery(period);
  const parsed = useMemo(() => query.currentData ? correctionsSchema.safeParse(query.currentData) : null, [query.currentData]);
  const rows = useMemo(() => {
    const text = search.trim().toLowerCase();
    return (parsed?.success ? parsed.data : []).filter((row) => !text || `${row.staffName} ${row.staffNumber ?? ""} ${row.department ?? ""}`.toLowerCase().includes(text));
  }, [parsed, search]);
  const columns = useMemo(() => columnsFor(setChosen), []);
  const confirm = async (reason: string): Promise<string | null> => {
    if (!chosen) return "Choose a correction first.";
    const result = await withdraw({ id: chosen.id, reason });
    if ("error" in result) return apiErrorMessage(result.error);
    toast.success("Correction withdrawn");
    setChosen(null);
    return null;
  };
  return <><ClientDataTable label="Attendance corrections" columns={columns} rows={rows} getRowId={(row) => row.id} loading={query.isLoading} refreshing={query.isFetching && !query.isLoading}
    error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The server returned corrections the app could not read." : null} onRetry={() => { void query.refetch(); }}
    emptyTitle="No times entered by hand" emptyDescription="Change the period, the department or the search." />
    {chosen ? <ReasonDialog title="Withdraw this time" description={`${chosen.staffName}, ${clockStates[chosen.workState].toLowerCase()} on ${siteTimeText(chosen.timeStamp)}. It stops counting in the reports and stays in this list.`}
      label="Reason" confirmLabel="Withdraw" busyLabel="Withdrawing…" maxLength={500} require={keys.withdraw} onConfirm={confirm} onClose={() => setChosen(null)} /> : null}</>;
}

import { useMemo } from "react";
import { ClipboardCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { TableMenu, TableMenuHeader } from "@/shared/actions";
import type { ActionEntry } from "@/shared/actions/action-items";
import { ListDataTable, dataTableColumns } from "@/shared/datatable";
import { formatDateTime } from "@/shared/format/dates";
import { recordedRows, reconciliationStatus, reconciliationStatusLabel, type ReconciliationRow } from "../../../lib/raw-material-reconciliation";
import { recordedBoolean, recordPerson, recordQuantity } from "../../../lib/step-record-details";
import type { ReconciliationRecord } from "../../../schemas/step-records-schema";
import { ActionRecord } from "./record-layout";

const column = dataTableColumns<ReconciliationRow>();
const tones: Record<number, string> = {
  [reconciliationStatus.awaitingSupervisor]: "border-amber-500/60 text-amber-700 dark:text-amber-400",
  [reconciliationStatus.confirmed]: "border-emerald-500/60 text-emerald-700 dark:text-emerald-400",
  [reconciliationStatus.sentBack]: "border-destructive/60 text-destructive",
};
const signature = (person: ReconciliationRecord["receivedBy"], at: string | null | undefined) => [recordPerson(person), at ? formatDateTime(at) : null].filter(Boolean).join(", ");

function Progress({ row }: { row: ReconciliationRow }) {
  const { record } = row;
  if (!record) return <Badge variant="outline">{row.issued ? "Not reconciled" : "Not issued yet"}</Badge>;
  return <div className="min-w-0 space-y-0.5 whitespace-normal break-words">
    <Badge variant="outline" className={tones[record.status]}>{reconciliationStatusLabel(record.status)}</Badge>
    <p className="text-muted-foreground">Received: {signature(record.receivedBy, record.receivedAt)}</p>
    {record.supervisor ? <p className="text-muted-foreground">Supervisor: {signature(record.supervisor, record.supervisedAt)}</p> : null}
    {record.sentBackReason ? <p>Sent back because: {record.sentBackReason}</p> : null}
    {record.remarks ? <p>Remarks: {record.remarks}</p> : null}
  </div>;
}

/** The step's raw materials, one row each, with their checks and signatures. */
export function ReconciliationTable({ rows, actions }: { rows: readonly ReconciliationRow[]; actions?: ((row: ReconciliationRow) => readonly ActionEntry[]) | undefined }) {
  const columns = useMemo(() => column.columns([
    column.accessor("name", { header: "Raw material", size: 150, cell: ({ row: { original } }) => <div className="min-w-0 whitespace-normal break-words">
      <p className="font-medium">{original.name}</p>{original.code ? <p className="text-muted-foreground">{original.code}</p> : null}
      {original.issued ? <p className="tabular-nums text-muted-foreground">{recordQuantity(original.quantity, original.unit)}</p> : null}</div> }),
    column.display({ id: "received", header: "Received", size: 100, cell: ({ row: { original: { record } } }) => record ? <div className="min-w-0 whitespace-normal break-words">
      <p className="tabular-nums">{record.numberOfContainers} container{record.numberOfContainers === 1 ? "" : "s"}</p>
      <p className="text-muted-foreground">to {record.transferredTo}</p></div> : "–" }),
    column.display({ id: "checks", header: "Checks OK", size: 130, cell: ({ row: { original: { record } } }) => record ? <dl className="space-y-0.5">
      {([["Weight", record.weightCheckOk ?? null], ["Label", record.labelCheckOk], ["Documents", record.documentationCheckOk]] as const).map(([label, value]) =>
        <div key={label} className="flex justify-between gap-2"><dt className="text-muted-foreground">{label}</dt><dd className={value === false ? "font-medium text-destructive" : undefined}>{recordedBoolean(value) ?? "Not in BMR"}</dd></div>)}
    </dl> : "–" }),
    column.display({ id: "status", header: "Status", size: 155, cell: ({ row }) => <Progress row={row.original} /> }),
    ...(actions ? [column.display({ id: "actions", header: TableMenuHeader, size: 48, cell: ({ row }) => <TableMenu label={`Actions for ${row.original.name}`} items={actions(row.original)} /> })] : []),
  ]), [actions]);
  return <ListDataTable label="Raw material reconciliation" columns={columns} rows={rows} getRowId={(row) => row.key} />;
}

/** What was recorded on a step that is no longer running, sent-back records included. */
export function RawMaterialReconciliationRecord({ records }: { records: readonly ReconciliationRecord[] }) {
  const rows = useMemo(() => recordedRows(records), [records]);
  const open = records.some((record) => record.status === reconciliationStatus.awaitingSupervisor);
  return <ActionRecord icon={ClipboardCheck} title="Raw material reconciliation" status={open ? "Awaiting supervisor" : "Reconciled"} tone={open ? "waiting" : "done"} batchScoped={false}>
    <ReconciliationTable rows={rows} />
  </ActionRecord>;
}

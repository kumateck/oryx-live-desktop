import { useMemo, useState } from "react";
import { CalendarPlus, Check, FilePlus, Pencil, Settings2 } from "lucide-react";
import { useParams } from "react-router";
import { DropdownButton, type ActionEntry } from "@/shared/actions";
import { ListDataTable, dataTableColumns } from "@/shared/datatable";
import { KeyFact, KeyFacts } from "@/shared/detail/key-facts";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { formatDate } from "@/shared/format/dates";
import { writtenDay } from "@/shared/hr/hr-records";
import { RecordProblem } from "@/shared/hr/record-problem";
import { PageHeader } from "@/shared/navigation/page-header";
import { DetailPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { AttentionBadge } from "./attention";
import { ContractDialog } from "./contract-dialog";
import { contractFileSchema, contractKinds, contractPermissions as keys, contractsApi, type Contract, type ContractFile } from "@/shared/hr/contracts-api";
import { contractsRoot } from "./contracts-page";
import { ConfirmProbationDialog, ExtendProbationDialog } from "./probation-dialogs";

const list = { label: "Employment contracts", to: contractsRoot };
const working = 0;
const contractColumn = dataTableColumns<Contract>(), historyColumn = dataTableColumns<ContractFile["history"][number]>();
const contractColumns = contractColumn.columns([
  contractColumn.accessor((row) => contractKinds[row.kind] ?? "Unknown", { id: "kind", header: "Contract", size: 160 }),
  contractColumn.accessor((row) => formatDate(row.startDate) ?? "", { id: "start", header: "From", size: 120 }),
  contractColumn.accessor((row) => formatDate(row.endDate) ?? "No end date", { id: "end", header: "To", size: 120 }),
  contractColumn.accessor((row) => row.confirmedOn ? `Confirmed ${formatDate(row.confirmedOn) ?? ""}${row.confirmedBy ? ` by ${row.confirmedBy}` : ""}` : row.probationEndDate ? `Until ${formatDate(row.probationEndDate) ?? ""}` : "None", { id: "probation", header: "Probation" }),
  contractColumn.accessor((row) => row.closedOn ? `Closed ${formatDate(row.closedOn) ?? ""}` : "Current", { id: "state", header: "Status", size: 160 }),
  contractColumn.accessor((row) => row.note ?? "", { id: "note", header: "Note" }),
]);
const historyColumns = historyColumn.columns([
  historyColumn.accessor((row) => formatDate(row.date) ?? "", { id: "date", header: "Date", size: 120 }), historyColumn.accessor("what", { header: "Change", size: 180 }),
  historyColumn.accessor((row) => row.from ?? "", { id: "from", header: "Before" }), historyColumn.accessor((row) => row.to ?? "", { id: "to", header: "After" }),
  historyColumn.accessor((row) => row.recordedBy ?? "", { id: "by", header: "Recorded by", size: 160 }),
]);

function FileView({ file }: { file: ContractFile }) {
  const [dialog, setDialog] = useState<"new" | "edit" | "confirm" | "extend" | null>(null);
  const current = file.contracts.find((row) => row.closedOn === null) ?? null, close = () => setDialog(null);
  const onProbation = Boolean(current?.probationEndDate && !current.confirmedOn);
  const actions: ActionEntry[] = file.status !== working ? [] : [
    { id: "new", label: "New contract", icon: FilePlus, require: keys.add, onSelect: () => setDialog("new") },
    ...(onProbation ? [{ id: "confirm", label: "Confirm employee", icon: Check, require: keys.confirm, onSelect: () => setDialog("confirm") }, { id: "extend", label: "Extend probation", icon: CalendarPlus, require: keys.confirm, onSelect: () => setDialog("extend") }] : []),
    ...(current ? [{ id: "edit", label: "Correct contract", icon: Pencil, require: keys.edit, separated: true, onSelect: () => setDialog("edit") }] : [])];
  return <section className="page-fill">
    <PageHeader title={file.employeeName} crumbs={[list, { label: file.employeeName }]} actions={actions.length ? <DropdownButton label="Contract actions" icon={Settings2} items={actions} /> : undefined} />
    <AttentionBadge row={file} />
    <KeyFacts>
      <KeyFact label="Position" value={file.designation ?? "Not assigned"} note={file.department} /><KeyFact label="Employed since" value={formatDate(file.dateEmployed) ?? "Not recorded"} note={file.staffNumber} />
      <KeyFact label="Contract" value={file.kind === null ? "None recorded" : contractKinds[file.kind]} note={file.kind === null ? null : `From ${formatDate(file.startDate) ?? ""}`} />
      <KeyFact label="Ends" value={file.kind === null ? "Not recorded" : formatDate(file.endDate) ?? "No end date"} />
      <KeyFact label="Probation" value={file.confirmedOn ? "Confirmed" : formatDate(file.probationEndDate) ?? "None"} note={file.confirmedOn ? formatDate(file.confirmedOn) : null} />
    </KeyFacts>
    <section className="min-w-0 space-y-2"><h2 className="text-sm font-semibold">Contracts</h2>
      {file.contracts.length ? <ListDataTable label="Contracts" columns={contractColumns} rows={file.contracts} getRowId={(row) => row.id} /> : <p className="text-sm text-muted-foreground">No contract is recorded for this person.</p>}</section>
    <section className="min-w-0 space-y-2"><h2 className="text-sm font-semibold">Job history</h2>
      {file.history.length ? <ListDataTable label="Job history" columns={historyColumns} rows={file.history} getRowId={(row) => row.id} /> : <p className="text-sm text-muted-foreground">Moves, promotions and changes to the type of employment are recorded here from now on.</p>}</section>
    {dialog === "new" ? <ContractDialog file={file} contract={null} onClose={close} /> : null}
    {dialog === "edit" && current ? <ContractDialog file={file} contract={current} onClose={close} /> : null}
    {dialog === "confirm" && current ? <ConfirmProbationDialog id={current.id} name={file.employeeName} onClose={close} /> : null}
    {dialog === "extend" && current ? <ExtendProbationDialog id={current.id} name={file.employeeName} ends={writtenDay(current.probationEndDate)} onClose={close} /> : null}
  </section>;
}

export function ContractFilePage() {
  const { id } = useParams();
  const query = contractsApi.useEmploymentFileQuery(id ?? "", { skip: !id });
  const parsed = useMemo(() => query.currentData ? contractFileSchema.safeParse(query.currentData) : null, [query.currentData]);
  if (query.isLoading) return <DetailPageSkeleton label="Loading contracts" groups={2} />;
  if (parsed?.success) return <FileView file={parsed.data} />;
  return <RecordProblem title="Contracts and job history" list={list} message={!id ? "The employee is missing from the address." : query.error ? apiErrorMessage(query.error) : "The server returned contracts the app could not read."} onRetry={id ? () => { void query.refetch(); } : undefined} />;
}

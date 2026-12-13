import { useState } from "react";
import { Eye, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { rndApi } from "@/shared/api/generated/rnd";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useServerTable } from "@/shared/datatable";
import { formatDate } from "@/shared/format/dates";
import { PageHeader } from "@/shared/navigation/page-header";
import { Panel, Status, type Tone } from "../components/record";
import { PagedList, cols } from "../components/tables";
import { WordFilter } from "../components/word-filter";
import { keys } from "../lib/access";
import { audit, type TransferRow } from "../lib/api";
import { TransferStatus, transferStatuses, word, type ChoiceNumber } from "../lib/labels";
import { paths } from "../lib/paths";
import { NewTransferDialog } from "./transfer-dialogs";

export const transferTone = (status: number | undefined): Tone => status === TransferStatus.running ? "default" : status === TransferStatus.cancelled ? "outline" : "secondary";
const columns = cols<TransferRow>([
  { id: "code", header: "Transfer", size: 160, text: (row) => row.code }, { id: "formula", header: "Formula", size: 120, text: (row) => `Version ${row.formulaVersion ?? "?"}` }, { id: "procedure", header: "Procedure", text: (row) => `${row.procedureTitle ?? ""}, version ${row.procedureVersion ?? 1}` },
  { id: "started", header: "Started", size: 130, text: (row) => formatDate(row.executionStartedAt) }, { id: "completed", header: "Completed", size: 130, text: (row) => formatDate(row.completedAt) }, { id: "status", header: "Status", size: 130, text: (row) => word(transferStatuses, row.status), cell: (row) => <Status words={transferStatuses} value={row.status} tone={transferTone(row.status)} /> },
], (row) => ({ label: row.code ?? "this transfer", items: [{ id: "open", label: "Open", icon: Eye, to: paths.transfer(row.id), require: keys.viewTransfers }] }));

export function TransfersPage() {
  const [status, setStatus] = useState<ChoiceNumber<typeof transferStatuses>>(), table = useServerTable({ resetKey: String(status ?? "") });
  const query = rndApi.useGetApiV1RndTransfersQuery({ ...audit, page: table.page, pageSize: table.pageSize, ...(status === undefined ? {} : { status }) });
  return <section className="page-fill"><PageHeader title="Technology transfers" crumbs={[]} actions={<WordFilter label="Status" all="Every status" words={transferStatuses} value={status} onChange={setStatus} />} />
    <PagedList label="Technology transfers" query={query} table={table} columns={columns} to={(row) => paths.transfer(row.id)} emptyTitle="No transfers" emptyDescription="A transfer is started from a project that has an approved formula and procedure." /></section>;
}
export function TransfersPanel({ projectId, canAdd }: { projectId: string; canAdd: boolean }) {
  const [adding, setAdding] = useState(false), table = useServerTable();
  const query = rndApi.useGetApiV1RndTransfersQuery({ ...audit, projectId, page: table.page, pageSize: table.pageSize });
  return <Panel title="Transfers" aside={canAdd ? <PermissionGuard require={keys.createTransfer}><Button type="button" size="sm" onClick={() => setAdding(true)}><Plus />New transfer</Button></PermissionGuard> : null}>
    <PagedList label="Transfers" query={query} table={table} columns={columns} to={(row) => paths.transfer(row.id)} fill={false} emptyTitle="No transfers" emptyDescription="Move the project to technology transfer, then start one with the approved formula and procedure." />
    {adding ? <NewTransferDialog projectId={projectId} onClose={() => setAdding(false)} /> : null}</Panel>;
}

import { useState } from "react";
import { Eye, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { rndApi } from "@/shared/api/generated/rnd";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useServerTable } from "@/shared/datatable";
import { formatDate } from "@/shared/format/dates";
import { PageHeader } from "@/shared/navigation/page-header";
import { usePageSearch } from "@/shared/search/page-search";
import { Panel, Status } from "../components/record";
import { PagedList, RowList, Two, cols } from "../components/tables";
import { WordFilter } from "../components/word-filter";
import { keys } from "../lib/access";
import { audit, type Deviation } from "../lib/api";
import { DeviationStatus, deviationSources, deviationStatuses, severities, word, type ChoiceNumber } from "../lib/labels";
import { paths } from "../lib/paths";
import { RaiseDeviationDialog, type DeviationSubject } from "./deviation-dialogs";

export const deviationColumns = cols<Deviation>([
  { id: "code", header: "Deviation", size: 170, text: (row) => row.code, cell: (row) => <Two main={row.code} sub={[row.projectCode, row.batchCode].filter(Boolean).join(", ")} /> },
  { id: "what", header: "What happened", text: (row) => row.description }, { id: "source", header: "Raised by", size: 180, text: (row) => row.source ? word(deviationSources, row.source) : row.raisedBy?.name },
  { id: "date", header: "Raised on", size: 130, text: (row) => formatDate(row.raisedAt) }, { id: "severity", header: "Severity", size: 110, text: (row) => row.severity === null || row.severity === undefined ? "Not assessed" : word(severities, row.severity) },
  { id: "status", header: "Status", size: 120, text: (row) => word(deviationStatuses, row.status), cell: (row) => <Status words={deviationStatuses} value={row.status} tone={row.status === DeviationStatus.closed ? "outline" : row.status === DeviationStatus.open ? "destructive" : "secondary"} /> },
], (row) => ({ label: row.code ?? "this deviation", items: [{ id: "open", label: "Open", icon: Eye, to: paths.deviation(row.id), require: keys.viewDeviations }] }));

/** Every deviation in R&D, newest first. */
export function DeviationsPage() {
  const search = usePageSearch("deviations");
  const [status, setStatus] = useState<ChoiceNumber<typeof deviationStatuses>>();
  const table = useServerTable({ resetKey: `${search}|${status ?? ""}` });
  const query = rndApi.useGetApiV1RndDeviationsQuery({ ...audit, page: table.page, pageSize: table.pageSize, ...(search ? { searchQuery: search } : {}), ...(status === undefined ? {} : { status }) });
  return <section className="page-fill"><PageHeader title="Deviations" crumbs={[]} actions={<WordFilter label="Status" all="Every status" words={deviationStatuses} value={status} onChange={setStatus} />} />
    <PagedList label="Deviations" query={query} table={table} columns={deviationColumns} to={(row) => paths.deviation(row.id)} emptyTitle="No deviations" emptyDescription="Missed limits and anything a person raises appear here." /></section>;
}

/** A project's deviations, read from the server a page at a time. */
export function ProjectDeviationsPanel({ projectId, canAdd }: { projectId: string; canAdd: boolean }) {
  const [raising, setRaising] = useState(false), table = useServerTable();
  const query = rndApi.useGetApiV1RndDeviationsQuery({ ...audit, projectId, page: table.page, pageSize: table.pageSize });
  return <Panel title="Deviations" aside={canAdd ? <PermissionGuard require={keys.raiseDeviation}><Button type="button" size="sm" onClick={() => setRaising(true)}><Plus />Raise deviation</Button></PermissionGuard> : null}>
    <PagedList label="Deviations" query={query} table={table} columns={deviationColumns} to={(row) => paths.deviation(row.id)} fill={false} emptyTitle="No deviations" emptyDescription="Missed limits and anything a person raises appear here." />
    {raising ? <RaiseDeviationDialog projectId={projectId} about="this project" onClose={() => setRaising(false)} /> : null}</Panel>;
}

/** The deviations a trial record already carries. */
export function DeviationRows({ rows, projectId, subject, about, canAdd }: { rows: readonly Deviation[] | null | undefined; projectId: string; subject: DeviationSubject; about: string; canAdd: boolean }) {
  const [raising, setRaising] = useState(false);
  return <Panel title="Deviations" aside={canAdd ? <PermissionGuard require={keys.raiseDeviation}><Button type="button" size="sm" variant="outline" onClick={() => setRaising(true)}><Plus />Raise deviation</Button></PermissionGuard> : null}>
    <RowList label="Deviations" rows={rows} columns={deviationColumns} rowId={(row) => row.id ?? ""} to={(row) => paths.deviation(row.id)} empty="No deviations." />
    {raising ? <RaiseDeviationDialog projectId={projectId} subject={subject} about={about} onClose={() => setRaising(false)} /> : null}</Panel>;
}

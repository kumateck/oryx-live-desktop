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
import { PagedList, Two, cols } from "../components/tables";
import { WordFilter } from "../components/word-filter";
import { keys } from "../lib/access";
import { audit, type StudyRow } from "../lib/api";
import { stabilityPurposes, studyStatuses, word, type ChoiceNumber } from "../lib/labels";
import { paths } from "../lib/paths";
import { NewStudyDialog } from "./new-study-dialog";

const columns = cols<StudyRow>([
  { id: "code", header: "Study", size: 160, text: (row) => row.code, cell: (row) => <Two main={row.code} sub={`Batch ${row.batchCode ?? "?"}`} /> }, { id: "protocol", header: "Protocol", text: (row) => `${row.protocolTitle ?? ""}, version ${row.protocolVersion ?? 1}` }, { id: "purpose", header: "Purpose", size: 140, text: (row) => word(stabilityPurposes, row.purpose) },
  { id: "start", header: "Started", size: 130, text: (row) => formatDate(row.startDate) }, { id: "pulls", header: "Pulls", size: 110, text: (row) => `${row.pullsTaken ?? 0} of ${row.pullsPlanned ?? 0}` }, { id: "next", header: "Next pull", size: 130, text: (row) => formatDate(row.nextPullDue) },
  { id: "status", header: "Status", size: 130, text: (row) => word(studyStatuses, row.status), cell: (row) => <Status words={studyStatuses} value={row.status} tone={row.status === 0 ? "default" : "secondary"} /> },
], (row) => ({ label: row.code ?? "this study", items: [{ id: "open", label: "Open", icon: Eye, to: paths.study(row.id), require: keys.viewStability }] }));

export function StudiesPage() {
  const search = usePageSearch("stability studies");
  const [status, setStatus] = useState<ChoiceNumber<typeof studyStatuses>>();
  const table = useServerTable({ resetKey: `${search}|${status ?? ""}` });
  const query = rndApi.useGetApiV1RndStabilityStudiesQuery({ ...audit, page: table.page, pageSize: table.pageSize, ...(search ? { searchQuery: search } : {}), ...(status === undefined ? {} : { status }) });
  return <section className="page-fill"><PageHeader title="Stability studies" crumbs={[]} actions={<WordFilter label="Status" all="Every status" words={studyStatuses} value={status} onChange={setStatus} />} />
    <PagedList label="Stability studies" query={query} table={table} columns={columns} to={(row) => paths.study(row.id)} emptyTitle="No studies" emptyDescription="A study is started from a project, with a reviewed batch and an approved protocol." /></section>;
}
export function StudiesPanel({ projectId, canAdd }: { projectId: string; canAdd: boolean }) {
  const [adding, setAdding] = useState(false), table = useServerTable();
  const query = rndApi.useGetApiV1RndStabilityStudiesQuery({ ...audit, projectId, page: table.page, pageSize: table.pageSize });
  return <Panel title="Studies" aside={canAdd ? <PermissionGuard require={keys.createStudy}><Button type="button" size="sm" onClick={() => setAdding(true)}><Plus />New study</Button></PermissionGuard> : null}>
    <PagedList label="Studies" query={query} table={table} columns={columns} to={(row) => paths.study(row.id)} fill={false} emptyTitle="No studies" emptyDescription="Start one when a batch is reviewed and the protocol is approved." />
    {adding ? <NewStudyDialog projectId={projectId} onClose={() => setAdding(false)} /> : null}</Panel>;
}

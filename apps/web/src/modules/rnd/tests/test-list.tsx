import { useState } from "react";
import { Eye } from "lucide-react";
import { rndApi } from "@/shared/api/generated/rnd";
import { useServerTable } from "@/shared/datatable";
import { formatDateTime } from "@/shared/format/dates";
import { PageHeader } from "@/shared/navigation/page-header";
import { usePageSearch } from "@/shared/search/page-search";
import { Status, type Tone } from "../components/record";
import { PagedList, Two, cols } from "../components/tables";
import { WordFilter } from "../components/word-filter";
import { keys } from "../lib/access";
import { audit, type TestRow } from "../lib/api";
import { TestStatus, sampleTypes, testStatuses, word, type ChoiceNumber } from "../lib/labels";
import { paths } from "../lib/paths";

export const testTone = (status: number | undefined): Tone => status === TestStatus.released ? "default" : status === TestStatus.rejected ? "destructive" : status === TestStatus.cancelled ? "outline" : "secondary";
export const testColumns = cols<TestRow>([
  { id: "code", header: "Request", size: 170, text: (row) => row.code, cell: (row) => <Two main={row.code} sub={row.arNumber ? `AR ${row.arNumber}` : "No AR number yet"} /> }, { id: "batch", header: "Batch", text: (row) => row.batchCode, cell: (row) => <Two main={row.batchCode} sub={row.projectTitle} /> },
  { id: "from", header: "Taken at", text: (row) => row.studyCode ? `Stability study ${row.studyCode}` : row.stageName }, { id: "sample", header: "Sample", size: 140, text: (row) => word(sampleTypes, row.sampleType) }, { id: "tests", header: "Tests", size: 70, text: (row) => row.testCount },
  { id: "holds", header: "Holds the trial", size: 120, text: (row) => row.holdsTrial ? "Yes" : "No" }, { id: "asked", header: "Asked", text: (row) => [row.requestedBy?.name, formatDateTime(row.requestedAt)].filter(Boolean).join(", ") },
  { id: "status", header: "Status", size: 190, text: (row) => word(testStatuses, row.status), cell: (row) => <Status words={testStatuses} value={row.status} tone={testTone(row.status)} /> },
], (row) => ({ label: row.code ?? "this request", items: [{ id: "open", label: "Open", icon: Eye, to: paths.test(row.id), require: keys.viewTests }] }));

/** QC's list of R&D samples: from trial stages and from stability pulls. */
export function TestRequestsPage() {
  const search = usePageSearch("R&D test requests");
  const [status, setStatus] = useState<ChoiceNumber<typeof testStatuses>>();
  const table = useServerTable({ resetKey: `${search}|${status ?? ""}` });
  const query = rndApi.useGetApiV1RndTestRequestsQuery({ ...audit, page: table.page, pageSize: table.pageSize, ...(search ? { searchQuery: search } : {}), ...(status === undefined ? { openOnly: true } : { status }) });
  return <section className="page-fill"><PageHeader title="R&D test requests" crumbs={[]} actions={<WordFilter label="Status" all="Waiting for QC" words={testStatuses} value={status} onChange={setStatus} />} />
    <PagedList label="R&D test requests" query={query} table={table} columns={testColumns} to={(row) => paths.test(row.id)} emptyTitle="No test requests" emptyDescription="Samples that R&D sends to QC appear here." /></section>;
}

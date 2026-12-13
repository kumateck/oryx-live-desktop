import { useState } from "react";
import { Eye, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { rndApi } from "@/shared/api/generated/rnd";
import { useServerTable } from "@/shared/datatable";
import { formatDate } from "@/shared/format/dates";
import { PageHeader } from "@/shared/navigation/page-header";
import { usePageSearch } from "@/shared/search/page-search";
import { PagedList, Two, cols } from "../components/tables";
import { Status } from "../components/record";
import { WordFilter } from "../components/word-filter";
import { keys } from "../lib/access";
import { audit, type Project } from "../lib/api";
import { projectPurposes, projectStatuses, word, type ChoiceNumber } from "../lib/labels";
import { paths } from "../lib/paths";
import { ProjectDialog } from "./project-dialogs";

const columns = cols<Project>([
  { id: "title", header: "Project", text: (row) => row.title, cell: (row) => <Two main={row.title} sub={row.code} /> },
  { id: "purpose", header: "Purpose", size: 210, text: (row) => word(projectPurposes, row.purpose) },
  { id: "product", header: "Product", text: (row) => row.product?.name ?? "Not linked yet" },
  { id: "launch", header: "Target launch", size: 140, text: (row) => formatDate(row.targetLaunchDate) },
  { id: "status", header: "Status", size: 170, text: (row) => word(projectStatuses, row.status), cell: (row) => <Status words={projectStatuses} value={row.status} /> },
], (row) => ({ label: row.code ?? "this project", items: [{ id: "open", label: "Open", icon: Eye, to: paths.project(row.id), require: keys.viewProjects }] }));
/** Every development project, from a first idea to a finished transfer. */
export function ProjectsPage() {
  const search = usePageSearch("projects");
  const [status, setStatus] = useState<ChoiceNumber<typeof projectStatuses>>();
  const [adding, setAdding] = useState(false);
  const table = useServerTable({ resetKey: `${search}|${status ?? ""}` });
  const query = rndApi.useGetApiV1RndProjectsQuery({ ...audit, page: table.page, pageSize: table.pageSize, ...(search ? { searchQuery: search } : {}), ...(status === undefined ? {} : { status }) });
  return <section className="page-fill">
    <PageHeader title="Projects" crumbs={[]} actions={<>
      <WordFilter label="Status" all="Every status" words={projectStatuses} value={status} onChange={setStatus} />
      <PermissionGuard require={keys.createProject}><Button type="button" size="sm" onClick={() => setAdding(true)}><Plus />New project</Button></PermissionGuard></>} />
    <PagedList label="Projects" query={query} table={table} columns={columns} to={(row) => paths.project(row.id)} emptyTitle="No projects" emptyDescription="Start a project to record a product idea and take it through development." />
    {adding ? <ProjectDialog onClose={() => setAdding(false)} /> : null}
  </section>;
}

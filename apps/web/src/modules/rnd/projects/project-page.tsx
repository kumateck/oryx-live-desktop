import { useState } from "react";
import { BookOpen, GitBranch, Link2, Pencil, Settings2, Trash2 } from "lucide-react";
import { useNavigate, useParams } from "react-router";
import { rndApi } from "@/shared/api/generated/rnd";
import { DropdownButton } from "@/shared/actions";
import { RejectionNotice } from "@/shared/approvals/rejection-notice";
import { useAccess } from "@/shared/auth/use-access";
import { useServerTable } from "@/shared/datatable";
import { Tabs, useTabParam } from "@/shared/detail/tabs";
import { formatDate } from "@/shared/format/dates";
import { PageHeader } from "@/shared/navigation/page-header";
import { ApprovalAssignee } from "@/shared/approvals/approval-assignee";
import { Facts, Loaded, Panel, Status } from "../components/record";
import { ConfirmStep, useOpenDialog } from "../components/steps";
import { PagedList, RowList, cols } from "../components/tables";
import { ProjectDeviationsPanel } from "../deviations/deviation-list";
import { DocumentsPanel } from "../documents/documents-panel";
import { FormulasPanel } from "../formulas/formula-lists";
import { DocumentKind, documentKeys, keys } from "../lib/access";
import { audit, type BomLine, type Project } from "../lib/api";
import { ProjectStatus, projectPurposes, projectStatuses, word } from "../lib/labels";
import { paths } from "../lib/paths";
import { MethodsPanel } from "../methods/methods-panel";
import { StudiesPanel } from "../stability/study-lists";
import { testColumns } from "../tests/test-list";
import { bomDefs } from "../transfers/bom";
import { TransfersPanel } from "../transfers/transfer-lists";
import { TrialsPanel } from "../trials/trials-panel";
import { LinkProductDialog, MoveProjectDialog, ProjectDialog, nextSteps } from "./project-dialogs";

const tabList = [
  { id: "overview", label: "Overview", require: keys.viewProjects }, { id: "design", label: "Design", require: documentKeys(DocumentKind.design).view }, { id: "formulas", label: "Formulas", require: keys.viewFormulas }, { id: "procedures", label: "Procedures", require: documentKeys(DocumentKind.procedure).view },
  { id: "methods", label: "Methods", require: keys.viewMethods }, { id: "trials", label: "Trials", require: keys.viewTrials }, { id: "tests", label: "QC tests", require: keys.viewTests }, { id: "deviations", label: "Deviations", require: keys.viewDeviations }, { id: "protocols", label: "Stability protocols", require: documentKeys(DocumentKind.stabilityProtocol).view },
  { id: "stability", label: "Stability", require: keys.viewStability }, { id: "transfer", label: "Transfer", require: keys.viewTransfers }, { id: "report", label: "Development report", require: documentKeys(DocumentKind.developmentReport).view },
] as const;
type Tab = (typeof tabList)[number]["id"];

function ProjectTests({ projectId }: { projectId: string }) {
  const table = useServerTable(), query = rndApi.useGetApiV1RndTestRequestsQuery({ ...audit, projectId, page: table.page, pageSize: table.pageSize });
  return <Panel title="QC tests"><PagedList label="QC tests" query={query} table={table} columns={testColumns} to={(row) => paths.test(row.id)} fill={false} emptyTitle="No samples sent to QC" emptyDescription="Samples are sent from the stage of a trial, or when a stability pull is taken." /></Panel>;
}

function Overview({ project }: { project: Project }) {
  return <div className="min-w-0 space-y-5">
    <Facts facts={[["Purpose", word(projectPurposes, project.purpose)], ["Product", project.product?.name ? [project.product.code, project.product.name].filter(Boolean).join(" · ") : "Not linked yet"], ["Target launch", formatDate(project.targetLaunchDate)], ["Requested by department", project.requestingDepartment?.name], ["Department", project.department?.name], ["Created", formatDate(project.createdAt)], ["Objective", project.objective], ...(project.statusReason ? [["Reason for the last change", project.statusReason] as const] : [])]} />
    {project.baseline ? <Panel title={`Formula before this project${project.baselineAt ? `, kept on ${formatDate(project.baselineAt) ?? ""}` : ""}`}><RowList label="Formula before this project" rows={project.baseline.lines} columns={cols<BomLine>(bomDefs)} rowId={(row) => `${row.materialId ?? ""}-${row.order ?? 0}`} empty="The product had no bill of materials." /></Panel> : null}
  </div>;
}

function ProjectView({ project }: { project: Project }) {
  const access = useAccess(), navigate = useNavigate(), { open, show, close } = useOpenDialog<"edit" | "link" | "move" | "delete">();
  const tabs = tabList.filter((tab) => access.allows(tab.require)).map(({ id, label }): { id: Tab; label: string } => ({ id, label }));
  const [tab, selectTab] = useTabParam<Tab>(tabs, "overview"), [remove] = rndApi.useDeleteApiV1RndProjectsByIdMutation(), [gone, setGone] = useState(false);
  const { status } = project, id = project.id ?? "", title = project.title ?? "Project", early = status === ProjectStatus.intake || status === ProjectStatus.feasibility;
  const developing = status === ProjectStatus.development || status === ProjectStatus.transfer, open_ = status !== ProjectStatus.completed && status !== ProjectStatus.cancelled && status !== ProjectStatus.hold;
  // A redevelopment names its product from the start. A new one is linked once its results prove it.
  const linkable = developing && project.purpose === 0;
  if (gone) return null;
  return <section className="page-fill">
    <PageHeader title={title} crumbs={[{ label: "Projects", to: paths.projects }, { label: project.code ?? title }]} actions={<DropdownButton label="Project actions" icon={Settings2} items={[
      { id: "dossier", label: "Open dossier", icon: BookOpen, to: paths.dossier(id), require: keys.viewDossier }, early && { id: "edit", label: "Edit details", icon: Pencil, require: keys.editProject, onSelect: () => show("edit") }, linkable && { id: "link", label: project.product ? "Change product" : "Link to a product", icon: Link2, require: keys.linkProduct, onSelect: () => show("link") },
      nextSteps(project).length > 0 && { id: "move", label: "Change status", icon: GitBranch, require: keys.moveProject, onSelect: () => show("move") }, status === ProjectStatus.intake && { id: "delete", label: "Delete project", icon: Trash2, destructive: true, separated: true, require: keys.deleteProject, onSelect: () => show("delete") }]} />} />
    <div className="flex flex-wrap items-center gap-2 text-sm"><Status words={projectStatuses} value={status} tone={developing ? "default" : "secondary"} /><span className="text-muted-foreground">{project.code}{early ? ". Development begins once the project is approved." : ""}</span>
      {early ? <ApprovalAssignee modelType="RndProject" modelId={id} showPending /> : null}</div>
    {project.approvalRejectedAt ? <RejectionNotice modelType="RndProject" modelId={id} label="project" require={keys.editProject} hint="Edit the details first if something was wrong, then submit it again." /> : null}
    <Tabs label="Project" tabs={tabs} active={tab} onSelect={selectTab}>
      {tab === "overview" ? <Overview project={project} /> : null}{tab === "design" ? <DocumentsPanel kind={DocumentKind.design} projectId={id} projectTitle={title} canAdd={open_} /> : null}{tab === "formulas" ? <FormulasPanel projectId={id} canAdd={open_} /> : null}{tab === "procedures" ? <DocumentsPanel kind={DocumentKind.procedure} projectId={id} projectTitle={title} canAdd={open_} /> : null}
      {tab === "methods" ? <MethodsPanel projectId={id} canAdd={open_} /> : null}{tab === "trials" ? <TrialsPanel projectId={id} canAdd={developing} /> : null}{tab === "tests" ? <ProjectTests projectId={id} /> : null}{tab === "deviations" ? <ProjectDeviationsPanel projectId={id} canAdd={open_} /> : null}
      {tab === "protocols" ? <DocumentsPanel kind={DocumentKind.stabilityProtocol} projectId={id} projectTitle={title} canAdd={open_} /> : null}{tab === "stability" ? <StudiesPanel projectId={id} canAdd={open_} /> : null}{tab === "transfer" ? <TransfersPanel projectId={id} canAdd={status === ProjectStatus.transfer} /> : null}{tab === "report" ? <DocumentsPanel kind={DocumentKind.developmentReport} projectId={id} projectTitle={title} canAdd={open_} /> : null}
    </Tabs>
    {open === "edit" ? <ProjectDialog project={project} onClose={close} /> : null}{open === "link" ? <LinkProductDialog project={project} onClose={close} /> : null}{open === "move" ? <MoveProjectDialog project={project} onClose={close} /> : null}
    {open === "delete" ? <ConfirmStep require={keys.deleteProject} title={`Delete ${title}?`} description="It leaves the list of projects. Only a project at intake can be deleted." confirmLabel="Delete project" done="Project deleted" destructive onClose={close} run={async () => { const result = await remove({ ...audit, id }); if (!("error" in result && result.error)) { setGone(true); void navigate(paths.projects, { replace: true }); } return result; }} /> : null}
  </section>;
}
export function ProjectPage() {
  const { id = "" } = useParams();
  return <Loaded query={rndApi.useGetApiV1RndProjectsByIdQuery({ ...audit, id })} title="Project" list={{ label: "Projects", to: paths.projects }}>{(project) => <ProjectView key={project.id} project={project} />}</Loaded>;
}

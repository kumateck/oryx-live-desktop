import { Eye, Plus } from "lucide-react";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { rndApi } from "@/shared/api/generated/rnd";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { useServerTable } from "@/shared/datatable";
import { formatDate } from "@/shared/format/dates";
import { PageHeader } from "@/shared/navigation/page-header";
import { Panel, Status } from "../components/record";
import { PagedList, Two, cols } from "../components/tables";
import { keys } from "../lib/access";
import { audit, type Formula, type FormulaReview } from "../lib/api";
import { FormulaStatus, formulaStatuses, word } from "../lib/labels";
import { paths } from "../lib/paths";

const status = (value: number | undefined) => <Status words={formulaStatuses} value={value} tone={value === FormulaStatus.approved ? "default" : value === FormulaStatus.superseded ? "outline" : "secondary"} />;
const columns = (projectId: string) => cols<Formula>([
  { id: "version", header: "Version", size: 100, text: (row) => row.version }, { id: "why", header: "What changed", text: (row) => row.changeReason ?? "First version" }, { id: "materials", header: "Materials", size: 110, text: (row) => row.items?.length ?? 0 }, { id: "date", header: "Written on", size: 140, text: (row) => formatDate(row.createdAt) },
  { id: "used", header: "Used by a trial", size: 140, text: (row) => row.lockedAt ? "Yes" : "No" }, { id: "status", header: "Status", size: 130, text: (row) => word(formulaStatuses, row.status), cell: (row) => status(row.status) },
], (row) => ({ label: `version ${row.version ?? ""}`, items: [{ id: "open", label: "Open", icon: Eye, to: paths.formula(projectId, row.id), require: keys.viewFormulas }] }));

export function FormulasPanel({ projectId, canAdd }: { projectId: string; canAdd: boolean }) {
  const table = useServerTable();
  const query = rndApi.useGetApiV1RndProjectsByRndProjectIdFormulationsQuery({ ...audit, rndProjectId: projectId, page: table.page, pageSize: table.pageSize });
  const first = query.currentData?.totalRecordCount === 0;
  return <Panel title="Formula versions" aside={canAdd ? <PermissionGuard require={keys.createFormula}><Button asChild size="sm"><Link to={paths.newFormula(projectId)}><Plus />{first ? "First formula" : "New formula"}</Link></Button></PermissionGuard> : null}>
    <PagedList label="Formula versions" query={query} table={table} columns={columns(projectId)} to={(row) => paths.formula(projectId, row.id)} fill={false} emptyTitle="No formulas" emptyDescription="Write the first formula to start trials. To change one later, open it and create a new version." /></Panel>;
}

const reviewColumns = cols<FormulaReview & { id?: string }>([
  { id: "project", header: "Project", text: (row) => row.project?.title, cell: (row) => <Two main={row.project?.title} sub={row.project?.code} /> }, { id: "version", header: "Formula", size: 130, text: (row) => `Version ${row.formulation?.version ?? ""}` },
  { id: "why", header: "What changed", text: (row) => row.formulation?.changeReason ?? "First version" }, { id: "materials", header: "Materials", size: 110, text: (row) => row.formulation?.items?.length ?? 0 }, { id: "status", header: "Status", size: 130, text: (row) => word(formulaStatuses, row.formulation?.status), cell: (row) => status(row.formulation?.status) },
], (row) => ({ label: `version ${row.formulation?.version ?? ""}`, items: [{ id: "open", label: "Open", icon: Eye, to: paths.formula(row.project?.id, row.formulation?.id), require: keys.viewFormulas }] }));

/** Formulas waiting for approval. They are decided from Pending approvals, by the people named in the approval workflow. */
export function FormulaReviewsPage() {
  const table = useServerTable();
  const query = rndApi.useGetApiV1RndFormulationReviewsQuery({ ...audit, page: table.page, pageSize: table.pageSize });
  const rows = query.currentData?.data?.map((row) => ({ ...row, ...(row.formulation?.id ? { id: row.formulation.id } : {}) })) ?? null;
  return <section className="page-fill"><PageHeader title="Formula reviews" crumbs={[]} /><p className="text-sm text-muted-foreground">Approvers decide these from Pending approvals.</p>
    <PagedList label="Formula reviews" query={{ ...query, currentData: query.currentData ? { ...query.currentData, data: rows } : undefined }} table={table} columns={reviewColumns} to={(row) => paths.formula(row.project?.id, row.formulation?.id)} emptyTitle="Nothing to review" emptyDescription="Formulas appear here when they are sent for approval." /></section>;
}

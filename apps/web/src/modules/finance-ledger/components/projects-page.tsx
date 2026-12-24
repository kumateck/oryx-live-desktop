import { useMemo, useState } from "react";
import { Pencil, Plus } from "lucide-react";
import { useNavigate } from "react-router";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { TableMenu } from "@/shared/actions";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { ServerDataTable, dataTableColumns, pageMeta, useServerTable } from "@/shared/datatable";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { usePageSearch } from "@/shared/search/page-search";
import { useFinanceProjectsQuery } from "../api/ledger-api";
import { projectPath } from "../lib/expense-books";
import { budgetLeft, projectSchema, type FinanceProject } from "../lib/expenses";
import { ledgerAudit, ledgerKeys, type LedgerCompany } from "../lib/ledger";
import { statementAmount } from "../lib/statements";
import { BookTabs } from "./book-tabs";
import { DocumentsTable } from "./documents-table";
import { LedgerFrame } from "./ledger-frame";
import { ProjectDialog } from "./project-dialog";

const column = dataTableColumns<FinanceProject>();

function ProjectsTable({ company, onEdit }: { company: LedgerCompany; onEdit: (project: FinanceProject) => void }) {
  const navigate = useNavigate(); const [closed, setClosed] = useState(false); const search = usePageSearch("projects").trim(); const symbol = company.ledgerCurrency.symbol;
  const table = useServerTable({ pageSize: 20, resetKey: `${company.id}|${closed}|${search}` });
  const query = useFinanceProjectsQuery({ ...ledgerAudit.projects, companyId: company.id, page: table.page, pageSize: table.pageSize, ...(closed ? {} : { closed: false }), ...(search ? { searchQuery: search } : {}) }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? projectSchema.array().safeParse(query.currentData.data ?? []) : null, [query.currentData]);
  const rows = parsed?.success ? parsed.data : []; const meta = pageMeta(query.currentData, table, rows.length);
  const columns = useMemo(() => {
    const money = (id: string, header: string, value: (row: FinanceProject) => number | null, note?: (row: FinanceProject) => string | null) => column.accessor((row) => value(row) ?? 0, { id, header: () => <div className="text-right">{header}</div>, size: 135, cell: ({ row }) => { const amount = value(row.original); const more = note?.(row.original);
      return <div className={`text-right tabular-nums ${id === "left" && amount !== null && amount < 0 ? "text-destructive" : ""}`}>{amount === null ? "–" : statementAmount(amount, symbol)}{more ? <div className="text-xs text-muted-foreground">{more}</div> : null}</div>; } });
    return column.columns([
      column.accessor("code", { header: "Code", size: 110 }),
      column.accessor("name", { header: "Project", size: 270, cell: ({ row: { original: project } }) => <div className="whitespace-normal break-words">{project.name}{project.isClosed ? <Badge variant="outline" className="ml-2">Ended</Badge> : null}{project.rndProject ? <div className="text-xs text-muted-foreground">{project.rndProject}</div> : null}</div> }),
      money("budget", "Budget", (row) => row.budget), money("cost", "Cost in the books", (row) => row.cost, (row) => row.spentBefore ? `and ${statementAmount(row.spentBefore, symbol)} before` : null), money("left", "Budget left", budgetLeft), money("capital", "On the asset account", (row) => row.capital),
      column.display({ id: "actions", header: "", size: 50, cell: ({ row: { original: project } }) => project.isClosed ? null : <TableMenu label={`Actions for ${project.code}`} items={[{ id: "edit", label: "Edit", icon: Pencil, require: ledgerKeys.editProject, onSelect: () => onEdit(project) }]} /> }),
    ]);
  }, [onEdit, symbol]);
  return <>
    <div className="flex items-center gap-2"><Checkbox id="closed-too" checked={closed} onCheckedChange={(checked) => setClosed(checked === true)} /><Label htmlFor="closed-too">Show ended projects too</Label></div>
    <ServerDataTable label="Projects" columns={columns} rows={rows} getRowId={(row) => row.id} page={table.page} pageSize={table.pageSize} totalRows={meta.totalRows} onPageChange={table.onPageChange} onPageSizeChange={table.onPageSizeChange} loading={query.isLoading} refreshing={query.isFetching && !query.isLoading}
      onRetry={() => void query.refetch()} onRowOpen={(row) => void navigate(projectPath(row.id, company.id))} error={query.error ? apiErrorMessage(query.error) : parsed && !parsed.success ? "The projects could not be read." : null} emptyTitle={search ? "No project matches" : "No projects yet"} />
  </>;
}

/** Research and other projects, with what each cost so far. */
export function ProjectsPage() {
  const [step, setStep] = useState<{ project: FinanceProject | null } | null>(null);
  return <LedgerFrame title="Projects" description="What each project costs. Its costs are expenses until an approved decision makes them an asset." keepView action={() => <PermissionGuard require={ledgerKeys.createProject}><Button size="sm" onClick={() => setStep({ project: null })}><Plus />New project</Button></PermissionGuard>}>
    {(company) => <><BookTabs label="Projects" tabs={[
      { value: "projects", label: "Projects", content: () => <ProjectsTable company={company} onEdit={(project) => setStep({ project })} /> },
      { value: "decisions", label: "Decisions", content: () => <DocumentsTable company={company} book="project-decisions" label="Project decisions" emptyTitle="No decisions yet" whoLabel="Project" /> },
    ]} />{step ? <ProjectDialog company={company} project={step.project} onClose={() => setStep(null)} /> : null}</>}
  </LedgerFrame>;
}

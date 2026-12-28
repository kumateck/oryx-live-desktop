import { useMemo, useState } from "react";
import { Landmark, Flag } from "lucide-react";
import { useParams } from "react-router";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PermissionGuard } from "@/shared/auth/permission-guard";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { PageHeader } from "@/shared/navigation/page-header";
import { DetailPageSkeleton } from "@/shared/skeleton/page-skeletons";
import { useFinanceProjectQuery } from "../api/ledger-api";
import { useLedgerCompany } from "../hooks/use-ledger-company";
import { newTreatmentAccess } from "../lib/access";
import { budgetLeft, expenseKind, projectDetailSchema, type FinanceProjectDetail } from "../lib/expenses";
import { ledgerAudit, ledgerDate, ledgerPath, type LedgerCompany } from "../lib/ledger";
import { statementAmount } from "../lib/statements";
import { DocumentsTable } from "./documents-table";
import { EndDialog } from "./end-dialog";
import { PreviewBadge, ProblemNote } from "./ledger-frame";
import { MovesTable } from "./moves-table";

function Figures({ company, project }: { company: LedgerCompany; project: FinanceProjectDetail }) {
  const money = (amount: number | null) => amount === null ? null : statementAmount(amount, company.ledgerCurrency.symbol);
  const rows: [string, string | null][] = [["Budget", money(project.budget)], ["Spent before these books", money(project.spentBefore)], ["Cost in the books", money(project.cost)], ["Budget left", money(budgetLeft(project))], ["Of it an expense", money(project.expensed)], ["Of it on the asset account", money(project.capital)],
    ["An asset from", project.capitaliseFrom ? ledgerDate(project.capitaliseFrom) : null], ["Asset account", project.capitalAccount], ["Research project", project.rndProject]];
  return <dl className="grid gap-3 rounded-lg border bg-card p-4 sm:grid-cols-2 lg:grid-cols-4">{rows.filter(([, value]) => value).map(([label, value]) => <div key={label}><dt className="text-xs text-muted-foreground">{label}</dt><dd className="text-sm break-words tabular-nums">{value}</dd></div>)}</dl>;
}

function ProjectDetail({ company, id }: { company: LedgerCompany; id: string }) {
  const [step, setStep] = useState<typeof expenseKind.capitalise | typeof expenseKind.finish | null>(null);
  const query = useFinanceProjectQuery({ ...ledgerAudit.projects, companyId: company.id, id }, { refetchOnMountOrArgChange: true });
  const parsed = useMemo(() => query.currentData ? projectDetailSchema.safeParse(query.currentData) : null, [query.currentData]);
  const crumbs = [{ label: "Projects", to: ledgerPath("projects", company.id) }];
  if (query.isLoading || (query.isFetching && !query.currentData)) return <DetailPageSkeleton label="Loading project" />;
  if (!parsed?.success) return <article className="space-y-4"><PageHeader title="Project" crumbs={crumbs} /><ProblemNote message={query.error ? apiErrorMessage(query.error) : "The project could not be read."} onRetry={() => void query.refetch()} /></article>;
  const project = parsed.data;
  return <article className="min-w-0 space-y-4">
    <PageHeader title={`${project.code} ${project.name}`} crumbs={[...crumbs, { label: project.code }]} {...(project.isClosed ? {} : { actions: <PermissionGuard require={newTreatmentAccess}>
      {project.capitaliseFrom ? null : <Button size="sm" variant="outline" onClick={() => setStep(expenseKind.capitalise)}><Landmark />Make its costs an asset</Button>}
      <Button size="sm" variant="outline" onClick={() => setStep(expenseKind.finish)}><Flag />End the project</Button></PermissionGuard> })} />
    <div className="flex flex-wrap items-center gap-2 text-sm"><Badge variant={project.isClosed ? "outline" : "default"}>{project.isClosed ? "Ended" : "Open"}</Badge><PreviewBadge /><span className="text-muted-foreground">{company.legalName}</span></div>
    <Figures company={company} project={project} />
    {project.byType.length ? <section aria-label="Cost by type" className="space-y-2"><h2 className="font-medium">Cost by type</h2><div className="rounded-lg border bg-card"><Table><TableHeader><TableRow><TableHead>Type</TableHead><TableHead>Account</TableHead><TableHead className="text-right">Cost</TableHead></TableRow></TableHeader>
      <TableBody>{project.byType.map((row) => <TableRow key={`${row.category}|${row.account}`}><TableCell className="whitespace-normal">{row.category}</TableCell><TableCell className="whitespace-normal">{row.account}{row.isAsset ? <Badge variant="outline" className="ml-2">Asset</Badge> : null}</TableCell><TableCell className="text-right tabular-nums">{statementAmount(row.amount, company.ledgerCurrency.symbol)}</TableCell></TableRow>)}</TableBody></Table></div></section> : null}
    <section aria-label="Decisions" className="space-y-2"><h2 className="font-medium">Decisions</h2><DocumentsTable company={company} book="project-decisions" label="Decisions of this project" emptyTitle="No decisions yet" about={project.id} filter={false} /></section>
    <section aria-label="Costs" className="space-y-2"><h2 className="font-medium">Costs in the books</h2><MovesTable company={company} source="project" id={project.id} /></section>
    {step !== null ? <EndDialog company={company} kind={step} project={project} onClose={() => setStep(null)} /> : null}
  </article>;
}

export function ProjectPage() {
  const { id = "" } = useParams(); const state = useLedgerCompany();
  if (state.status === "loading") return <DetailPageSkeleton label="Loading project" />;
  if (state.status === "error") return <ProblemNote message={state.message} onRetry={state.retry} />;
  if (!state.company) return <ProblemNote message="This company was not found, or you have no access to it." />;
  return <ProjectDetail key={id} company={state.company} id={id} />;
}

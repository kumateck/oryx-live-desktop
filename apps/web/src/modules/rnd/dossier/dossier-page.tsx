import { Fragment, type ReactNode } from "react";
import { useParams } from "react-router";
import { rndApi } from "@/shared/api/generated/rnd";
import { useAccess } from "@/shared/auth/use-access";
import { formatDate, formatDateTime } from "@/shared/format/dates";
import { PageHeader } from "@/shared/navigation/page-header";
import { PrintButton } from "@/shared/print/print-button";
import { PrintPreviewDialog } from "@/shared/print/print-preview-dialog";
import { PrintHeader } from "@/shared/print/print-sheet";
import { PrintMode, usePrintMode } from "../components/print-mode";
import { Facts, Loaded, Panel } from "../components/record";
import { PrintRows, RowList, cols, type Col } from "../components/tables";
import { DocumentEditor } from "../documents/editors";
import { DocumentKind, keys } from "../lib/access";
import { audit, type Deviation, type DocumentSummary, type Dossier, type TransferRow } from "../lib/api";
import { deviationStatuses, documentStatuses, formulaStatuses, methodStatuses, outcomes, projectPurposes, projectStatuses, scales, severities, studyStatuses, testStatuses, transferStatuses, trialPurposes, trialStatuses, word } from "../lib/labels";
import { paths } from "../lib/paths";
import { amount } from "../lib/values";
import { bomDefs } from "../transfers/bom";
import { trendText } from "../stability/study-page";
import { formulaDefs } from "../trials/trial-columns";

/** A formula on its own belongs to no batch. */
const formulaOnly = formulaDefs.filter((def) => def.id !== "batch");

type Item<T> = NonNullable<T>;
type DossierTrial = Item<Dossier["trials"]>[number];
type Result = Item<DossierTrial["results"]>[number];
type Range = Item<Dossier["parameterRanges"]>[number];
type MethodRow = Item<Dossier["methods"]>[number];
type StudyItem = Item<Dossier["studies"]>[number];
type StudySeries = Item<StudyItem["series"]>[number];
const maybe = (words: readonly string[], value: number | null | undefined) => value === null || value === undefined ? null : word(words, value);

const trialDefs: readonly Col<DossierTrial>[] = [{ id: "code", header: "Batch", text: (row) => row.batchCode }, { id: "kind", header: "Purpose and scale", text: (row) => `${word(trialPurposes, row.purpose)}, ${word(scales, row.scaleType).toLowerCase()}` }, { id: "size", header: "Size", text: (row) => amount(row.batchSize, row.batchSizeUnit) }, { id: "formula", header: "Formula", text: (row) => `Version ${row.formulaVersion ?? "?"}` }, { id: "procedure", header: "Procedure", text: (row) => row.procedure ?? "Stages of its own" },
  { id: "yield", header: "Yield", text: (row) => row.yieldPercent ? `${row.yieldPercent.toFixed(2)} %` : null }, { id: "outcome", header: "Outcome", text: (row) => maybe(outcomes, row.outcome) ?? word(trialStatuses, row.status) }, { id: "conclusion", header: "Conclusion", text: (row) => [row.conclusion, row.developmentUseOnly ? "Development use only." : null].filter(Boolean).join(" ") }];
const resultDefs: readonly Col<Result & { batch: string }>[] = [{ id: "batch", header: "Batch", text: (row) => row.batch }, { id: "stage", header: "Stage", text: (row) => row.stage }, { id: "ar", header: "AR number", text: (row) => row.arNumber }, { id: "test", header: "Test", text: (row) => row.test }, { id: "requirement", header: "Requirement", text: (row) => row.requirement }, { id: "result", header: "Result", text: (row) => row.result },
  { id: "passed", header: "Met", text: (row) => row.passed === null || row.passed === undefined ? "–" : row.passed ? "Yes" : "No" }, { id: "decision", header: "Decision", text: (row) => word(testStatuses, row.decision) }];
const rangeDefs: readonly Col<Range>[] = [{ id: "stage", header: "Stage", text: (row) => row.stage }, { id: "parameter", header: "Parameter", text: (row) => row.parameter }, { id: "range", header: "Range used", text: (row) => `${amount(row.lowest) ?? ""} to ${amount(row.highest, row.unit) ?? ""}` }, { id: "batches", header: "Batches", text: (row) => row.batches }];
const methodDefs: readonly Col<MethodRow>[] = [{ id: "name", header: "Method", text: (row) => row.name }, { id: "purpose", header: "Purpose", text: (row) => row.purpose }, { id: "technique", header: "Technique", text: (row) => row.technique }, { id: "status", header: "Status", text: (row) => word(methodStatuses, row.status) }, { id: "validated", header: "Validated", text: (row) => [row.validatedBy, formatDate(row.validatedAt)].filter(Boolean).join(", ") }];
const studyDefs: readonly Col<StudyItem>[] = [{ id: "code", header: "Study", text: (row) => row.code }, { id: "batch", header: "Batch", text: (row) => row.batchCode }, { id: "start", header: "Started", text: (row) => formatDate(row.startDate) }, { id: "pulls", header: "Pulls", text: (row) => `${row.pullsTaken ?? 0} of ${row.pullsPlanned ?? 0}` }, { id: "status", header: "Status", text: (row) => word(studyStatuses, row.status) }, { id: "life", header: "Shelf life concluded", text: (row) => row.concludedShelfLifeMonths ? `${row.concludedShelfLifeMonths} months` : null }, { id: "conclusion", header: "Conclusion", text: (row) => row.conclusion }];
const seriesDefs: readonly Col<StudySeries & { study: string }>[] = [{ id: "study", header: "Study", text: (row) => `${row.study}, condition ${row.conditionKey ?? ""}` }, { id: "test", header: "Test", text: (row) => row.testName }, { id: "values", header: "Results by month", text: (row) => (row.points ?? []).map((point) => `${point.months ?? "?"}: ${amount(point.value) ?? point.observation ?? ""}`).join("; ") }, { id: "change", header: "Significant change", text: (row) => row.significantChange ? row.significantChangeReason : "No" }, { id: "trend", header: "Trend", text: trendText }];
const procedureDefs: readonly Col<DocumentSummary>[] = [{ id: "title", header: "Procedure", text: (row) => `${row.title ?? ""} (${row.code ?? ""})` }, { id: "version", header: "Version", text: (row) => row.version }, { id: "formula", header: "Formula", text: (row) => row.formulaVersion ? `Version ${row.formulaVersion}` : null }, { id: "status", header: "Status", text: (row) => word(documentStatuses, row.status) }];
const transferDefs: readonly Col<TransferRow>[] = [{ id: "code", header: "Transfer", text: (row) => row.code }, { id: "formula", header: "Formula", text: (row) => `Version ${row.formulaVersion ?? "?"}` }, { id: "status", header: "Status", text: (row) => word(transferStatuses, row.status) }, { id: "done", header: "Completed", text: (row) => formatDate(row.completedAt) }];
const deviationDefs: readonly Col<Deviation>[] = [{ id: "code", header: "Deviation", text: (row) => row.code }, { id: "what", header: "What happened", text: (row) => row.description }, { id: "severity", header: "Severity", text: (row) => maybe(severities, row.severity) }, { id: "impact", header: "What it means", text: (row) => row.impact }, { id: "status", header: "Status", text: (row) => word(deviationStatuses, row.status) }];

/** One table of the dossier, on screen or on paper. */
function Listed<T extends object>({ title, rows, defs, empty }: { title: string; rows: readonly T[] | null | undefined; defs: readonly Col<T>[]; empty: string }) {
  const numbered = (rows ?? []).map((row, index) => ({ row, id: String(index) }));
  const printing = usePrintMode();
  if (printing) return <PrintRows title={title} rows={rows ?? []} defs={defs} empty={empty} />;
  return <Panel title={title}><RowList label={title} rows={numbered} columns={cols<{ row: T; id: string }>(defs.map((def) => ({ id: def.id, header: def.header, text: (item) => def.text(item.row) })))} rowId={(item) => item.id} empty={empty} /></Panel>;
}
function Section({ title, children }: { title: string; children: ReactNode }) {
  return <section aria-label={title} className="min-w-0 space-y-4"><h2 className="border-b pb-1 text-base font-semibold">{title}</h2>{children}</section>;
}

/** The development record in the order of CTD section 3.2.P.2. The same content is shown and printed. */
function DossierContent({ dossier }: { dossier: Dossier }) {
  const { report, design, baseline } = dossier, trials = dossier.trials ?? [];
  const results = trials.flatMap((trial) => (trial.results ?? []).map((row) => ({ ...row, batch: trial.batchCode ?? "" })));
  const series = (dossier.studies ?? []).flatMap((study) => (study.series ?? []).filter((row) => row.points?.length).map((row) => ({ ...row, study: study.code ?? "" })));
  return <div className="min-w-0 space-y-8">
    <Section title="The project"><Facts facts={[["Project", [dossier.projectCode, dossier.projectTitle].filter(Boolean).join(" · ")], ["Product", [dossier.productCode, dossier.productName].filter(Boolean).join(" · ") || "Not linked yet"], ["Purpose", word(projectPurposes, dossier.purpose)], ["Status", word(projectStatuses, dossier.status)], ["Compiled", formatDateTime(dossier.compiledAt)], ["Objective", dossier.objective]]} />
      {baseline ? <Listed title={`Formula before this project${baseline.masterFormulaNumber ? `, master formula ${baseline.masterFormulaNumber}` : ""}`} rows={baseline.lines} defs={bomDefs} empty="The product had no bill of materials." /> : null}</Section>
    <Section title="Pharmaceutical development report">{report ? <DocumentEditor kind={DocumentKind.developmentReport} content={{ developmentReport: report }} projectId={dossier.rndProjectId ?? ""} /> : <p className="text-sm text-muted-foreground">The development report has not been written.</p>}</Section>
    <Section title="Product design">{design ? <DocumentEditor kind={DocumentKind.design} content={{ productDesign: design }} projectId={dossier.rndProjectId ?? ""} /> : <p className="text-sm text-muted-foreground">The product design has not been written.</p>}</Section>
    <Section title="Formulation development">{(dossier.formulas ?? []).map((formula) => <Fragment key={formula.id}><Listed title={`Version ${formula.version ?? "?"}, ${word(formulaStatuses, formula.status).toLowerCase()}${formula.changeReason ? `: ${formula.changeReason}` : ""}`} rows={formula.lines} defs={formulaOnly} empty="No materials." /></Fragment>)}{dossier.formulas?.length ? null : <p className="text-sm text-muted-foreground">No formulas.</p>}</Section>
    <Section title="Manufacturing process development"><Listed title="Procedures" rows={dossier.procedures} defs={procedureDefs} empty="No procedures." /><Listed title="Batches made" rows={trials} defs={trialDefs} empty="No batches." /><Listed title="Parameter ranges used" rows={dossier.parameterRanges} defs={rangeDefs} empty="No parameters recorded." /><Listed title="Batch results" rows={results} defs={resultDefs} empty="No results." /></Section>
    <Section title="Analytical methods"><Listed title="Methods" rows={dossier.methods} defs={methodDefs} empty="No methods." /></Section>
    <Section title="Stability"><Listed title="Studies" rows={dossier.studies} defs={studyDefs} empty="No studies." /><Listed title="Stability results" rows={series} defs={seriesDefs} empty="No results." /></Section>
    <Section title="Technology transfer"><Listed title="Transfers" rows={dossier.transfers} defs={transferDefs} empty="No transfers." /></Section>
    <Section title="Deviations"><Listed title="Deviations" rows={dossier.deviations} defs={deviationDefs} empty="No deviations." /></Section>
  </div>;
}

function DossierView({ dossier }: { dossier: Dossier }) {
  const name = dossier.projectCode ?? "Project", access = useAccess(), missing = dossier.missing ?? [];
  return <section className="page-fill">
    <PageHeader title="Development dossier" crumbs={[{ label: "Projects", to: paths.projects }, { label: name, ...(access.allows(keys.viewProjects) ? { to: paths.project(dossier.rndProjectId) } : {}) }, { label: "Dossier" }]} actions={<PrintButton preview={(done) => <PrintPreviewDialog title={`${name} development dossier`} landscape note={missing.length ? `Not complete: ${missing.join(" ")}` : null} onClose={done}>
      <PrintHeader title="Development dossier" reference={name} aside={<p>{missing.length ? "Not complete" : "Complete"}</p>} /><PrintMode value><DossierContent dossier={dossier} /></PrintMode></PrintPreviewDialog>} />} />
    <p className="text-sm text-muted-foreground">Gathered from the records in the order of CTD section 3.2.P.2. To change something, correct the record it comes from.</p>
    {missing.length ? <Panel title="Still missing"><ul className="list-disc space-y-1 pl-5 text-sm">{missing.map((line) => <li key={line}>{line}</li>)}</ul></Panel> : null}<DossierContent dossier={dossier} />
  </section>;
}
export function DossierPage() {
  const { id = "" } = useParams();
  return <Loaded query={rndApi.useGetApiV1RndProjectsByIdDossierQuery({ ...audit, id })} title="Dossier" list={{ label: "Projects", to: paths.projects }}>{(dossier) => <DossierView dossier={dossier} />}</Loaded>;
}

import { useEffect, useMemo, type ReactNode } from "react";
import { useForm, useWatch } from "react-hook-form";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { apiErrorMessage } from "@/shared/errors/api-error-message";
import { FormWizard, type WizardField } from "@/shared/forms/form-wizard";
import { InputTypes } from "@/shared/forms/input-types";
import type { ReportBook } from "@/shared/reports/report-data";
import { ReportResults } from "@/shared/reports/report-results";
import { Skeleton, SkeletonRegion } from "@/shared/skeleton/skeleton";
import { allDepartments, allProducts, filterDefaults, limitChoices, productionQuery, type ProductionFilters } from "../lib/production-filters";
import type { SummaryFact } from "../lib/production-report";
import { reportsAudit } from "../lib/report-model";
import type { ProductionReportData } from "../schemas/production-report";
import { FigureTable } from "./figure-table";

/** A report is a snapshot: it is read again when somebody asks, not whenever the window comes to the front. */
export const snapshot = { refetchOnFocus: false, refetchOnReconnect: false, refetchOnMountOrArgChange: true } as const;

/** The days, department, product and limit of a production report, and what to ask the server for. */
export function useProductionFilters() {
  const form = useForm<ProductionFilters>({ defaultValues: filterDefaults() });
  const [days, department, product, limit] = useWatch({ control: form.control, name: ["days", "department", "product", "limit"] });
  // A product of another department would show an empty report.
  const { setValue } = form;
  useEffect(() => { setValue("product", allProducts); }, [department?.value, setValue]);
  const query = useMemo(() => { const asked = productionQuery({ days, department, product }); return asked ? { ...reportsAudit, ...asked } : null; }, [days, department, product]);
  return { form, query, limit: Number(limit?.value ?? 2) };
}

interface Answer<TRaw> { data?: TRaw | undefined; currentData?: TRaw | undefined; error?: Parameters<typeof apiErrorMessage>[0]; isFetching: boolean; refetch: () => object }
interface Snapshot<T> { choices: T | null; report: T | null; busy: boolean; error: string | null; refetch: () => void }
/** The answer as this app reads it. The choices stay while another report loads, so the form keeps its lists. */
export function useSnapshot<TRaw, TSchema extends z.ZodType<ProductionReportData>>(query: Answer<TRaw>, schema: TSchema): Snapshot<z.output<TSchema>> {
  const latest = useMemo(() => query.data ? schema.safeParse(query.data) : null, [query.data, schema]);
  return {
    choices: latest?.success ? latest.data : null, report: query.currentData && latest?.success ? latest.data : null, busy: query.isFetching, refetch: () => void query.refetch(),
    error: query.error ? apiErrorMessage(query.error) : latest && !latest.success ? "The server returned a report this app could not read." : null,
  };
}

function Results({ book, summary, empty, busy, refresh }: { book: ReportBook; summary: readonly SummaryFact[]; empty: string; busy: boolean; refresh: () => void }) {
  const formulas = book.sheets.at(-1);
  return <ReportResults book={book} actions={<Button type="button" variant="outline" disabled={busy} onClick={refresh}>{busy ? "Refreshing…" : "Refresh"}</Button>}>
    <div className="space-y-5">
      <dl aria-label="Summary" className="grid grid-cols-[repeat(auto-fit,minmax(11rem,1fr))] gap-3">{summary.map((fact) => <div key={fact.label} className="rounded-lg border bg-card p-3">
        <dt className="text-muted-foreground">{fact.label}</dt><dd><span className="text-lg font-semibold tabular-nums">{fact.value}</span><p className="text-muted-foreground">{fact.note}</p></dd></div>)}</dl>
      {book.sheets.slice(1, -1).map((sheet) => <section key={sheet.name} aria-label={`${sheet.name} section`} className="space-y-2"><h2 className="font-semibold">{sheet.name}</h2><FigureTable sheet={sheet} empty={empty} /></section>)}
      {formulas ? <section aria-label={formulas.name} className="space-y-2"><h2 className="font-semibold">{formulas.name}</h2>
        <dl className="divide-y rounded-lg border">{formulas.rows.map((row) => <div key={row.id} className="grid gap-x-4 px-3 py-2 sm:grid-cols-[10rem_1fr]"><dt className="font-medium">{String(row.cells[0])}</dt><dd className="text-muted-foreground">{String(row.cells[1])}</dd></div>)}</dl></section> : null}
    </div>
  </ReportResults>;
}

/** The filters and the results of one production report. The first sheet of the book is the summary and the last one says how the figures are worked out. */
export function ProductionReport<T extends ProductionReportData>({ filters: { form, query }, answer: { choices, report, busy, error, refetch }, withLimit = false, book, summary, empty }: {
  filters: ReturnType<typeof useProductionFilters>; answer: Snapshot<T>; withLimit?: boolean; book: (report: T) => ReportBook; summary: (report: T) => readonly SummaryFact[]; empty: string;
}) {
  const shown = useMemo(() => report ? { book: book(report), summary: summary(report) } : null, [report, book, summary]);
  const options = (items: ProductionReportData["departments"]) => items.map((item) => ({ value: item.id, label: item.name }));
  const fields: WizardField<ProductionFilters>[] = [
    { type: InputTypes.RANGE, name: "days", label: "Days" },
    ...(choices?.ownDepartmentOnly ? [] : [{ type: InputTypes.SELECT, mode: "single", source: "sync", searchable: true, name: "department", label: "Department", options: [allDepartments, ...options(choices?.departments ?? [])] }] satisfies WizardField<ProductionFilters>[]),
    { type: InputTypes.SELECT, mode: "single", source: "sync", name: "product", label: "Product", searchable: true, options: [allProducts, ...options(choices?.products ?? [])] },
    ...(withLimit ? [{ type: InputTypes.SELECT, mode: "single", source: "sync", name: "limit", label: "Mark above", options: limitChoices }] satisfies WizardField<ProductionFilters>[] : []),
  ];
  let body: ReactNode = <SkeletonRegion label="Loading the report"><Skeleton className="h-64 w-full" /></SkeletonRegion>;
  if (!query) body = <p role="status" className="text-muted-foreground">Choose the first and the last day.</p>;
  else if (error) body = <div role="alert" className="space-y-2"><p>{error}</p><Button type="button" size="sm" variant="outline" onClick={refetch}>Retry</Button></div>;
  else if (shown) body = <Results {...shown} empty={empty} busy={busy} refresh={refetch} />;
  return <div className="space-y-4">
    <FormWizard form={form} fields={fields} className="sm:grid-cols-2 lg:grid-cols-4" />
    {choices?.ownDepartmentOnly ? <p className="text-muted-foreground">You see the batches of your own department, {choices.departmentName}.</p> : null}
    {body}
  </div>;
}

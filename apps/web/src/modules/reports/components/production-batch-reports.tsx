import { skipToken } from "@reduxjs/toolkit/query";
import { reportsApi } from "@/shared/api/generated/reports";
import { timeBook, timeSummary } from "../lib/batch-time";
import { yieldBook, yieldSummary } from "../lib/batch-yield";
import { packagingBook, packagingSummary } from "../lib/packaging-use";
import { plannedBook, plannedSummary } from "../lib/planned-output";
import { batchTimeSchema } from "../schemas/batch-time";
import { batchYieldSchema } from "../schemas/batch-yield";
import { packagingUseSchema } from "../schemas/packaging-use";
import { plannedOutputSchema } from "../schemas/planned-output";
import { ProductionReport, snapshot, useProductionFilters, useSnapshot } from "./production-report";

/** What packed batches gave against their expected yield, and where the difference arose. */
export function BatchYieldReport() {
  const filters = useProductionFilters(), { query, limit } = filters;
  const answer = useSnapshot(reportsApi.useGetApiV1ReportProductionBatchYieldQuery(query ? { ...query, limit } : skipToken, snapshot), batchYieldSchema);
  return <ProductionReport filters={filters} answer={answer} withLimit book={yieldBook} summary={yieldSummary} empty="No batch was packed in these days" />;
}

/** Batches planned to end in a period, what was packed, and what is late or missing. */
export function PlannedOutputReport() {
  const filters = useProductionFilters(), { query } = filters;
  const answer = useSnapshot(reportsApi.useGetApiV1ReportProductionPlannedOutputQuery(query ?? skipToken, snapshot), plannedOutputSchema);
  return <ProductionReport filters={filters} answer={answer} book={plannedBook} summary={plannedSummary} empty="No batch was planned to end in these days" />;
}

/** Packaging material received for packed batches and what became of it. */
export function PackagingUseReport() {
  const filters = useProductionFilters(), { query, limit } = filters;
  const answer = useSnapshot(reportsApi.useGetApiV1ReportProductionPackagingUseQuery(query ? { ...query, limit } : skipToken, snapshot), packagingUseSchema);
  return <ProductionReport filters={filters} answer={answer} withLimit book={packagingBook} summary={packagingSummary} empty="No packaging material was recorded in these days" />;
}

/** How long batches took, step by step, and where they wait. */
export function BatchTimeReport() {
  const filters = useProductionFilters(), { query } = filters;
  const answer = useSnapshot(reportsApi.useGetApiV1ReportProductionBatchTimeQuery(query ?? skipToken, snapshot), batchTimeSchema);
  return <ProductionReport filters={filters} answer={answer} book={timeBook} summary={timeSummary} empty="No batches" />;
}

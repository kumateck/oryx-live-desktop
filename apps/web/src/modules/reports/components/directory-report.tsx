import { Button } from "@/components/ui/button";
import { ReportResults } from "@/shared/reports/report-results";
import { Skeleton, SkeletonRegion } from "@/shared/skeleton/skeleton";
import { useReportRunner } from "../hooks/use-report-runner";
import type { ReportDefinition } from "../lib/report-model";
import { emptyReportFilters } from "../schemas/report-filters";

export function DirectoryReport({ definition }: { definition: ReportDefinition }) {
  const report = useReportRunner(definition);
  const generate = <Button variant={report.book ? "outline" : "default"} disabled={report.busy}
    onClick={() => void report.run(emptyReportFilters())}>{report.book ? "Refresh report" : "Generate report"}</Button>;
  return <div className="space-y-4">
    {!report.book || report.busy ? generate : null}
    {report.error ? <p role="alert" className="text-sm text-destructive">{report.error}</p> : null}
    {report.busy ? <SkeletonRegion label="Generating report"><Skeleton className="h-48 w-full" /></SkeletonRegion>
      : report.book ? <ReportResults book={report.book} actions={generate} printOnly /> : null}
  </div>;
}

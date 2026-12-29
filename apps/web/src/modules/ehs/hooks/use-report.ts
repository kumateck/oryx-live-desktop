import { useMemo } from "react";
import { useReportQuery } from "../api/report-api";
import type { ReportKind } from "../lib/reports";
import { reportSchema } from "../schemas/report-schema";

/** One incident or observation as the server sent it, or null when it cannot be read. */
export function useReport(kind: ReportKind, id: string) {
  const query = useReportQuery(kind, id);
  const report = useMemo(() => { const parsed = reportSchema.safeParse(query.data); return parsed.success ? parsed.data : null; }, [query.data]);
  return { query, report };
}

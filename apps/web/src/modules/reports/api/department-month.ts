import type { ApiDispatch } from "@/shared/api/api-provider";
import { reportsApi } from "@/shared/api/generated/reports";
import { departmentMonthSheet } from "../lib/department-month-sheets";
import { reportsAudit, type ReportOutput } from "../lib/report-model";
import { singleReportFilters } from "../lib/selections";
import { departmentMonthSchema } from "../schemas/department-month";
import type { ReportFilters } from "../schemas/report-filters";
import { reportRequest } from "./request";

/** The finished goods department's monthly report: one page for the chosen department, or a page for each. */
export async function loadDepartmentMonth(dispatch: ApiDispatch, filters: ReportFilters, signal: AbortSignal): Promise<ReportOutput> {
  const selected = singleReportFilters(filters);
  const match = /^(\d{4})-(\d{2})$/.exec(selected.month ?? "");
  if (!match) throw new Error("Choose a month.");
  const year = Number(match[1]), month = Number(match[2]);
  const report = departmentMonthSchema.parse(await reportRequest(dispatch(reportsApi.endpoints.getFinishedGoodsTransfersByDepartment.initiate({ ...reportsAudit, year, month,
    ...(selected.department ? { departmentId: selected.department.value } : {}) }, { subscribe: false, forceRefetch: true })), signal));
  if (report.year !== year || report.month !== month || (selected.department && report.departmentId !== selected.department.value))
    throw new Error("The returned report does not match the requested month or department.");
  const name = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }).format(Date.UTC(year, month - 1, 1));
  const left = report.unconvertedTransfers;
  const departments = report.departments.length ? report.departments : [{ departmentId: report.departmentId ?? null, departmentName: report.departmentName ?? "All departments",
    firstReceivedAt: null, lastReceivedAt: null, loadings: [], rows: [] }];
  return { title: `Finished goods report · ${name} · ${report.departmentName ?? "All departments"}`, generatedAt: report.generatedAt,
    sheets: departments.map((department) => departmentMonthSheet(department, report.customers, name)),
    warnings: left > 0 ? [`${left} ${left === 1 ? "transfer is" : "transfers are"} left out because the packing style does not say how many units fill a pack.`] : [] };
}

import type { ApiDispatch } from "@/shared/api/api-provider";
import { reportsApi } from "@/shared/api/generated/reports";
import { customerInvoiceSheet, invoiceMonth } from "../lib/customer-invoice-sheet";
import { ReportKey, reportsAudit, type ReportOutput } from "../lib/report-model";
import { singleReportFilters } from "../lib/selections";
import { customerInvoicesSchema } from "../schemas/customer-invoices";
import type { ReportFilters } from "../schemas/report-filters";
import { reportRequest } from "./request";

/** One customer's invoices: a whole year grouped by month, or a single month. */
export async function loadCustomerInvoices(dispatch: ApiDispatch, key: ReportKey, filters: ReportFilters, signal: AbortSignal): Promise<ReportOutput> {
  const selected = singleReportFilters(filters), yearly = key === ReportKey.CustomerInvoicesYear;
  if (!selected.customer) throw new Error("Choose a customer.");
  const match = yearly ? /^(\d{4})$/.exec(selected.year?.value ?? "") : /^(\d{4})-(\d{2})$/.exec(selected.month ?? "");
  if (!match) throw new Error(yearly ? "Choose a year." : "Choose a month.");
  const customerId = selected.customer.value, year = Number(match[1]), month = yearly ? null : Number(match[2]);
  const report = customerInvoicesSchema.parse(await reportRequest(dispatch(reportsApi.endpoints.getCustomerInvoicesReport.initiate({ ...reportsAudit, customerId, year,
    ...(month === null ? {} : { month }) }, { subscribe: false, forceRefetch: true })), signal));
  if (report.customerId !== customerId || report.year !== year || report.month !== month) throw new Error("The returned report does not match the requested customer or period.");
  const period = month === null ? String(year) : invoiceMonth(year, month);
  return { title: `${report.customerName ?? selected.customer.label} · Invoices ${period}`, generatedAt: report.generatedAt, sheets: [customerInvoiceSheet(report.rows, period, yearly)] };
}

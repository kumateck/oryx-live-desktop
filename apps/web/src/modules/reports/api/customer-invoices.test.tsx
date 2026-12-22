// @vitest-environment jsdom
import { configureStore } from "@reduxjs/toolkit";
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { api } from "@/shared/api/base-api";
import { createReportWorkbook } from "@/shared/reports/export-workbook";
import { GroupedReportTable } from "@/shared/reports/grouped-report-table";
import { ReportKey } from "../lib/report-model";
import { emptyReportFilters } from "../schemas/report-filters";
import { loadCommercialReport } from "./commercial-reports";

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
const customer = { value: "44444444-4444-4444-8444-444444444444", label: "International Trade" };
const invoice = (invoicedAt: string, invoiceNumber: string, amount: number, departmentName: string, currency = "USD") => ({ invoicedAt, invoiceNumber, amount, departmentId: departmentName, departmentName, currencyId: currency, currency });
const january = invoice("2026-01-21T09:00:00Z", "ENT/NT/0010126", 18_910, "Tablet");
const february = [invoice("2026-02-04T09:00:00Z", "ENT/NL/0020226", 1_250.5, "Syrup"), invoice("2026-02-20T09:00:00Z", "ENT/NT/0030226", 700, "Tablet", "GHS")];
const report = (rows: object[], month: number | null = null) => ({ customerId: customer.value, customerName: customer.label, year: 2026, month, generatedAt: "2026-12-22T08:00:00Z", rows });
const setup = (body: object) => {
  const fetcher = vi.fn<typeof fetch>(async () => Response.json(body)); vi.stubGlobal("fetch", fetcher);
  const redux = configureStore({ reducer: { [api.reducerPath]: api.reducer }, middleware: (defaults) => defaults().concat(api.middleware) });
  const load = (key: ReportKey, filters = {}) => loadCommercialReport(redux.dispatch, key, { ...emptyReportFilters(), customer, year: { value: "2026", label: "2026" }, month: "2026-02", ...filters }, new AbortController().signal);
  const query = () => { const request = fetcher.mock.calls[0]?.[0]; if (!(request instanceof Request)) throw new Error("Missing API request"); return Object.fromEntries(new URL(request.url).searchParams); };
  return { load, query };
};

it("groups a year's invoices by month, with totals that never mix currencies", async () => {
  const { load, query } = setup(report([january, ...february]));
  const output = await load(ReportKey.CustomerInvoicesYear); const sheet = output.sheets[0];
  expect(query()).toEqual({ customerId: customer.value, year: "2026" });
  expect(output.title).toBe("International Trade · Invoices 2026");
  expect(sheet?.columns).toEqual(["Date", "Narration", "Invoice number", "Amount (USD)", "Amount (GHS)", "Department"]);
  expect(sheet?.rows.map((row) => row.cells)).toEqual([
    ["January 2026"], ["21 Jan 2026", "SALES", "ENT/NT/0010126", 18_910, "", "Tablet"], ["Total for January 2026", "", "", 18_910, "", ""],
    ["February 2026"], ["4 Feb 2026", "SALES", "ENT/NL/0020226", 1_250.5, "", "Syrup"], ["20 Feb 2026", "SALES", "ENT/NT/0030226", "", 700, "Tablet"], ["Total for February 2026", "", "", 1_250.5, 700, ""],
    ["Total for 2026", "", "", 20_160.5, 700, ""]]);
});

it("lists one month without month headings, and an empty month without a total", async () => {
  const { load, query } = setup(report(february.slice(0, 1), 2));
  const output = await load(ReportKey.CustomerInvoicesMonth);
  expect(query()).toEqual({ customerId: customer.value, year: "2026", month: "2" });
  expect(output.title).toBe("International Trade · Invoices February 2026");
  expect(output.sheets[0]?.rows.map((row) => row.cells)).toEqual([["4 Feb 2026", "SALES", "ENT/NL/0020226", 1_250.5, "Syrup"], ["Total for February 2026", "", "", 1_250.5, ""]]);
  const empty = await setup(report([], 2)).load(ReportKey.CustomerInvoicesMonth);
  expect([empty.sheets[0]?.rows, empty.sheets[0]?.columns]).toEqual([[], ["Date", "Narration", "Invoice number", "Amount", "Department"]]);
});

it("needs a customer and a period, and refuses an answer for another customer or period", async () => {
  await expect(setup(report([])).load(ReportKey.CustomerInvoicesYear, { customer: null })).rejects.toThrow("Choose a customer.");
  await expect(setup(report([])).load(ReportKey.CustomerInvoicesYear, { year: null })).rejects.toThrow("Choose a year.");
  await expect(setup(report([], 3)).load(ReportKey.CustomerInvoicesMonth)).rejects.toThrow("does not match");
  await expect(setup({ ...report([]), customerId: "another" }).load(ReportKey.CustomerInvoicesYear)).rejects.toThrow("does not match");
});

it("shows and exports amounts with two decimals under one row of column names", async () => {
  const output = await setup(report([january, ...february])).load(ReportKey.CustomerInvoicesYear); const sheet = output.sheets[0]; if (!sheet?.columnGroups) throw new Error("Missing sheet");
  render(<GroupedReportTable sheet={sheet} groups={sheet.columnGroups} />);
  expect(within(screen.getByRole("row", { name: /ENT\/NL\/0020226/ })).getByText("1,250.50")).toBeTruthy();
  expect(screen.getAllByRole("columnheader")).toHaveLength(6);
  const { default: ExcelJS } = await import("exceljs"); const book = new ExcelJS.Workbook();
  await book.xlsx.load(await createReportWorkbook({ title: "t", generatedAt: "2026-12-22T08:00:00Z", filters: [], warnings: [], sheets: output.sheets }, null));
  const page = book.getWorksheet("Invoices 2026");
  expect([page?.getCell("A1").value, page?.getCell("A2").value, page?.getCell("D3").value, page?.getCell("D3").numFmt, page?.getCell("A4").font.bold]).toEqual(["Date", "January 2026", 18_910, "#,##0.00", true]);
});

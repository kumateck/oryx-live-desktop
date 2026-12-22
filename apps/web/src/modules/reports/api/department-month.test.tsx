// @vitest-environment jsdom
import { configureStore } from "@reduxjs/toolkit";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { api } from "@/shared/api/base-api";
import { createReportWorkbook } from "@/shared/reports/export-workbook";
import { GroupedReportTable } from "@/shared/reports/grouped-report-table";
import { ownReportBook } from "@/shared/reports/report-data";
import { ReportResults } from "@/shared/reports/report-results";
import { ReportKey } from "../lib/report-model";
import { emptyReportFilters } from "../schemas/report-filters";
import { loadCommercialReport } from "./commercial-reports";

vi.mock("@/shared/auth/session-provider", () => ({ useCurrentUser: () => null, useSession: () => ({ accessContext: { state: "anonymous" }, allowsNow: () => false }) }));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
const row = (section: number, productName: string, packsPerShipper: number, packs: number, loaded: [string, number][], warehouse: number, otherChanges = 0) => ({ section, productId: productName, productName, packingStyle: "style",
  packsPerShipper, batches: 2, packs, loaded: loaded.map(([customerId, amount]) => ({ customerId, packs: amount })), warehouse, otherChanges });
const beta = { departmentId: "44444444-4444-4444-8444-444444444444", departmentName: "Beta", firstReceivedAt: "2026-11-03T09:00:00Z", lastReceivedAt: "2026-11-28T09:00:00Z",
  loadings: [{ customerId: "export", firstLoadedAt: "2026-11-06T09:00:00Z", lastLoadedAt: "2026-11-28T09:00:00Z" }],
  rows: [row(0, "Amoxicillin 250mg", 60, 731_940, [["export", 377_820]], 354_120), row(2, "Amoxicillin 500mg", 20, 49_450, [["export", 49_450]], 0)] };
const report = { year: 2026, month: 11, departmentId: null, departmentName: null, generatedAt: "2026-12-22T08:00:00Z", unconvertedTransfers: 1,
  customers: [{ id: "export", name: "Export" }, { id: "tpl", name: "TPL" }], departments: [beta, { ...beta, departmentId: null, departmentName: "Tablets", rows: [row(0, "Ozin", 330, 1000, [["tpl", 700]], 280, -20)] }] };
const setup = (body: object) => {
  const fetcher = vi.fn<typeof fetch>(async () => Response.json(body)); vi.stubGlobal("fetch", fetcher);
  const redux = configureStore({ reducer: { [api.reducerPath]: api.reducer }, middleware: (defaults) => defaults().concat(api.middleware) });
  const load = (filters = {}) => loadCommercialReport(redux.dispatch, ReportKey.DepartmentTransfers, { ...emptyReportFilters(), month: "2026-11", ...filters }, new AbortController().signal);
  return { fetcher, load };
};

it("gives each department its own page, with only the sections and columns it needs", async () => {
  const { load, fetcher } = setup(report);
  const output = await load();
  const request = fetcher.mock.calls[0]?.[0]; if (!(request instanceof Request)) throw new Error("Missing API request");
  expect(Object.fromEntries(new URL(request.url).searchParams)).toEqual({ year: "2026", month: "11" });
  expect([output.title, output.sheets.map((sheet) => sheet.name)]).toEqual(["Finished goods report · November 2026 · All departments", ["Beta", "Tablets"]]);
  expect(output.sheets[0]?.rows.map((item) => item.cells)).toEqual([
    [1, "Amoxicillin 250mg", 2, 12_199, 0, 731_940, 6_297, 0, 0, 0, 5_902, 0], ["Earlier products in stock or loaded in November 2026"], [1, "Amoxicillin 500mg", 2, 2_472, 10, 49_450, 2_472, 10, 0, 0, 0, 0],
    ["Received from production: 3 Nov 2026 to 28 Nov 2026"], ["Loaded for Export: 6 Nov 2026 to 28 Nov 2026"]]);
  expect(output.sheets[0]?.columns).toContain("Export shippers");
  // Only the department with a correction has that column: 1,000 - 20 = 700 loaded + 280 in the warehouse.
  expect([output.sheets[0]?.columns.includes("Corrections packs"), output.sheets[1]?.columns.includes("Corrections packs")]).toEqual([false, true]);
  expect(output.warnings).toEqual(["1 transfer is left out because the packing style does not say how many units fill a pack."]);
});

it("asks for the chosen department alone and refuses an answer for another month", async () => {
  const department = { value: beta.departmentId, label: "Beta" };
  const one = setup({ ...report, departmentId: beta.departmentId, departmentName: "Beta", departments: [] });
  const output = await one.load({ department });
  expect([output.title, output.sheets[0]?.name, output.sheets[0]?.rows]).toEqual(["Finished goods report · November 2026 · Beta", "Beta", []]);
  await expect(setup({ ...report, month: 10 }).load()).rejects.toThrow("does not match");
  await expect(setup(report).load({ department })).rejects.toThrow("does not match");
});

it("shows and exports each customer's columns under the customer's name", async () => {
  const output = await setup(report).load(); const sheet = output.sheets[0]; if (!sheet?.columnGroups) throw new Error("Missing groups");
  render(<GroupedReportTable sheet={sheet} groups={sheet.columnGroups} />);
  expect(screen.getByRole("columnheader", { name: "Export" }).getAttribute("colspan")).toBe("2");
  expect(within(screen.getByRole("row", { name: /Amoxicillin 250mg/ })).getByText("5,902")).toBeTruthy();
  const { default: ExcelJS } = await import("exceljs"); const book = new ExcelJS.Workbook();
  await book.xlsx.load(await createReportWorkbook({ title: "t", generatedAt: report.generatedAt, filters: [], warnings: [], sheets: output.sheets }, null));
  const page = book.getWorksheet("Beta");
  expect([page?.getCell("G1").value, page?.getCell("H1").master.address, page?.getCell("G2").value, page?.getCell("G3").value, page?.getCell("A4").value]).toEqual(["Export", "G1", "Shippers", 6_297, "Earlier products in stock or loaded in November 2026"]);
});

it("lets each department's report be exported alone, under its own name", async () => {
  const output = await setup(report).load(); const sheet = output.sheets[1]; if (!sheet?.ownReport) throw new Error("Missing report");
  const book = { title: output.title ?? "", generatedAt: report.generatedAt, filters: [{ label: "Month", value: "November 2026" }, { label: "Department", value: "All" }], warnings: [], sheets: output.sheets };
  const own = ownReportBook(book, sheet, sheet.ownReport);
  expect([own.title, own.sheets.map((item) => item.name), own.filters.map((filter) => filter.value)]).toEqual(["Finished goods report · November 2026 · Tablets", ["Tablets"], ["November 2026", "Tablets"]]);
});

it("shows one department at a time in tabs", async () => {
  const output = await setup(report).load();
  render(<ReportResults book={{ title: "t", generatedAt: report.generatedAt, filters: [], warnings: [], sheets: output.sheets }} />);
  expect([screen.getByRole("table").getAttribute("aria-label"), screen.getByRole("button", { name: "Export all Excel" }) !== null]).toEqual(["Beta", true]);
  await userEvent.click(screen.getByRole("tab", { name: "Tablets" }));
  expect(screen.getByRole("table").getAttribute("aria-label")).toBe("Tablets");
});

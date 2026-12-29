// @vitest-environment jsdom
import { cleanup, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, expect, it } from "vitest";
import { mountSettings, settingsBackend } from "@/modules/settings-support/testing";
import { reportCsv } from "@/shared/reports/export-csv";
import { createReportWorkbook } from "@/shared/reports/export-workbook";
import { forgetSession } from "@/test/backend";
import { allGroups, riskBook } from "../lib/expiry-risk";
import { expiryRiskSchema } from "../schemas/expiry-risk";
import { expiryRiskSample as sample } from "./expiry-risk.sample";
import { ReportPage } from "./report-page";

// jsdom has none of these, and the select needs them.
beforeAll(() => { HTMLElement.prototype.hasPointerCapture = () => false; HTMLElement.prototype.scrollIntoView = () => undefined; });
afterEach(() => { cleanup(); forgetSession(); });
const key = "CanViewExpiryRiskReport", path = "/api/v1/report/expiry-risk";
const open = (answer: () => Response, permissions = [key]) => { const calls = settingsBackend(permissions, answer); mountSettings(<ReportPage slug="expiry-risk" />); return calls; };

it("shows the value, what will be left and why a figure is missing", async () => {
  const calls = open(() => Response.json(sample));
  const table = within(await screen.findByRole("table", { name: "Batches" }));
  const first = within(table.getByText("Batch FIRST").closest("tr") as HTMLElement);
  expect(first.getByText("Aug 2026")).toBeTruthy(); expect(first.getByText("60 days left")).toBeTruthy(); expect(first.getByText("100 kg")).toBeTruthy();
  expect(first.getByText("1,250.00")).toBeTruthy(); expect(first.getByText("12.50 per kg")).toBeTruthy(); expect(first.getByText("30 kg")).toBeTruthy(); expect(first.getByText("40 kg")).toBeTruthy(); expect(first.getByText("500.00")).toBeTruthy();
  const unused = within(table.getByText("Batch UNUSED").closest("tr") as HTMLElement);
  expect(unused.getByText("No supplier invoice is linked to this batch.")).toBeTruthy(); expect(unused.getByText("No use recorded in the period")).toBeTruthy(); expect(unused.queryByText("0.00")).toBeNull();
  const totals = within(screen.getByRole("table", { name: "Totals" }));
  expect(within(totals.getByRole("row", { name: /^3 to 6 months/ })).getAllByText("Not known")).toHaveLength(2);
  expect(within(totals.getByRole("row", { name: /^All/ })).getByText("1,312.50")).toBeTruthy(); expect(within(totals.getByRole("row", { name: /^All/ })).getByText("562.50")).toBeTruthy();
  expect(within(screen.getByRole("table", { name: "Cannot be used now" })).getByText("Not released by quality control yet")).toBeTruthy();
  expect(screen.getByText("3 more batches expire after 12 months.")).toBeTruthy();
  expect(screen.getByText(/Quantity − what will be used before the batch expires/)).toBeTruthy();
  const query = new URLSearchParams(calls[0]?.query);
  expect([calls[0]?.path, calls[0]?.module, query.get("months") ?? query.get("Months"), query.get("useMonths") ?? query.get("UseMonths")]).toEqual([path, "Reports", "12", "6"]);
});

it("asks again when a filter changes and offers only stores of the chosen department", async () => {
  const calls = open(() => Response.json(sample));
  await screen.findByRole("table", { name: "Batches" });
  await userEvent.click(await screen.findByRole("combobox", { name: /^Department/ }));
  await userEvent.type(await screen.findByRole("combobox", { name: "Search Department" }), "Liqu");
  await userEvent.click(await screen.findByRole("option", { name: "Liquids" }));
  await waitFor(() => expect(calls.at(-1)?.query.toLowerCase()).toContain("departmentid=d2"));
  await userEvent.click(await screen.findByRole("combobox", { name: /^Store/ }));
  expect((await screen.findAllByRole("option")).map((option) => option.textContent)).toEqual(["All stores", "Liquid store"]);
});

it("tells somebody who sees one department which one it is", async () => {
  open(() => Response.json({ ...sample, departmentId: "d1", departmentName: "Tablets", departments: sample.departments.slice(0, 1) }));
  expect(await screen.findByText("You see the stock of your own department, Tablets.")).toBeTruthy();
  expect(screen.queryByRole("combobox", { name: /^Department/ })).toBeNull();
});

it("stays closed without its own key and asks the server for nothing", async () => {
  const calls = open(() => Response.json(sample), ["CanViewExpiredStockReport", "CanViewExpiryAcrossDepartments"]);
  await waitFor(() => expect(document.body.textContent).toMatch(/access/i));
  expect(screen.queryByRole("heading", { name: "Expiry risk" })).toBeNull();
  expect(calls.filter((call) => call.path === path)).toEqual([]);
});

it("shows a failure with a way to try again", async () => {
  let works = false;
  open(() => works ? Response.json(sample) : new Response(null, { status: 500 }));
  const retry = await screen.findByRole("button", { name: "Retry" });
  expect(screen.queryByRole("table", { name: "Batches" })).toBeNull();
  works = true; await userEvent.click(retry);
  expect(await screen.findByRole("table", { name: "Batches" })).toBeTruthy();
});

it("prints the snapshot on the screen without asking again", async () => {
  const calls = open(() => Response.json(sample));
  await screen.findByRole("table", { name: "Batches" });
  const before = calls.filter((call) => call.path === path).length;
  await userEvent.click(screen.getByRole("button", { name: "Print" }));
  const print = within(await screen.findByRole("dialog", { name: /Expiry risk/ }));
  expect(print.getByText("Batch FIRST")).toBeTruthy(); expect(print.getAllByText("40 kg").length).toBeGreaterThan(0); expect(print.getByText("Batch WAITING")).toBeTruthy();
  expect(print.getByText("Value at risk", { selector: "dt" })).toBeTruthy(); expect(print.getByText("Last 6 months")).toBeTruthy();
  expect(calls.filter((call) => call.path === path)).toHaveLength(before);
});

it("exports the same figures, with numbers as numbers and an unknown amount left empty", async () => {
  const report = expiryRiskSchema.parse(sample), book = riskBook(report);
  expect(book.sheets.map((sheet) => sheet.name)).toEqual(["Totals", "Batches", "Cannot be used now", "Use periods", "How it is worked out"]);
  const batchSheet = book.sheets[1]; if (!batchSheet) throw new Error("The book has a sheet of batches");
  const cell = (row: number, column: string) => batchSheet.rows[row]?.cells[batchSheet.columns.indexOf(column)];
  expect([cell(1, "Batch"), cell(1, "Unit cost (USD)"), cell(1, "Cost is per"), cell(1, "Value (USD)"), cell(1, "Value at risk (USD)"), cell(1, "Expiry or retest")]).toEqual(["FIRST", 12.5, "kg", 1250, 500, "Aug 2026"]);
  expect([cell(2, "Value (USD)"), cell(2, "Value at risk (USD)"), cell(2, "Left at expiry"), cell(2, "Why no estimate")]).toEqual([null, null, null, "No use recorded in the period"]);
  expect(allGroups(report.groups)).toMatchObject({ batches: 4, value: 1312.5, leftValue: 562.5, notCosted: 2, notEstimated: 1, notEstimatedValue: null });
  expect(allGroups(report.groups.filter((group) => group.group >= 2))).toMatchObject({ value: null, leftValue: null });
  const { default: ExcelJS } = await import("exceljs"), workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(await createReportWorkbook(book, "Practice Person"));
  const row = workbook.getWorksheet("Batches")?.getRow(3), column = (name: string) => row?.getCell(batchSheet.columns.indexOf(name) + 1);
  expect([column("Left at expiry")?.value, column("Left at expiry")?.numFmt, column("Value (USD)")?.value]).toEqual([40, '#,##0 "kg"', 1250]);
  expect(reportCsv(batchSheet)).toContain('"FIRST"'); expect(reportCsv(batchSheet)).toContain('"40 kg","500"');
});

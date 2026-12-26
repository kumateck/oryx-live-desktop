// @vitest-environment jsdom
import { cleanup, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, expect, it } from "vitest";
import { mountSettings, settingsBackend } from "@/modules/settings-support/testing";
import { reportCsv } from "@/shared/reports/export-csv";
import { createReportWorkbook } from "@/shared/reports/export-workbook";
import type { ReportBook } from "@/shared/reports/report-data";
import { showReportCell } from "@/shared/reports/report-quantity";
import { forgetSession } from "@/test/backend";
import { timeBook } from "../lib/batch-time";
import { yieldBook } from "../lib/batch-yield";
import { packagingBook } from "../lib/packaging-use";
import { plannedBook } from "../lib/planned-output";
import { productionQuery, usualDays } from "../lib/production-filters";
import { batchTimeSchema } from "../schemas/batch-time";
import { batchYieldSchema } from "../schemas/batch-yield";
import { packagingUseSchema } from "../schemas/packaging-use";
import { plannedOutputSchema } from "../schemas/planned-output";
import { batchTimeSample, batchYieldSample, packagingUseSample, plannedOutputSample } from "./production-batch.sample";
import { ReportPage } from "./report-page";

// jsdom has none of these, and the select needs them.
beforeAll(() => { HTMLElement.prototype.hasPointerCapture = () => false; HTMLElement.prototype.scrollIntoView = () => undefined; });
afterEach(() => { cleanup(); forgetSession(); });

const reports = [
  { slug: "batch-yield", key: "CanViewBatchYieldReport", title: "Batch yield and losses", sample: batchYieldSample, table: "Batches", row: "T-1", shows: ["100,000 tab", "98,000 tab", "97,000 tab", "-2,000 tab", "-1,000 tab", "-3,000 tab", "97"] },
  { slug: "planned-output", key: "CanViewPlannedOutputReport", title: "Planned and actual output", sample: plannedOutputSample, table: "Batches", row: "S-2", shows: ["2,000 btl", "Overdue", "7", "Not packed", "Not started"] },
  { slug: "packaging-use", key: "CanViewPackagingUseReport", title: "Packaging used and issued", sample: packagingUseSample, table: "Batches", row: "Foil", shows: ["10.5 kg", "9.9 kg", "%: 94.29", "%: 3", "Issued: 10 kg"] },
  { slug: "batch-time", key: "CanViewBatchTimeReport", title: "Batch time and waiting", sample: batchTimeSample, table: "Finished batches", row: "T-1", shows: ["20 h", "6 h", "Before Mixing", "4 h"] },
] as const;
const path = (slug: string) => `/api/v1/report/production/${slug}`;
const open = (slug: string, answer: () => Response, permissions: string[]) => { const calls = settingsBackend(permissions, answer); mountSettings(<ReportPage slug={slug} />); return calls; };
const sheet = (book: ReportBook, name: string) => { const found = book.sheets.find((item) => item.name === name); if (!found) throw new Error(`No sheet ${name}`); return found; };
const cells = (book: ReportBook, name: string, row: number, ...columns: string[]) => { const page = sheet(book, name); return columns.map((column) => { expect(page.columns).toContain(column); return showReportCell(page.rows[row]?.cells[page.columns.indexOf(column)]); }); };

it.each(reports)("shows and prints $title from one answer", async ({ slug, key, title, sample, table, row, shows }) => {
  const calls = open(slug, () => Response.json(sample), [key]);
  const batches = within(await screen.findByRole("table", { name: table })), line = within(batches.getByText(row).closest("tr") as HTMLElement);
  for (const text of shows) expect(line.getAllByText(text, { exact: false }).length, text).toBeGreaterThan(0);
  expect(screen.getByRole("heading", { name: "How it is worked out" })).toBeTruthy();
  const asked = calls.filter((call) => call.path === path(slug));
  expect(asked).toHaveLength(1);
  const query = new URLSearchParams(asked[0]?.query.toLowerCase());
  expect([query.get("from"), query.get("to")]).toEqual([productionQuery({ days: usualDays(), department: null, product: null })?.from, productionQuery({ days: usualDays(), department: null, product: null })?.to]);
  await userEvent.click(screen.getByRole("button", { name: "Print" }));
  const print = within(await screen.findByRole("dialog", { name: new RegExp(title) }));
  expect(print.getAllByText(row, { exact: false }).length).toBeGreaterThan(0); expect(print.getByText("How it is worked out")).toBeTruthy();
  expect(calls.filter((call) => call.path === path(slug))).toHaveLength(1);
});

it.each(reports)("keeps $title closed without its own key", async ({ slug, key, title, sample }) => {
  const calls = open(slug, () => Response.json(sample), ["CanViewProductionBatchValueReport", "CanViewExpiryRiskReport", ...reports.map((report) => report.key).filter((other) => other !== key)]);
  await waitFor(() => expect(document.body.textContent).toMatch(/access/i));
  expect(screen.queryByRole("heading", { name: title })).toBeNull();
  expect(calls.filter((call) => call.path === path(slug))).toEqual([]);
});

it("asks again for another department or limit and forgets the product", async () => {
  const calls = open("batch-yield", () => Response.json(batchYieldSample), ["CanViewBatchYieldReport"]);
  await screen.findByRole("table", { name: "Batches" });
  const last = () => new URLSearchParams(calls.at(-1)?.query.toLowerCase());
  await userEvent.click(screen.getByRole("combobox", { name: /^Product/ })); await userEvent.click(await screen.findByRole("option", { name: "Practice syrup" }));
  await waitFor(() => expect([last().get("productid"), last().get("limit")]).toEqual(["p2", "2"]));
  await userEvent.click(await screen.findByRole("combobox", { name: /^Department/ })); await userEvent.click(await screen.findByRole("option", { name: "Liquids" }));
  await waitFor(() => expect([last().get("departmentid"), last().get("productid")]).toEqual(["d2", null]));
  await userEvent.click(await screen.findByRole("combobox", { name: /^Mark above/ })); await userEvent.click(await screen.findByRole("option", { name: "5%" }));
  await waitFor(() => expect(last().get("limit")).toBe("5"));
});

it("tells a production user which department they see, and offers no other", async () => {
  open("batch-time", () => Response.json({ ...batchTimeSample, ownDepartmentOnly: true, departmentId: "d1", departmentName: "Tablets" }), ["CanViewBatchTimeReport"]);
  expect(await screen.findByText("You see the batches of your own department, Tablets.")).toBeTruthy();
  expect(screen.queryByRole("combobox", { name: /^Department/ })).toBeNull();
});

it("shows a failure with a way to try again", async () => {
  let works = false;
  open("planned-output", () => works ? Response.json(plannedOutputSample) : new Response(null, { status: 500 }), ["CanViewPlannedOutputReport"]);
  const retry = await screen.findByRole("button", { name: "Retry" });
  expect(screen.queryByRole("table", { name: "Batches" })).toBeNull();
  works = true; await userEvent.click(retry);
  expect(await screen.findByRole("table", { name: "Batches" })).toBeTruthy();
});

it("says N/A and why when a yield is not known", () => {
  const book = yieldBook(batchYieldSchema.parse(batchYieldSample));
  expect(cells(book, "Batches", 0, "Bulk is enough for", "Before packing", "Difference", "Yield %")).toEqual(["N/A", "N/A", "50 btl", "105"]);
  expect(cells(book, "Batches", 0, "Remarks")[0]).toContain("Bulk not weighed, so the loss cannot be split");
  expect(cells(book, "Batches", 1, "Expected", "Difference", "Yield %", "Remarks")).toEqual(["N/A", "N/A", "N/A", "The packing style has no expected yield"]);
  expect(cells(book, "Batches", 2, "Remarks")[0]?.split("\n")).toEqual(["More than 2% from expected", "Reason: Spill", "Accepted by QA: Accepted once"]);
  expect(book.warnings).toEqual(["1 batch has no expected or no packed count and is in no yield.", "The loss of 1 batch cannot be split into before and in packing, because the bulk was not weighed or its count was not kept."]);
  expect(cells(book, "Summary", 0, "Value", "Worked out from")).toEqual(["101%", "The middle of 2 batches: packed ÷ expected"]);
});

it("says where the planned quantity went", () => {
  const book = plannedBook(plannedOutputSchema.parse(plannedOutputSample));
  expect(cells(book, "Products", 0, "Planned", "Made", "Overdue", "Not due yet", "Cancelled", "Below plan", "Output %")).toEqual(["6,000 btl", "1,900 btl", "2,000 btl", "2,000 btl", "0 btl", "100 btl", "47.5"]);
  expect(cells(book, "Products", 1, "Planned", "Made", "Output %")).toEqual(["N/A", "N/A", "N/A"]);
  expect(cells(book, "Batches", 1, "State", "Days late", "Made", "Remarks")).toEqual(["Cancelled", "Cancelled", "Not packed", "No packing style with an expected yield\nCancelled: No material"]);
  expect(cells(book, "Summary", 0, "Value", "Worked out from")).toEqual(["50%", "1 of 2 batches that were due"]);
});

it("puts the store's records beside what packing recorded", () => {
  const book = packagingBook(packagingUseSchema.parse(packagingUseSample));
  expect(cells(book, "Batches", 0, "Not accounted for", "Store issued", "Difference with the store", "Returned but on no note")).toEqual(["10 pcs", "1,020 pcs", "-20 pcs", "20 pcs"]);
  expect(cells(book, "Batches", 0, "Remarks")[0]?.split("\n")).toEqual(["Part of it is not accounted for", "Differs from the store's bin cards", "Leftover not on a return note"]);
  expect(cells(book, "Batches", 1, "Required", "Rejected", "Remarks")).toEqual(["9.8 kg", "315 g", "More than 2% rejected\nLeftover not on a return note\nReason: Torn roll\nStore: Sealed rolls"]);
});

it("exports numbers as numbers and lists every step", async () => {
  const book = timeBook(batchTimeSchema.parse(batchTimeSample));
  expect(cells(book, "Steps", 2, "Operation", "Started", "Waiting", "In progress", "Cannot be split", "Record")).toEqual(["Packing", "Start not recorded", "N/A", "N/A", "6 h", "Start not recorded"]);
  expect(cells(book, "In production now", 0, "Step", "Step number", "State", "Time in this state")).toEqual(["Mixing", "Step 2 of 4", "Waiting to start", "6 h"]);
  const { default: ExcelJS } = await import("exceljs"), workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(await createReportWorkbook(book, "Practice Person"));
  const finished = sheet(book, "Finished batches"), cell = workbook.getWorksheet("Finished batches")?.getRow(2).getCell(finished.columns.indexOf("Waiting") + 1);
  expect([cell?.value, cell?.numFmt]).toEqual([7, '#,##0 "h"']);
  expect(reportCsv(finished)).toContain('"20 h","7 h","7 h","6 h"');
});

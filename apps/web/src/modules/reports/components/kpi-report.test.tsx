// @vitest-environment jsdom
import { cleanup, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it } from "vitest";
import { mountSettings, settingsBackend } from "@/modules/settings-support/testing";
import { forgetSession } from "@/test/backend";
import { kpiBook, kpiChange, kpiText } from "../lib/kpi-report";
import { kpiReportSchema } from "../schemas/kpi-report";
import { ReportPage } from "./report-page";

afterEach(() => { cleanup(); forgetSession(); });
const margin = { code: "GrossMargin", name: "Gross margin", unit: 0, better: 0, value: 55.6, previous: 50, topLabel: "Gross profit", top: 500, bottomLabel: "Revenue", bottom: 900, formula: "Gross profit ÷ revenue", standard: "IFRS 18", missing: null, note: null };
const growth = { ...margin, code: "Growth", name: "Revenue growth", value: null, previous: null, topLabel: null, top: null, bottomLabel: null, bottom: null, missing: "Nothing was sold before." };
const report = { from: "2026-01-01", to: "2026-03-31", compareFrom: "2025-10-01", compareTo: "2025-12-31", generatedAt: "2026-04-02T08:00:00Z", scope: "Practice Pharma", currency: "GH₵", warnings: ["March is not closed."],
  groups: [{ name: "Profitability", missing: null, kpis: [margin, growth] }, { name: "Health and safety", missing: "You need the permission.", kpis: [] }], gaps: [{ name: "Cash flow", standard: "IAS 7", needs: "A cash flow statement." }] };
const choices = { companies: [{ id: "c1", name: "Practice Pharma" }, { id: "c2", name: "Other Ltd" }], sites: [{ id: "s1", name: "Main plant" }] };
const base = "/api/v1/report/kpi-reports";
const answer = (request: Request) => Response.json(new URL(request.url).pathname.endsWith("/choices") ? choices : report);

it("shows each figure with what it was worked out from, and never a missing one as zero", async () => {
  const calls = settingsBackend(["CanViewFinancialKpiReport"], answer);
  mountSettings(<ReportPage slug="financial-kpis" />);
  const card = within(await screen.findByRole("listitem", { name: "Gross margin" }));
  expect(card.getByText("55.6%")).toBeTruthy();
  expect(card.getByText("Before: 50% (up 5.6 points, better)")).toBeTruthy();
  expect(card.getByText("900")).toBeTruthy();
  const none = within(screen.getByRole("listitem", { name: "Revenue growth" }));
  expect(none.getByText("N/A")).toBeTruthy(); expect(none.getByText("Nothing was sold before.")).toBeTruthy();
  expect(screen.getByText("March is not closed.")).toBeTruthy(); expect(screen.getByText("Cash flow")).toBeTruthy();
  const call = calls.find((item) => item.path === `${base}/financial/c1`);
  expect(new URLSearchParams(call?.query).get("months")).toBe("12"); expect(call?.module).toBe("Reports");
  await userEvent.click(screen.getByRole("button", { name: "Print" }));
  const print = within(await screen.findByRole("dialog", { name: /Financial KPIs/ }));
  expect(print.getByText("Gross profit: 500")).toBeTruthy(); expect(print.getByText("A cash flow statement.")).toBeTruthy();
});

it("asks only for the report whose key the person holds", async () => {
  const calls = settingsBackend(["CanViewEhsKpiReport"], answer);
  mountSettings(<ReportPage slug="ehs-kpis" />);
  await screen.findByRole("listitem", { name: "Gross margin" });
  expect(calls.map((call) => call.path)).toEqual([`${base}/choices`, `${base}/ehs`]);
  expect(calls[1]?.query).not.toContain("siteId");
  expect(screen.getByRole("combobox", { name: /^Site/ }).textContent).toContain("All sites");
  cleanup();
  mountSettings(<ReportPage slug="global-kpis" />);
  await waitFor(() => expect(screen.queryByRole("heading", { name: "Global KPI report" })).toBeNull());
  expect(calls.some((call) => call.path.endsWith("/global"))).toBe(false);
});

it("says why there is no finance company and still opens the global report without one", async () => {
  const calls = settingsBackend(["CanViewFinancialKpiReport", "CanViewGlobalKpiReport"], (request) => Response.json(new URL(request.url).pathname.endsWith("/choices") ? { companies: [], sites: [] } : report));
  mountSettings(<ReportPage slug="financial-kpis" />);
  expect(await screen.findByText(/There is no finance company to show/)).toBeTruthy();
  cleanup();
  mountSettings(<ReportPage slug="global-kpis" />);
  expect(await screen.findByText("You need the permission.")).toBeTruthy();
  expect(calls.find((call) => call.path.endsWith("/global"))?.query).not.toContain("companyId");
});

it("writes units, changes and the spreadsheet from the same snapshot", () => {
  const data = kpiReportSchema.parse(report), [first, second] = data.groups[0]?.kpis ?? [];
  if (!first || !second) throw new Error("The example has two KPIs");
  expect(kpiText({ ...first, unit: 3 }, 1234.5, "GH₵")).toBe("GH₵ 1,234.50"); expect(kpiText({ ...first, unit: 1 }, 1, null)).toBe("1 day"); expect(kpiText({ ...first, unit: 2 }, 4.13, null)).toBe("4.13 times");
  expect(kpiChange({ ...first, better: 1 })).toBe("up 5.6 points, worse"); expect(kpiChange({ ...first, better: 2 })).toBe("up 5.6 points"); expect(kpiChange({ ...first, unit: 3, value: 45 })).toBe("down 10%, worse"); expect(kpiChange(second)).toBeNull();
  const book = kpiBook("financial", data);
  expect(book.sheets.map((sheet) => sheet.name)).toEqual(["Profitability", "Not recorded yet"]);
  expect(book.sheets[0]?.rows[0]?.cells.slice(0, 4)).toEqual(["Gross margin", 55.6, "%", 50]); expect(book.sheets[0]?.rows[1]?.cells[1]).toBeNull();
  expect(book.warnings).toEqual(["March is not closed.", "Health and safety: You need the permission."]);
});

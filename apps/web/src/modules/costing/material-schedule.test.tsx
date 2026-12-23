// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, Outlet, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import { ApiProvider } from "@/shared/api/api-provider";
import { SessionProvider } from "@/shared/auth/session-provider";
import { PageSearchProvider } from "@/shared/search/page-search";
import { forgetSession, rememberSession, stubBackend } from "@/test/backend";
import { openMenu } from "@/test/menu";
import { modules } from "../registry";
import { canAccess, routeAccessRule } from "../registry-model";
import { LandedCostsPage } from "./components/landed-costs-page";
import { MaterialSchedulePage } from "./components/material-schedule-page";
import { landedCostKeys, localMode, modeLabel } from "./lib/landed-costs";
import { materialSchedulePath, scheduleGroups, scheduleMonth, type ScheduleLine } from "./lib/material-schedule";

HTMLElement.prototype.hasPointerCapture = () => false;
HTMLElement.prototype.setPointerCapture = () => {};
HTMLElement.prototype.releasePointerCapture = () => {};
HTMLElement.prototype.scrollIntoView = () => {};
afterEach(() => { cleanup(); forgetSession(); });

const raw: ScheduleLine = { landedCostId: "c1", invoiceCode: "SUP-1", supplierName: "Supplier One", mode: 1, costedAt: "2026-12-20T09:00:00Z", materialName: "Material A", materialCode: "RM-A", kind: 0,
  batchNumber: "A-1", quantity: 60, unit: "kg", rateUsd: 10, amountUsd: 600, allocationUsd: 150, allocationPerUnitUsd: 2.5, unitCostUsd: 12.5, totalUsd: 750 };
const lines: ScheduleLine[] = [raw, { ...raw, batchNumber: null, quantity: 40, amountUsd: 400, allocationUsd: 100, totalUsd: 500 },
  { ...raw, materialName: "Carton B", materialCode: "PM-B", kind: 1, batchNumber: "B-1", quantity: 1000, unit: "pcs", rateUsd: 0.05, amountUsd: 50, allocationUsd: 12.5, allocationPerUnitUsd: 0.0125, unitCostUsd: 0.0625, totalUsd: 62.5 }];
const topUp = { landedCostId: "c0", invoiceCode: "SUP-0", supplierName: "Supplier Two", postedAt: "2026-12-21T09:00:00Z", materialName: "Material C", materialCode: "RM-C", kind: 0, batchNumber: "C-1", unit: "kg",
  onHandQuantity: 70, usedQuantity: 30, perUnitUsd: 1, onHandUsd: 70, usedUsd: 30, totalUsd: 100 };
const full = { amountUsd: 1050, allocationUsd: 262.5, totalUsd: 1312.5, topUpUsd: 100, invoicesToCost: 2, lines, topUps: [topUp] };
const nothing = { amountUsd: 0, allocationUsd: 0, totalUsd: 0, topUpUsd: 0, invoicesToCost: 0, lines: [], topUps: [] };
const local = { shipmentInvoiceId: "i-local", invoiceCode: "LOC-1", supplierName: "Local Supplier", local: true, clearedAt: "2026-12-10T09:00:00Z", materials: 1, suggestedFreight: 0, suggestedInsurance: 0, currency: "GH₵" };
const localCost = { id: "c9", invoiceCode: "LOC-1", supplierName: "Local Supplier", mode: localMode, containers: 0, clearedAt: local.clearedAt, costedAt: local.clearedAt, costedBy: null, dollarRate: 12, invoiceCurrency: "GH₵",
  invoiceRate: 0.0833, freight: 0, insurance: 0, fobUsd: 80, freightInsuranceUsd: 0, billingUsd: 0, freeZonesUsd: 0, otherChargesUsd: 0, version: 1, pendingCharges: 0, cancelledAt: null, cancelReason: null,
  lines: [{ id: "l", materialName: "Material A", materialCode: "RM-A", quantity: 40, unit: "kg", rateUsd: 2, amountUsd: 80, allocationUsd: 0, allocationPerUnitUsd: 0, unitCostUsd: 2 }], charges: [], topUps: [] };

function open(address: string, permissions: string[]) {
  const backend = stubBackend({ permissions }); const session = backend.fetcher.getMockImplementation();
  rememberSession(); const calls: { method: string; path: string; search: string; body: object | null }[] = [];
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const url = new URL(input.url); const path = url.pathname.replace("/api/v1/costing/", "");
    calls.push({ method: input.method, path, search: url.search, body: input.body ? await input.clone().json() : null });
    if (path === "material-cost-schedule") {
      const [year, month] = [Number(url.searchParams.get("year")), Number(url.searchParams.get("month"))];
      return Response.json({ year, month, ...(month === 12 ? full : nothing) });
    }
    if (path === "landed-costs/pending") return Response.json({ data: [local], pageIndex: 1, pageCount: 1, totalRecordCount: 1 });
    if (path === "landed-costs/preview") return Response.json(localCost);
    if (path === "landed-costs" && input.method === "POST") return Response.json("c9");
    return session ? session(input, init) : new Response(null, { status: 404 });
  });
  const router = createMemoryRouter([{ element: <PageSearchProvider><Outlet /></PageSearchProvider>, children: [
    { path: materialSchedulePath, element: <MaterialSchedulePage /> }, { path: "/finance/costing/landed-costs", element: <LandedCostsPage /> }] }], { initialEntries: [address] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return calls;
}

it("shows the month's materials by batch, with a total for each kind and the top-ups apart", async () => {
  const calls = open(`${materialSchedulePath}?month=2026-12`, [landedCostKeys.viewSchedule]);
  const table = await screen.findByRole("table", { name: "Materials costed" });
  expect(calls.find((call) => call.path === "material-cost-schedule")?.search).toBe("?year=2026&month=12");
  const row = within(within(table).getByText("A-1").closest("tr") ?? table);
  expect(row.getAllByRole("cell").map((cell) => cell.textContent)).toEqual(["Material ARM-A", "A-1", "SUP-1Supplier One", "60 kg", "10.00 / kg", "600.00", "150.00", "2.50 / kg", "12.50 / kg", "750.00"]);
  expect(within(table).getByText("Not in stock records yet")).toBeTruthy();
  expect(within(table).getByText("Total raw materials").closest("tr")?.textContent).toContain("1,250.00");
  // A piece that costs a few cents is not rounded to nothing.
  expect(within(table).getByText("0.0625 / pcs")).toBeTruthy();
  const later = within(screen.getByRole("region", { name: "Top-ups" }));
  expect(later.getByText("C-1").closest("tr")?.textContent).toContain("30 kg30.00100.00");
  expect(screen.getByRole("status").textContent).toMatch(/2 supplier invoices cleared or\s+arrived by the end of this month are still to be costed/);
});

it("prints the schedule on screen, with the warning that it is not complete", async () => {
  open(`${materialSchedulePath}?month=2026-12`, [landedCostKeys.viewSchedule]);
  await screen.findByRole("table", { name: "Materials costed" });
  await userEvent.setup().click(screen.getByRole("button", { name: "Print" }));
  const dialog = await screen.findByRole("dialog", { name: /Material Cost Schedule · December 2026/ });
  expect(within(dialog).getByText(/2 supplier invoices are still to be costed/)).toBeTruthy();
});

it("says when nothing was costed in the month and does not offer an empty print", async () => {
  open(`${materialSchedulePath}?month=2026-11`, [landedCostKeys.viewSchedule]);
  expect(await screen.findByText("No materials were costed in November 2026.")).toBeTruthy();
  expect(screen.getByRole<HTMLButtonElement>("button", { name: "Print" }).disabled).toBe(true);
});

it("costs a local invoice at its price without asking for charges", async () => {
  const user = userEvent.setup();
  const calls = open("/finance/costing/landed-costs", [landedCostKeys.view, landedCostKeys.post]);
  await openMenu("Actions for invoice LOC-1");
  await user.click(await screen.findByRole("menuitem", { name: "Cost invoice" }));
  const dialog = await screen.findByRole("dialog");
  expect(within(dialog).queryByRole("radio")).toBeNull();
  expect(within(dialog).queryByRole("spinbutton")).toBeNull();
  await user.click(within(dialog).getByRole("button", { name: "Work out cost" }));
  expect(await within(dialog).findByText("None. Local goods cost their invoice price.")).toBeTruthy();
  await user.click(within(dialog).getByRole("button", { name: "Post landed cost" }));
  await waitFor(() => expect(calls.find((call) => call.method === "POST" && call.path === "landed-costs")?.body)
    .toEqual({ shipmentInvoiceId: "i-local", mode: localMode, containers: 0, freight: 0, insurance: 0 }));
});

it("opens only with its own key", () => {
  const rule = routeAccessRule(modules, materialSchedulePath) ?? { kind: "all" as const, permissions: ["never"] };
  const holding = (keys: string[]) => ({ state: "authenticated" as const, permissions: new Set(keys) });
  expect(canAccess(rule, holding([landedCostKeys.viewSchedule]))).toBe(true);
  expect(canAccess(rule, holding(["CanViewCostingPriceList", ...Object.values(landedCostKeys).filter((key) => key !== landedCostKeys.viewSchedule)]))).toBe(false);
});

it("groups by kind and falls back to the current month", () => {
  expect(scheduleGroups(lines).map((group) => [group.label, group.totalUsd])).toEqual([["Raw materials", 1250], ["Packaging materials", 62.5]]);
  const today = new Date(2026, 11, 22);
  expect(scheduleMonth("2026-03", today)).toEqual({ year: 2026, month: 3 });
  expect(scheduleMonth("2026-13", today)).toEqual({ year: 2026, month: 12 });
  expect(modeLabel(localMode)).toBe("Local");
});

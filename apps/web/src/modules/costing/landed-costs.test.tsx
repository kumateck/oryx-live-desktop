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
import { BatchCostsPage } from "./components/batch-costs-page";
import { LandedCostDetailPage } from "./components/landed-cost-detail-page";
import { LandedCostsPage } from "./components/landed-costs-page";
import { landedCostFormSchema, landedCostKeys, unitDollars } from "./lib/landed-costs";

HTMLElement.prototype.hasPointerCapture = () => false;
HTMLElement.prototype.setPointerCapture = () => {};
HTMLElement.prototype.releasePointerCapture = () => {};
HTMLElement.prototype.scrollIntoView = () => {};
afterEach(() => { cleanup(); forgetSession(); });

const id = "20000000-0000-4000-8000-000000000001";
const invoice = "20000000-0000-4000-8000-000000000002";
const line = { id: "line1", materialId: "m1", materialName: "Material A", materialCode: "RM-A", quantity: 100, unit: "kg", rateUsd: 10, amountUsd: 1000, allocationUsd: 250, allocationPerUnitUsd: 2.5, unitCostUsd: 12.5 };
const cost = { id, shipmentInvoiceId: invoice, invoiceCode: "SUP-1", supplierName: "Supplier One", mode: 1, containers: 0, clearedAt: "2026-12-10T09:00:00Z", costedAt: "2026-12-20T09:00:00Z",
  costedBy: "Cost Officer", dollarRate: 12, invoiceCurrency: "$", invoiceRate: 1, freight: 400, insurance: 100, fobUsd: 4000, freightInsuranceUsd: 500, billingUsd: 500, freeZonesUsd: 0,
  otherChargesUsd: 1000, version: 3, pendingCharges: 1, cancelledAt: null, cancelReason: null, lines: [line],
  charges: [{ description: "Clearing", amount: 6000, currency: "GH₵", rate: 0.0833, amountUsd: 500, topUp: false }], topUps: [] };
const batches = [{ materialBatchId: "b1", batchNumber: "A-1", materialId: "m1", materialName: "Material A", materialCode: "RM-A", dateReceived: "2026-12-11T00:00:00Z", landedCostId: id, invoiceCode: "SUP-1", unit: "kg", invoicePriceUsd: 10, unitCostUsd: 12.5, notCosted: null },
  { materialBatchId: "b2", batchNumber: "OLD-1", materialId: "m2", materialName: "Material B", materialCode: "RM-B", dateReceived: "2026-01-11T00:00:00Z", landedCostId: null, invoiceCode: null, unit: null, invoicePriceUsd: null, unitCostUsd: null, notCosted: "No supplier invoice is linked to this batch." }];
interface Call { method: string; path: string; body: object | null }

function open(address: string, permissions: string[]) {
  const backend = stubBackend({ permissions }); const session = backend.fetcher.getMockImplementation();
  rememberSession(); const calls: Call[] = [];
  const page = (data: object[]) => Response.json({ data, pageIndex: 1, pageCount: 1, totalRecordCount: data.length });
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const path = new URL(input.url).pathname.replace("/api/v1/costing/", "");
    calls.push({ method: input.method, path, body: input.body ? await input.clone().json() : null });
    if (path === "landed-costs/pending") return page([{ shipmentInvoiceId: invoice, invoiceCode: "SUP-1", supplierName: "Supplier One", local: false, clearedAt: cost.clearedAt, materials: 2, suggestedFreight: 400, suggestedInsurance: 100, currency: "$" }]);
    if (path === "landed-costs/preview") return Response.json(cost);
    if (path === "landed-costs" && input.method === "POST") return Response.json(id);
    if (path === "landed-costs") return page([cost]);
    if (path === `landed-costs/${id}`) return Response.json(cost);
    if (path === `landed-costs/${id}/top-ups`) return Response.json(id);
    if (path === `landed-costs/${id}/cancel`) return new Response(null, { status: 204 });
    if (path === "material-batch-costs") return page(batches);
    return session ? session(input, init) : new Response(null, { status: 404 });
  });
  const router = createMemoryRouter([{ element: <PageSearchProvider><Outlet /></PageSearchProvider>, children: [
    { path: "/finance/costing/landed-costs", element: <LandedCostsPage /> }, { path: "/finance/costing/landed-costs/:id", element: <LandedCostDetailPage /> },
    { path: "/finance/costing/batch-costs", element: <BatchCostsPage /> }] }], { initialEntries: [address] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return calls;
}
const root = "/finance/costing/landed-costs";

it("works the cost out first and posts only what was shown", async () => {
  const user = userEvent.setup();
  const calls = open(root, [landedCostKeys.view, landedCostKeys.post]);
  await openMenu("Actions for invoice SUP-1");
  await user.click(await screen.findByRole("menuitem", { name: "Cost invoice" }));
  const dialog = await screen.findByRole("dialog");
  await user.click(await within(dialog).findByRole("radio", { name: "Air" }));
  await user.click(within(dialog).getByRole("button", { name: "Work out cost" }));
  expect(await within(dialog).findByText("$ 12.50 / kg")).toBeTruthy();
  expect(calls.some((call) => call.method === "POST" && call.path === "landed-costs")).toBe(false);
  // A changed entry has to be worked out again before it can be posted.
  const freight = within(dialog).getByRole("spinbutton", { name: /Freight/ });
  await user.clear(freight); await user.type(freight, "300");
  await user.click(await within(dialog).findByRole("button", { name: "Work out cost" }));
  await user.click(await within(dialog).findByRole("button", { name: "Post landed cost" }));
  await waitFor(() => expect(calls.find((call) => call.method === "POST" && call.path === "landed-costs")?.body)
    .toEqual({ shipmentInvoiceId: invoice, mode: 1, containers: 0, freight: 300, insurance: 100 }));
});

it("does not offer costing, the fee, a top-up or a cancellation without their keys", async () => {
  const calls = open(root, [landedCostKeys.view]);
  expect(await screen.findByText("SUP-1")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Actions for invoice SUP-1" })).toBeNull();
  expect(screen.queryByRole("button", { name: "Free zones fee" })).toBeNull();
  cleanup();
  open(`${root}/${id}`, [landedCostKeys.view]);
  expect(await screen.findByText("Material A")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Actions for Invoice SUP-1" })).toBeNull();
  expect(calls.every((call) => call.method === "GET")).toBe(true);
});

it("shares a late charge as a top-up with the version that was read", async () => {
  const user = userEvent.setup();
  const calls = open(`${root}/${id}`, [landedCostKeys.view, landedCostKeys.topUp]);
  expect(await screen.findByText(/1 charge was added to the billing sheet/)).toBeTruthy();
  await openMenu("Actions for Invoice SUP-1");
  expect(screen.queryByRole("menuitem", { name: "Cancel cost" })).toBeNull();
  await user.click(await screen.findByRole("menuitem", { name: "Share top-up" }));
  await user.click(await screen.findByRole("button", { name: "Share top-up" }));
  await waitFor(() => expect(calls.find((call) => call.path.endsWith("/top-ups"))?.body).toEqual({ version: 3 }));
});

it("shows a batch without a cost as not costed with the reason, never as zero", async () => {
  open("/finance/costing/batch-costs", [landedCostKeys.viewBatches]);
  expect(await screen.findByText("$ 12.50 / kg")).toBeTruthy();
  expect(screen.getByText("No supplier invoice is linked to this batch.")).toBeTruthy();
  expect(screen.queryByText(/^\$ 0\.00/)).toBeNull();
});

it("asks for containers only for sea", () => {
  const entry = { mode: "0", containers: null, freight: 0, insurance: 0 };
  expect(landedCostFormSchema.safeParse(entry).success).toBe(false);
  expect(landedCostFormSchema.safeParse({ ...entry, containers: 2 }).success).toBe(true);
  expect(landedCostFormSchema.safeParse({ ...entry, mode: "1" }).success).toBe(true);
});

it.each([[root, landedCostKeys.view], [`${root}/${id}`, landedCostKeys.view], ["/finance/costing/batch-costs", landedCostKeys.viewBatches]])("guards %s with its own key", (path, key) => {
  const rule = routeAccessRule(modules, path) ?? { kind: "all" as const, permissions: ["never"] };
  const holding = (keys: string[]) => ({ state: "authenticated" as const, permissions: new Set(keys) });
  expect(canAccess(rule, holding([key]))).toBe(true);
  expect(canAccess(rule, holding(["CanViewCostingPriceList", "ManageCosting", ...Object.values(landedCostKeys).filter((other) => other !== key)]))).toBe(false);
});

it("keeps the cents of a price under a dollar", () => {
  expect(unitDollars(0.025)).toBe("$ 0.025");
  expect(unitDollars(0.02)).toBe("$ 0.02");
  expect(unitDollars(12.5)).toBe("$ 12.50");
  expect(unitDollars(null)).toBe("–");
});

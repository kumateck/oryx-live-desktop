// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, Outlet, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import { ApiProvider } from "@/shared/api/api-provider";
import { SessionProvider } from "@/shared/auth/session-provider";
import { PageSearchProvider } from "@/shared/search/page-search";
import { AnimatedSearch } from "@/components/shell/animated-search";
import { forgetSession, rememberSession, stubBackend } from "@/test/backend";
import { openMenu } from "@/test/menu";
import { modules } from "../registry";
import { canAccess, routeAccessRule } from "../registry-model";
import { CommercialTransactionsPage } from "./components/commercial-transactions-page";
import { PendingPackingListsPage } from "./components/pending-packing-lists-page";
import { commercialKeys, productTotals, lineSchema } from "./lib/commercial-transactions";

HTMLElement.prototype.hasPointerCapture = () => false;
HTMLElement.prototype.setPointerCapture = () => {};
HTMLElement.prototype.releasePointerCapture = () => {};
HTMLElement.prototype.scrollIntoView = () => {};
afterEach(() => { cleanup(); forgetSession(); });
const customer = "20000000-0000-4000-8000-000000000001";
const listA = "20000000-0000-4000-8000-000000000002";
const listB = "20000000-0000-4000-8000-000000000003";
const ct = "20000000-0000-4000-8000-000000000004";
const cedi = "20000000-0000-4000-8000-000000000005";
const batch = { batchNumber: "B-101", manufacturingDate: "2026-10-01T00:00:00Z", expiryDate: "2028-10-01T00:00:00Z", packs: 30 };
const line = (list: string, reference: string, department: string, product: string, packs: number, price: number | null) => ({
  packingListId: list, packingListReference: reference, productId: `${product}-id`, productCode: product, productName: product, productPackingId: `${product}-pack`,
  packingStyle: "10 x 10 tablets", departmentName: department, packs, batches: [{ ...batch, packs }], unitPrice: price, discountPercent: 0,
  amount: price === null ? null : price * packs, currencyId: price === null ? null : cedi, currencySymbol: price === null ? null : "GHS", currencyName: "Cedi",
  priceSource: price === null ? null : 1, priceSourceReference: price === null ? null : "FIN/PL/001 rev. 22", problem: price === null ? "No price for this packing style." : null });
const lines = [line(listA, "PL-261220-001", "Beta", "Amoxicillin", 30, 12), line(listB, "PL-261220-002", "Non-Beta", "Paracetamol", 18, 4)];
const pending = (id: string, reference: string, index: number) => ({ id, reference, customerId: customer, customerName: "Mercy Pharmacy", orderCode: `PO-${index}`,
  departments: [lines[index]?.departmentName], createdAt: "2026-12-20T08:00:00Z", totalPacks: lines[index]?.packs, lines: [lines[index]] });
const summary = { id: ct, code: "CT-261220-001", status: 0, customerId: customer, customerName: "Mercy Pharmacy", createdAt: "2026-12-20T09:00:00Z",
  createdBy: "Finance Officer", pricedAt: "2026-12-20T09:00:00Z", packingListCount: 2, totalPacks: 48,
  totals: [{ currencyId: cedi, currencySymbol: "GHS", currencyName: "Cedi", amount: 432 }], version: 1 };
interface Call { method: string; path: string; body: object | null }
function open(address: string, permissions: string[], { unpriced = false } = {}) {
  const backend = stubBackend({ permissions }); const session = backend.fetcher.getMockImplementation();
  rememberSession(); const calls: Call[] = [];
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const path = new URL(input.url).pathname;
    const body = input.body ? await input.clone().json() as object : null;
    calls.push({ method: input.method, path, body });
    if (path === "/api/v1/commercial-transactions/pending-customers") return Response.json([{ customerId: customer, customerName: "Mercy Pharmacy", packingLists: 2 }]);
    if (path === "/api/v1/commercial-transactions/pending-packing-lists") return Response.json({ data: [pending(listA, "PL-261220-001", 0), pending(listB, "PL-261220-002", 1)], pageIndex: 1, pageCount: 1, totalRecordCount: 2 });
    if (path === "/api/v1/commercial-transactions/preview") {
      const priced = unpriced ? [lines[0], line(listB, "PL-261220-002", "Non-Beta", "Paracetamol", 18, null)] : lines;
      return Response.json({ customerId: customer, customerName: "Mercy Pharmacy", pricedAt: "2026-12-20T09:00:00Z", totalPacks: 48, lines: priced,
        totals: summary.totals, canConsolidate: !unpriced, problems: unpriced ? ["PL-261220-002 Paracetamol: No price for this packing style."] : [] });
    }
    if (path === "/api/v1/commercial-transactions" && input.method === "POST") return Response.json({ id: ct, code: "CT-261220-001" }, { status: 201 });
    if (path === "/api/v1/commercial-transactions") return Response.json({ data: [summary], pageIndex: 1, pageCount: 1, totalRecordCount: 1 });
    if (path === `/api/v1/commercial-transactions/${ct}`) return Response.json({ ...summary, notes: "Ship together", cancelledAt: null, cancellationReason: null, lines,
      packingLists: [{ id: listA, reference: "PL-261220-001", departments: ["Beta"], totalPacks: 30, changed: false }, { id: listB, reference: "PL-261220-002", departments: ["Non-Beta"], totalPacks: 18, changed: false }] });
    if (path === `/api/v1/commercial-transactions/${ct}/cancel`) return new Response(null, { status: 204 });
    return new Response(null, { status: 404 });
  });
  const router = createMemoryRouter([{
    element: <PageSearchProvider><AnimatedSearch groups={[]} /><Outlet /></PageSearchProvider>,
    children: [{ path: "/finance/costing/pending", element: <PendingPackingListsPage /> },
      { path: "/finance/costing/transactions", element: <CommercialTransactionsPage /> }],
  }], { initialEntries: [address] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return calls;
}
const allow = (path: string, permissions: string[]) => {
  const rule = routeAccessRule(modules, path);
  return canAccess(rule ?? { kind: "all", permissions: ["never"] }, { state: "authenticated", permissions: new Set(permissions) });
};

it("opens both tabs with the commercial view key only, never from the price-list or agreement keys", () => {
  for (const path of ["/finance/costing/pending", "/finance/costing/transactions"]) {
    expect(allow(path, [commercialKeys.view])).toBe(true);
    expect(allow(path, ["CanViewCostingPriceList", "ManageCosting", "CanGenerateProformaInvoice"])).toBe(false);
  }
  // The Costing entry admits someone who only works on commercial transactions; the page sends them to their tab.
  expect(allow("/finance/costing", [commercialKeys.view])).toBe(true);
  expect(allow("/finance/costing/revisions/x", [commercialKeys.view])).toBe(false);
});

it("lists a customer's pending packing lists with PL Ref, department, batches and packs, and consolidates the selection", async () => {
  const calls = open(`/finance/costing/pending?customer=${customer}`, [commercialKeys.view, commercialKeys.create]);
  expect(await screen.findByText("PL-261220-001")).toBeTruthy();
  expect(screen.getByText("Non-Beta")).toBeTruthy();
  expect(screen.getByText(/B-101 \(30/)).toBeTruthy();
  await userEvent.click(screen.getByRole("checkbox", { name: /select all/i }));
  expect(await screen.findByText(/2 packing lists selected · 48 packs/)).toBeTruthy();
  await userEvent.click(screen.getByRole("button", { name: "Consolidate & price" }));
  const dialog = await screen.findByRole("dialog", { name: "Cost list" });
  expect(await within(dialog).findAllByText("FIN/PL/001 rev. 22")).toBeTruthy();
  await userEvent.type(await within(dialog).findByRole("textbox", { name: /Notes/ }), "Ship together");
  await userEvent.click(within(dialog).getByRole("button", { name: "Consolidate & price" }));
  await waitFor(() => expect(calls.some((call) => call.method === "POST" && call.path === "/api/v1/commercial-transactions")).toBe(true));
  const created = calls.find((call) => call.method === "POST" && call.path === "/api/v1/commercial-transactions");
  expect(created?.body).toEqual({ packingListIds: [listA, listB], notes: "Ship together" });
});

it("blocks consolidation while a line has no price, and sends nothing", async () => {
  const calls = open(`/finance/costing/pending?customer=${customer}`, [commercialKeys.view, commercialKeys.create], { unpriced: true });
  await screen.findByText("PL-261220-001");
  await userEvent.click(screen.getByRole("checkbox", { name: /select all/i }));
  await userEvent.click(await screen.findByRole("button", { name: "Cost list" }));
  const dialog = await screen.findByRole("dialog", { name: "Cost list" });
  expect(await within(dialog).findByText(/cannot be consolidated yet/)).toBeTruthy();
  expect(within(dialog).getByRole("button", { name: "Consolidate & price" }).hasAttribute("disabled")).toBe(true);
  expect(calls.some((call) => call.method === "POST" && call.path === "/api/v1/commercial-transactions")).toBe(false);
});

it("without the create key shows the cost list but never consolidates", async () => {
  const calls = open(`/finance/costing/pending?customer=${customer}`, [commercialKeys.view]);
  await screen.findByText("PL-261220-001");
  await userEvent.click(screen.getByRole("checkbox", { name: /select all/i }));
  expect(screen.queryByRole("button", { name: "Consolidate & price" })).toBeNull();
  await userEvent.click(await screen.findByRole("button", { name: "Cost list" }));
  const dialog = await screen.findByRole("dialog", { name: "Cost list" });
  await within(dialog).findAllByText("FIN/PL/001 rev. 22");
  expect(within(dialog).getByRole("button", { name: "Consolidate & price" }).hasAttribute("disabled")).toBe(true);
  expect(calls.some((call) => call.method === "POST" && call.path === "/api/v1/commercial-transactions")).toBe(false);
});

it("shows each commercial transaction folded, opens its packing lists, and cancels with a reason and the version", async () => {
  const calls = open("/finance/costing/transactions", [commercialKeys.view, commercialKeys.cancel]);
  expect(await screen.findByText("CT-261220-001")).toBeTruthy();
  expect(screen.queryByText("Ship together", { exact: false })).toBeNull();
  await userEvent.click(screen.getByRole("button", { name: "Show CT-261220-001" }));
  expect(await screen.findByText(/Ship together/)).toBeTruthy();
  expect(screen.getByRole("region", { name: "PL-261220-002" })).toBeTruthy();
  await openMenu("Actions");
  await userEvent.click(await screen.findByRole("menuitem", { name: "Cancel transaction" }));
  const dialog = await screen.findByRole("dialog");
  await userEvent.type(within(dialog).getByLabelText(/Reason/), "Customer changed the order");
  await userEvent.click(within(dialog).getByRole("button", { name: "Cancel transaction" }));
  await waitFor(() => expect(calls.find((call) => call.path.endsWith("/cancel"))?.body).toEqual({ version: 1, reason: "Customer changed the order" }));
});

it("without the cancel key offers no cancel action", async () => {
  open("/finance/costing/transactions", [commercialKeys.view]);
  await screen.findByText("CT-261220-001");
  expect(screen.queryByRole("button", { name: "Actions" })).toBeNull();
});

it("adds packs per product across lists", () => {
  const parsed = lineSchema.array().parse([...lines, line(listB, "PL-261220-002", "Beta", "Amoxicillin", 5, 12)]);
  expect(productTotals(parsed).map((item) => [item.product, item.packs, item.lists])).toEqual([["Amoxicillin", 35, 2], ["Paracetamol", 18, 1]]);
});

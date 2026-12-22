// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, Outlet, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import { AnimatedSearch } from "@/components/shell/animated-search";
import { ApiProvider } from "@/shared/api/api-provider";
import { SessionProvider } from "@/shared/auth/session-provider";
import { PageSearchProvider } from "@/shared/search/page-search";
import { forgetSession, rememberSession, stubBackend } from "@/test/backend";
import { openMenu } from "@/test/menu";
import { PackingListsPage } from "./components/packing-lists-page";
import { againstRequest, autoAllocate, lineProblems, skipsFefo, subtotals } from "./lib/packing-lines";
import { packingListKeys, packingListStatus, requestsSchema } from "./lib/packing-lists";

HTMLElement.prototype.hasPointerCapture = () => false;
HTMLElement.prototype.setPointerCapture = () => {};
HTMLElement.prototype.releasePointerCapture = () => {};
HTMLElement.prototype.scrollIntoView = () => {};
afterEach(() => { cleanup(); forgetSession(); });

const customer = "30000000-0000-4000-8000-000000000001";
const beta = "30000000-0000-4000-8000-000000000002";
const request = "30000000-0000-4000-8000-000000000003";
const order = "30000000-0000-4000-8000-000000000004";
const list = (id: string, code: string, extra: object = {}) => ({ id, code, createdAt: "2026-12-20T08:00:00Z", packingDate: "2026-12-20T00:00:00Z", departmentId: beta,
  departmentName: "Beta", departmentProductionOrderId: request, departmentProductionOrderCode: "CPO-001", totalPacks: 40, status: 0,
  productionOrder: { id: order, code: "PO-1", customer: { id: customer, name: "Mercy Pharmacy" } },
  products: [{ product: { id: "p1", name: "Amoxil" }, productPacking: { id: "k1" }, fulfilledQuantities: [{ quantity: 40, finishedGoodsTransferNote: { id: "n1" } }] }], ...extra });
const requests = [{ departmentProductionOrderId: request, code: "CPO-001", productionOrderId: order, orderCode: "PO-1", products: [
  { productId: "p1", productName: "Amoxil", productPackingId: "k1", packingStyle: "10 x 10", packsPerShipper: 20, requested: 50, available: 70, batches: [
    { finishedGoodsTransferNoteId: "n2", batchNumber: "B-LATE", expiryDate: "2029-01-01T00:00:00Z", packingStyle: "10 x 10", packsPerShipper: 20, availablePacks: 40 },
    { finishedGoodsTransferNoteId: "n1", batchNumber: "B-EARLY", expiryDate: "2028-01-01T00:00:00Z", packingStyle: "10 x 10", packsPerShipper: 20, availablePacks: 30 }] },
  { productId: "p2", productName: "Panadol", productPackingId: "k2", packingStyle: "Strip", packsPerShipper: 10, requested: 10, available: 0, batches: [] }] }];
interface Call { method: string; path: string; search: string; body: object | null }

function open(permissions: string[]) {
  const backend = stubBackend({ permissions }); const session = backend.fetcher.getMockImplementation();
  rememberSession(); const calls: Call[] = [];
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const url = new URL(input.url);
    calls.push({ method: input.method, path: url.pathname, search: url.search, body: input.method === "GET" ? null : await input.clone().json().catch(() => null) as object | null });
    if (url.pathname === "/api/v1/customers") return Response.json({ data: [{ id: customer, name: "Mercy Pharmacy" }], pageIndex: 1, pageCount: 1, totalRecordCount: 1 });
    if (url.pathname === "/api/v1/department") return Response.json({ data: [{ id: beta, name: "Beta" }], pageIndex: 1, pageCount: 1, totalRecordCount: 1 });
    if (url.pathname === "/api/v1/production-orders/allocate/requests") return Response.json(requests);
    if (url.pathname === "/api/v1/production-orders/allocate" && input.method === "GET") return Response.json({ data: [list("l-1", "PL-001"),
      list("l-2", "PL-002", { submittedAt: "2026-12-20T09:00:00Z", commercialTransactionCode: "CT-1" })], pageIndex: 1, pageCount: 1, totalRecordCount: 2 });
    if (url.pathname === "/api/v1/production-orders/allocate" && input.method === "POST") return Response.json("l-3", { status: 201 });
    if (url.pathname.endsWith("/cancel")) return new Response(null, { status: 204 });
    return new Response(null, { status: 404 });
  });
  const router = createMemoryRouter([{ element: <PageSearchProvider><AnimatedSearch groups={[]} /><Outlet /></PageSearchProvider>,
    children: [{ path: "/crm/allocations", element: <PackingListsPage /> }] }], { initialEntries: ["/crm/allocations"] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return calls;
}
const writes = (calls: readonly Call[]) => calls.filter((call) => call.method !== "GET");
async function choose(label: string, option: RegExp | string) {
  await userEvent.click(screen.getByRole("combobox", { name: label }));
  await userEvent.click(await screen.findByRole("option", { name: option }));
}

it("follows the whole lifecycle from the dates the server keeps", () => {
  const blank = { cancelledAt: null, status: 0, deliveredAt: null, dispatchedAt: null, loadedAt: null, commercialTransactionCode: null, submittedAt: null };
  expect(packingListStatus(blank)).toBe("Draft");
  expect(packingListStatus({ ...blank, submittedAt: "x" })).toBe("Submitted");
  expect(packingListStatus({ ...blank, submittedAt: "x", commercialTransactionCode: "CT" })).toBe("Costed");
  expect(packingListStatus({ ...blank, loadedAt: "x" })).toBe("Loaded");
  expect(packingListStatus({ ...blank, dispatchedAt: "x" })).toBe("Dispatched");
  expect(packingListStatus({ ...blank, deliveredAt: "x" })).toBe("Delivered");
  expect(packingListStatus({ ...blank, cancelledAt: "x" })).toBe("Cancelled");
});

it("auto-allocates earliest expiry first and asks for a reason only when a later batch is chosen first", () => {
  const products = requestsSchema.parse(requests)[0]?.products ?? [];
  const lines = autoAllocate(products);
  expect(lines.map((line) => [line.noteId, line.shippers, line.loose])).toEqual([["n1", 1, 10], ["n2", 1, 0]]);
  expect(skipsFefo(lines, products)).toBe(false);
  expect(skipsFefo([{ key: "a", productId: "p1", noteId: "n2", shippers: 1, loose: 0 }], products)).toBe(true);
  expect(subtotals(lines, products).summary.packs).toBe(50);
});

it("limits a list by batch stock only, so the customer can agree to more than was requested", () => {
  const products = requestsSchema.parse(requests)[0]?.products ?? [];
  const lines = [{ key: "a", productId: "p1", noteId: "n1", shippers: 1, loose: 10 }, { key: "b", productId: "p1", noteId: "n2", shippers: 2, loose: 0 }];
  expect(lineProblems(lines, products)).toEqual([]);
  expect([againstRequest(70, 50), againstRequest(40, 50), againstRequest(50, 50)]).toEqual(["20 more", "10 fewer", "As requested"]);
  expect(lineProblems([{ key: "a", productId: "p1", noteId: "n1", shippers: 2, loose: 0 }], products)).toEqual(["Batch B-EARLY: 40 packs is more than the 30 available."]);
});

it("shows lists with PL Ref, department and status, department tabs with All first, and no actions without their keys", async () => {
  open([packingListKeys.view]);
  expect(await screen.findByText("PL-001")).toBeTruthy();
  expect(screen.getByText("Draft")).toBeTruthy();
  expect(screen.getByText("Costed")).toBeTruthy();
  const tabs = screen.getAllByRole("tab").map((tab) => tab.textContent);
  expect(tabs[0]).toBe("All departments");
  expect(await screen.findByRole("tab", { name: "Beta" })).toBeTruthy();
  expect(screen.queryByRole("button", { name: "New Customer Packing List" })).toBeNull();
  await openMenu("Actions for PL-001");
  expect(screen.queryByRole("menuitem", { name: "Edit" })).toBeNull();
  expect(screen.queryByRole("menuitem", { name: "Cancel" })).toBeNull();
  expect(await screen.findByRole("menuitem", { name: "Print" })).toBeTruthy();
});

it("does not open the page without the view key", async () => {
  const calls = open([packingListKeys.create]);
  await waitFor(() => expect(screen.queryByText("PL-001")).toBeNull());
  expect(calls.some((call) => call.path === "/api/v1/production-orders/allocate")).toBe(false);
});

it("builds a list from a department's request with Auto-allocate FEFO and saves it as a draft or submits it to Costing", async () => {
  const calls = open([packingListKeys.view, packingListKeys.create]);
  await userEvent.click(await screen.findByRole("button", { name: "New Customer Packing List" }));
  await choose("Customer", "Mercy Pharmacy");
  await choose("Department", "Beta");
  await choose("Customer Request/Orders", /CPO-001/);
  const dialog = within(screen.getByRole("dialog"));
  expect((dialog.getByRole("button", { name: /Panadol/ }) as HTMLButtonElement).disabled).toBe(true);
  await userEvent.click(dialog.getByRole("button", { name: "Auto-allocate FEFO" }));
  expect(dialog.getByRole("region", { name: "Product subtotal preview" }).textContent).toContain("50");
  expect(dialog.queryByLabelText("FEFO exception reason")).toBeNull();
  // Raising a line above the request is allowed, and the dialog says so.
  expect(dialog.queryByText(/more packs than the customer requested/)).toBeNull();
  await userEvent.clear(dialog.getByLabelText("Batch 2 loose"));
  await userEvent.type(dialog.getByLabelText("Batch 2 loose"), "5");
  expect(dialog.getByRole("region", { name: "Product subtotal preview" }).textContent).toContain("5 more");
  expect(dialog.getByText(/more packs than the customer requested/)).toBeTruthy();
  await userEvent.click(dialog.getByRole("button", { name: "Save as Draft" }));
  await waitFor(() => expect(writes(calls)).toHaveLength(1));
  expect(writes(calls)[0]?.body).toMatchObject({ productionOrderId: order, departmentId: beta, departmentProductionOrderId: request, submit: false, fefoExceptionReason: null,
    products: [{ productId: "p1", productPackingId: "k1", fulfilledQuantities: [{ finishedGoodsTransferNoteId: "n1", quantity: 30 }, { finishedGoodsTransferNoteId: "n2", quantity: 25 }] }] });
}, 20_000);

it("cancels a draft with a reason only with the cancel key", async () => {
  const calls = open([packingListKeys.view, packingListKeys.cancel, packingListKeys.edit]);
  await screen.findByText("PL-001");
  await openMenu("Actions for PL-002");
  expect(screen.queryByRole("menuitem", { name: "Cancel" })).toBeNull();
  await userEvent.keyboard("{Escape}");
  await openMenu("Actions for PL-001");
  expect(await screen.findByRole("menuitem", { name: "Edit" })).toBeTruthy();
  await userEvent.click(screen.getByRole("menuitem", { name: "Cancel" }));
  const dialog = within(await screen.findByRole("dialog"));
  await userEvent.type(dialog.getByLabelText(/Reason/), "Customer withdrew");
  await userEvent.click(dialog.getByRole("button", { name: "Cancel packing list" }));
  await waitFor(() => expect(writes(calls).map((call) => [call.path, call.body])).toEqual([["/api/v1/finished-goods/allocations/l-1/cancel", { evidence: "Customer withdrew" }]]));
}, 20_000);

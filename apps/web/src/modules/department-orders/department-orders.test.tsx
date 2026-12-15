// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import CrmOrderRoute from "../../pages/(workspace)/crm/department-orders/[id]/page";
import GenerateRoute from "../../pages/(workspace)/crm/department-orders/new/page";
import CrmOrdersRoute from "../../pages/(workspace)/crm/department-orders/page";
import ProductionOrderRoute from "../../pages/(workspace)/production/orders/[id]/page";
import ProductionOrdersRoute from "../../pages/(workspace)/production/orders/page";
import WarehouseOrderRoute from "../../pages/(workspace)/warehouse/production-orders/[id]/page";
import WarehouseOrdersRoute from "../../pages/(workspace)/warehouse/production-orders/page";
import { ApiProvider } from "../../shared/api/api-provider";
import { SessionProvider } from "../../shared/auth/session-provider";
import { forgetSession, rememberSession, stubBackend } from "../../test/backend";
import { batchText, customersOf } from "./lib/department-orders";
import { departmentOrderSchema } from "./schemas/department-order-schema";

HTMLElement.prototype.hasPointerCapture = () => false;
HTMLElement.prototype.setPointerCapture = () => {};
HTMLElement.prototype.releasePointerCapture = () => {};
HTMLElement.prototype.scrollIntoView = () => {};
afterEach(() => { cleanup(); forgetSession(); });

const customer = (id: string, name: string, address: string) => ({ id, name, address });
const asante = customer("c-a", "Asante Pharmacy", "Kumasi");
const coastal = customer("c-b", "Coastal Stores", "Takoradi");
const demand = (who: typeof asante, orderId: string | null, code: string, ordered: number, shippers: number, remaining: number) =>
  ({ customer: who, customerOrderId: orderId, customerOrderCode: code, quotationCode: code.replace("PO-", ""), ordered, shippers, loose: 0, fulfilled: ordered - remaining, remaining, approved: true, rejected: false });
const order = {
  id: "d-1", code: "PRD-261215-001-TAB", generationId: "g-1", generationCode: "PRD-261215-001", department: { id: "dep-t", code: "TAB", name: "Tablets" }, createdAt: "2026-12-15T00:00:00Z",
  products: 2, customers: 2, ordered: 1000, remaining: 900, fulfilled: false,
  lines: [
    { product: { id: "p1", code: "FP-1", name: "Paracetamol", packingId: "k1", packingName: "10 x 10", packPerShipper: 50 }, ordered: 750, fulfilled: 100, remaining: 650,
      customers: [demand(asante, "o-a", "PO-Q-1", 500, 10, 400), demand(coastal, "o-b", "PO-Q-2", 250, 5, 250)] },
    { product: { id: "p2", code: "FP-2", name: "Ibuprofen", packingId: "k2", packingName: "10 x 10", packPerShipper: 50 }, ordered: 250, fulfilled: 0, remaining: 250,
      customers: [demand(coastal, "o-b", "PO-Q-2", 250, 5, 250)] },
  ],
};
const sources = { quotations: [{ id: "q-1", code: "Q-1", customer: asante, validUntil: "2027-01-31T00:00:00Z", lines: [{ product: { id: "p1", name: "Paracetamol" }, department: { name: "Tablets" }, quantity: 500 }] },
  { id: "q-2", code: "Q-2", customer: coastal, lines: [{ product: { id: "p2", name: "Ibuprofen" }, department: { name: "Tablets" }, quantity: 250 }] }], customerOrders: [] };
const customerOrder = { id: "o-b", code: "PO-Q-2", status: 0, approved: true, customer: coastal,
  products: [{ product: { id: "p1", code: "FP-1", name: "Paracetamol" }, totalOrderQuantity: 250, shippers: 5, loose: 0, remainingQuantity: 250, productPacking: { id: "k1", name: "10 x 10", packPerShipper: 50 } },
    { product: { id: "p2", code: "FP-2", name: "Ibuprofen" }, totalOrderQuantity: 250, shippers: 5, loose: 0, remainingQuantity: 250, productPacking: { id: "k2", name: "10 x 10", packPerShipper: 50 } },
    { product: { id: "p9", code: "FP-9", name: "Cough Syrup" }, totalOrderQuantity: 80, shippers: 2, loose: 0, remainingQuantity: 80, productPacking: { id: "k9", name: "Bottle", packPerShipper: 40 } }] };

interface Call { method: string; path: string; search: string; body?: unknown }
function open(address: string, permissions: string[], state?: object) {
  const backend = stubBackend({ permissions });
  rememberSession();
  const calls: Call[] = [];
  const session = backend.fetcher.getMockImplementation();
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const url = new URL(input.url);
    calls.push({ method: input.method, path: url.pathname, search: url.search, ...(input.method !== "GET" ? { body: await input.clone().json().catch(() => null) } : {}) });
    if (url.pathname === "/api/v1/department-production-orders" && input.method === "GET") return Response.json({ data: [order], pageIndex: 1, pageCount: 1, totalRecordCount: 1 });
    if (url.pathname === "/api/v1/department-production-orders" && input.method === "POST") return Response.json({ generationId: "g-1", generationCode: "PRD-261215-001", orders: [order] });
    if (url.pathname === "/api/v1/department-production-orders/d-1") return Response.json(order);
    if (url.pathname === "/api/v1/department-production-orders/sources") return Response.json(sources);
    if (url.pathname === "/api/v1/department-production-orders/preview") return Response.json([{ ...order, id: "00000000-0000-0000-0000-000000000000", code: null }]);
    if (url.pathname === "/api/v1/department") return Response.json({ data: [{ id: "dep-t", name: "Tablets" }, { id: "dep-l", name: "Liquids" }], pageIndex: 1, pageCount: 1 });
    if (url.pathname === "/api/v1/production-schedule/batch-plan") return Response.json([{ productId: "p1", productPackingId: "k1", fullBatches: 6, halfBatch: true }, { productId: "p2", productPackingId: "k2", problem: "Set the expected yield." }]);
    if (url.pathname === "/api/v1/production-orders/o-b") return Response.json(customerOrder);
    if (url.pathname.startsWith("/api/v1/production-schedule/approved-products/product/")) return Response.json({ finishedGoodsTransferNotes: [] });
    return new Response(null, { status: 404 });
  });
  const router = createMemoryRouter([
    { path: "/crm/department-orders", element: <CrmOrdersRoute /> }, { path: "/crm/department-orders/new", element: <GenerateRoute /> }, { path: "/crm/department-orders/:id", element: <CrmOrderRoute /> },
    { path: "/production/orders", element: <ProductionOrdersRoute /> }, { path: "/production/orders/:id", element: <ProductionOrderRoute /> },
    { path: "/warehouse/production-orders", element: <WarehouseOrdersRoute /> }, { path: "/warehouse/production-orders/:id", element: <WarehouseOrderRoute /> },
  ], { initialEntries: [state ? { pathname: address, state } : address] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return { calls, router };
}
const writes = (calls: Call[]) => calls.filter((call) => call.method !== "GET" && !call.path.endsWith("/batch-plan") && !call.path.endsWith("/preview"));

it("turns a department order around into each customer's customer orders and lines", () => {
  const parsed = departmentOrderSchema.parse(order);
  expect(customersOf(parsed).map((item) => [item.name, item.remaining, item.orders.map((part) => `${part.orderCode}: ${part.lines.map((line) => line.product.name).join(", ")}`)]))
    .toEqual([["Asante Pharmacy", 400, ["PO-Q-1: Paracetamol"]], ["Coastal Stores", 500, ["PO-Q-2: Paracetamol, Ibuprofen"]]]);
  expect([batchText({ full: 3, half: false }), batchText({ full: 2, half: true }), batchText({ full: 0, half: true }), batchText(null)]).toEqual(["3 batches", "2 batches and a half batch", "A half batch", "–"]);
});

it("generates department orders from the chosen quotations only after a preview", async () => {
  const user = userEvent.setup();
  const { calls, router } = open("/crm/department-orders/new", ["CanViewOrder", "ConvertCustomerQuotation"], { quotationId: "q-1" });
  const asanteChoice = await screen.findByRole("checkbox", { name: "Asante Pharmacy Q-1" });
  expect(asanteChoice.getAttribute("data-state")).toBe("checked");
  expect((screen.getByRole("button", { name: "Generate production orders" }) as HTMLButtonElement).disabled).toBe(true);
  await user.click(screen.getByRole("checkbox", { name: "Coastal Stores Q-2" }));
  await user.click(screen.getByRole("button", { name: "Preview production orders" }));
  const preview = await screen.findByRole("region", { name: "Preview" });
  expect(within(preview).getByText("Tablets")).toBeTruthy();
  expect(within(within(preview).getByRole("region", { name: "Paracetamol" })).getByText("Asante Pharmacy")).toBeTruthy();
  expect(writes(calls)).toEqual([]);
  await user.click(screen.getByRole("button", { name: "Generate 1 production order" }));
  await waitFor(() => expect(router.state.location.pathname).toBe("/crm/department-orders"));
  expect(writes(calls)).toEqual([{ method: "POST", path: "/api/v1/department-production-orders", search: "", body: { quotationIds: ["q-1", "q-2"], customerOrderIds: [] } }]);
}, 20_000);

it("CRM sees every department and generates only with the convert permission", async () => {
  open("/crm/department-orders", ["CanViewOrder"]);
  expect(await screen.findByText("PRD-261215-001-TAB")).toBeTruthy();
  expect(screen.getByRole("combobox", { name: "Department" })).toBeTruthy();
  expect(screen.queryByRole("link", { name: "Generate from quotations" })).toBeNull();
  cleanup();
  open("/crm/department-orders", ["CanViewOrder", "ConvertCustomerQuotation"]);
  expect((await screen.findByRole("link", { name: "Generate from quotations" })).getAttribute("href")).toBe("/crm/department-orders/new");
});

it("production planning reads its own department's order product first, with every customer underneath, and changes nothing", async () => {
  const user = userEvent.setup();
  const { calls, router } = open("/production/orders", ["CanViewOrder", "CanCreateProductSchedule", "CanGeneratePackingList"]);
  expect(await screen.findByText("PRD-261215-001-TAB")).toBeTruthy();
  expect(screen.queryByRole("combobox", { name: "Department" })).toBeNull();
  expect(calls.find((call) => call.path === "/api/v1/department-production-orders")?.search).not.toContain("departmentId");
  await user.click(screen.getByText("PRD-261215-001-TAB"));
  await waitFor(() => expect(router.state.location.pathname).toBe("/production/orders/d-1"));
  const para = await screen.findByRole("region", { name: "Paracetamol" });
  expect(within(para).getByText("Asante Pharmacy")).toBeTruthy();
  expect(within(para).getByText("Coastal Stores")).toBeTruthy();
  expect(await within(para).findByText("6 batches and a half batch")).toBeTruthy();
  expect(within(screen.getByRole("region", { name: "Ibuprofen" })).getByText("Not worked out")).toBeTruthy();
  // Packing lists are the warehouse's.
  expect(screen.queryByRole("region", { name: "Customers" })).toBeNull();
  expect(screen.queryByRole("button", { name: "Generate packing list" })).toBeNull();
  expect(writes(calls)).toEqual([]);
}, 20_000);

it("the warehouse chooses a department, then a customer, and packs only that customer's part", async () => {
  const user = userEvent.setup();
  const list = open("/warehouse/production-orders?department=dep-t&tab=fulfilled", ["CanViewOrder"]);
  expect(await screen.findByText("PRD-261215-001-TAB")).toBeTruthy();
  const query = list.calls.find((call) => call.path === "/api/v1/department-production-orders")?.search ?? "";
  expect(query).toContain("departmentId=dep-t");
  expect(query).toContain("fulfilled=true");
  cleanup();
  open("/warehouse/production-orders/d-1", ["CanViewOrder"]);
  const customers = await screen.findByRole("region", { name: "Customers" });
  await user.click(within(customers).getByRole("button", { name: /Coastal Stores/ }));
  expect(within(customers).getByText("FP-2 - Ibuprofen")).toBeTruthy();
  // Only Coastal's own customer order is shown, not Asante's.
  expect(within(customers).getByText(/PO-Q-2/)).toBeTruthy();
  expect(within(customers).queryByText(/PO-Q-1/)).toBeNull();
  expect(within(customers).queryByRole("button", { name: "Generate packing list" })).toBeNull();
  cleanup();
  const packing = open("/warehouse/production-orders/d-1", ["CanViewOrder", "CanGeneratePackingList"]);
  const region = await screen.findByRole("region", { name: "Customers" });
  await user.click(within(region).getByRole("button", { name: /Coastal Stores/ }));
  await user.click(within(region).getByRole("button", { name: "Generate packing list" }));
  const dialog = await screen.findByRole("dialog");
  // The customer order's other department's product is not offered here.
  expect(await within(dialog).findByText(/Ibuprofen/)).toBeTruthy();
  expect(within(dialog).queryByText(/Cough Syrup/)).toBeNull();
  expect(writes(packing.calls)).toEqual([]);
}, 20_000);

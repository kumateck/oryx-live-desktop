// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import CrmProductionOrdersRoute from "../../pages/(workspace)/crm/department-orders/page";
import CustomerOrdersRoute from "../../pages/(workspace)/crm/production-order/page";
import QuotationRoute from "../../pages/(workspace)/crm/quotations/[id]/page";
import PlanningOrdersRoute from "../../pages/(workspace)/production/orders/page";
import { ApiProvider } from "../../shared/api/api-provider";
import { SessionProvider } from "../../shared/auth/session-provider";
import { forgetSession, rememberSession, stubBackend } from "../../test/backend";
import { openMenu } from "../../test/menu";
import { linePacks, quotationActions } from "./lib/quotations";
import { suggestedBatches, type ProductionRow } from "./schemas/production-schema";
import { quotationFormSchema } from "./schemas/quotation-schema";

HTMLElement.prototype.hasPointerCapture = () => false;
HTMLElement.prototype.setPointerCapture = () => {};
HTMLElement.prototype.releasePointerCapture = () => {};
HTMLElement.prototype.scrollIntoView = () => {};
afterEach(() => { cleanup(); forgetSession(); });

const view = "ViewCustomerQuotations";
const row = (status: number) => ({ id: "q-1", code: "QT-0001", customerId: "c-1", customerName: "Tobinco", quotationDate: "2026-12-20T00:00:00Z", requiredDeliveryDate: "2027-01-15T00:00:00Z", products: 12, totalPacks: 2400, status, holdNote: status === 2 ? "Credit check" : null });
const detail = (status: number) => ({ ...row(status), notes: "Deliver to Kumasi",
  lines: [{ productId: "p1", productName: "Amoxicillin 250mg", productCode: "AMX", productPackingId: "k1", packingStyle: "10 x 10", packPerShipper: 10, shippers: 2, loose: 5, totalPacks: 25, departmentName: "Beta" }],
  productionOrders: [{ id: "cpo-1", code: "CPO-001", departmentName: "Beta", products: 3 }, { id: "cpo-2", code: "CPO-002", departmentName: "Tablet", products: 3 }], holds: [] });
const production = [{ productId: "p1", productName: "Amoxicillin 250mg", productCode: "AMX", productPackingId: "k1", packingStyle: "10 x 10", departmentId: "d-beta", departmentName: "Beta",
  customers: [{ customerId: "c-2", customerName: "Ernest Chemists", quotationId: "q-2", quotationCode: "QT-0002", productionOrderCode: "CPO-005", packs: 700, status: 2 },
    { customerId: "c-1", customerName: "Tobinco", quotationId: "q-1", quotationCode: "QT-0001", productionOrderCode: "CPO-001", packs: 1500, status: 1 }],
  totalRequestedPacks: 2200, standardYieldPerBatch: 1000, fullBatches: 2, halfBatch: true, problem: null }];

interface Call { method: string; path: string; search: string; body: string }
function open(address: string, permissions: string[], status = 0) {
  const backend = stubBackend({ permissions });
  rememberSession();
  const calls: Call[] = [];
  const session = backend.fetcher.getMockImplementation();
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const url = new URL(input.url);
    const path = url.pathname;
    calls.push({ method: input.method, path, search: url.search, body: input.method === "GET" ? "" : await input.clone().text() });
    if (path === "/api/v1/crm/quotations" && input.method === "GET") return Response.json({ data: [row(status)], pageIndex: 1, pageCount: 1, totalRecordCount: 1 });
    if (path === "/api/v1/crm/quotations/q-1" && input.method === "GET") return Response.json(detail(status));
    if (path === "/api/v1/crm/quotations/q-1" && input.method === "DELETE") return new Response(null, { status: 204 });
    if (path.startsWith("/api/v1/crm/quotations/q-1/")) return new Response(null, { status: 204 });
    if (path === "/api/v1/crm/production-orders" || path === "/api/v1/crm/production-orders/my-department") return Response.json(production);
    if (path === "/api/v1/department") return Response.json({ data: [{ id: "d-beta", name: "Beta" }, { id: "d-tab", name: "Tablet" }], pageIndex: 1, pageCount: 1, totalRecordCount: 2 });
    return new Response(null, { status: 404 });
  });
  const router = createMemoryRouter([{ path: "/crm/production-order", element: <CustomerOrdersRoute /> }, { path: "/crm/quotations/:id", element: <QuotationRoute /> },
    { path: "/crm/department-orders", element: <CrmProductionOrdersRoute /> }, { path: "/production/orders", element: <PlanningOrdersRoute /> },
    { path: "/crm/production-order/new", element: <p>Create Quotation page</p> }, { path: "/crm/quotations/:id/edit", element: <p>Edit page</p> }], { initialEntries: [address] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return { calls, router };
}
const writes = (calls: readonly Call[]) => calls.filter((call) => call.method !== "GET").map(({ method, path, body }) => ({ method, path, body }));

it("totals shippers and loose packs, suggests batches and allows only what each status permits", () => {
  expect([linePacks(2, 5, 10), linePacks(Number.NaN, 7, 0), linePacks(3, Number.NaN, 20)]).toEqual([25, 7, 60]);
  const base = { productId: "p", productName: null, productCode: null, productPackingId: null, packingStyle: null, departmentId: "d", departmentName: null, customers: [], totalRequestedPacks: 10, standardYieldPerBatch: 10 };
  const plan = (patch: Partial<ProductionRow>): ProductionRow => ({ ...base, fullBatches: 0, halfBatch: false, problem: null, ...patch });
  expect([suggestedBatches(plan({ fullBatches: 2, halfBatch: true })), suggestedBatches(plan({ halfBatch: true })), suggestedBatches(plan({ fullBatches: 1 })), suggestedBatches(plan({ fullBatches: null, problem: "No standard yield" }))])
    .toEqual(["2 batches + ½", "½ batch", "1 batch", "No standard yield"]);
  expect(quotationActions(0)).toEqual({ edit: true, copy: true, remove: true, hold: true, release: false });
  expect(quotationActions(2)).toEqual({ edit: false, copy: false, remove: false, hold: false, release: true });
  expect(quotationActions(4)).toEqual({ edit: false, copy: true, remove: false, hold: false, release: false });
  const line = { product: { value: "p1", label: "P" }, packing: { value: "k1", label: "K" }, perShipper: 10, shippers: 0, loose: 0 };
  const parse = (lines: object[]) => quotationFormSchema.safeParse({ customer: { value: "c", label: "C" }, quotationDate: new Date(2026, 11, 20), requiredDeliveryDate: new Date(2026, 11, 19), lines, notes: "" });
  expect(parse([line, line]).error?.issues.map((issue) => issue.message)).toEqual(["Enter shippers or loose packs", "Enter shippers or loose packs", "The delivery date cannot be before the quotation date", "This product and packing style is already on the quotation"]);
  // Loose packs are optional: a cleared field (NaN) is fine when shippers are entered, and so is a blank shippers field.
  const withDates = (lines: object[]) => quotationFormSchema.safeParse({ customer: { value: "c", label: "C" }, quotationDate: new Date(2026, 11, 20), requiredDeliveryDate: new Date(2026, 11, 31), lines, notes: "" });
  expect(withDates([{ ...line, shippers: 3, loose: Number.NaN }]).success).toBe(true);
  expect(withDates([{ ...line, shippers: Number.NaN, loose: 4 }]).success).toBe(true);
  expect(withDates([{ ...line, shippers: Number.NaN, loose: Number.NaN }]).error?.issues.map((issue) => issue.message)).toEqual(["Enter shippers or loose packs"]);
});

it("lists quotations with the document's columns and shows only the actions the user's keys allow", async () => {
  open("/crm/production-order", [view]);
  expect(await screen.findByText("QT-0001")).toBeTruthy();
  for (const header of ["Quotation Number", "Customer", "Quotation Date", "Required Delivery Date", "No of Products", "Total Packs", "Status"]) expect(screen.getByRole("columnheader", { name: header })).toBeTruthy();
  expect(screen.getByText("Draft")).toBeTruthy();
  expect(screen.queryByRole("link", { name: "Create Quotation" })).toBeNull();
  await openMenu("Actions for QT-0001");
  expect(screen.getByRole("menuitem", { name: "View" })).toBeTruthy();
  for (const name of ["Edit Quotation", "Copy / Duplicate to draft", "Hold", "Delete"]) expect(screen.queryByRole("menuitem", { name })).toBeNull();
}, 20_000);

it("deletes a draft and holds a quotation only with their keys, a confirmation and a note", async () => {
  const user = userEvent.setup();
  const { calls } = open("/crm/production-order", [view, "CreateCustomerQuotation", "CanDeleteCustomerQuotation", "CanHoldCustomerQuotation"]);
  await screen.findByText("QT-0001");
  expect(screen.getByRole("link", { name: "Create Quotation" })).toBeTruthy();
  await openMenu("Actions for QT-0001");
  await user.click(await screen.findByRole("menuitem", { name: "Delete" }));
  expect(writes(calls)).toEqual([]);
  await user.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Delete" }));
  await waitFor(() => expect(writes(calls)).toEqual([{ method: "DELETE", path: "/api/v1/crm/quotations/q-1", body: "" }]));
  await openMenu("Actions for QT-0001");
  await user.click(await screen.findByRole("menuitem", { name: "Hold" }));
  const dialog = await screen.findByRole("dialog");
  await user.click(within(dialog).getByRole("button", { name: "Hold quotation" }));
  expect(writes(calls)).toHaveLength(1);
  await user.type(within(dialog).getByRole("textbox"), "Credit check");
  await user.click(within(dialog).getByRole("button", { name: "Hold quotation" }));
  await waitFor(() => expect(writes(calls)[1]).toEqual({ method: "POST", path: "/api/v1/crm/quotations/q-1/hold", body: JSON.stringify({ note: "Credit check" }) }));
}, 30_000);

it("offers only Release on a held quotation and shows its production orders and note", async () => {
  open("/crm/quotations/q-1", [view, "CreateCustomerQuotation", "CanAmendCustomerQuotation", "CanHoldCustomerQuotation", "CanDeleteCustomerQuotation"], 2);
  expect(await screen.findByText("CPO-001")).toBeTruthy();
  expect(screen.getByText("Credit check")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Release" })).toBeTruthy();
  for (const name of ["Edit Quotation", "Hold", "Delete", "Copy / Duplicate to draft"]) expect(screen.queryByRole("button", { name }) ?? screen.queryByRole("link", { name })).toBeNull();
}, 20_000);

it("CRM shows every department with a Department column on All; Production Planning reads only its own department", async () => {
  const user = userEvent.setup();
  const { calls } = open("/crm/department-orders", ["CanViewOrder"]);
  expect(await screen.findByText("Amoxicillin 250mg")).toBeTruthy();
  for (const header of ["Product", "Department", "Customers", "Demand", "Std Yield / Batch", "Suggested Batches"]) expect(screen.getByRole("columnheader", { name: header })).toBeTruthy();
  expect(screen.getByText("2 batches + ½")).toBeTruthy();
  expect(screen.getByText("2,200 packs")).toBeTruthy();
  const held = within(screen.getByText("Ernest Chemists").closest("li") ?? document.body);
  for (const text of ["700", "Hold"]) expect(held.getByText(text)).toBeTruthy();
  expect(held.getByRole("link", { name: "QT-0002" }).getAttribute("href")).toBe("/crm/quotations/q-2");
  expect(screen.getByText("Hold")).toBeTruthy();
  // Largest request first, each with its share of the 2,200 packs.
  expect([...document.querySelectorAll<HTMLElement>("[data-share]")].map((bar) => Math.round(Number.parseFloat(bar.style.width)))).toEqual([68, 32]);
  await user.click(await screen.findByRole("tab", { name: "Tablet" }));
  await waitFor(() => expect(calls.some((call) => call.path === "/api/v1/crm/production-orders" && call.search.includes("departmentId=d-tab"))).toBe(true));
  await waitFor(() => expect(screen.queryByRole("columnheader", { name: "Department" })).toBeNull());
  cleanup();
  const planning = open("/production/orders", ["CanViewOrder"]);
  expect(await screen.findByText("Amoxicillin 250mg")).toBeTruthy();
  expect(planning.calls.some((call) => call.path === "/api/v1/crm/production-orders/my-department")).toBe(true);
  expect(screen.queryByRole("tab")).toBeNull();
  expect(screen.queryByRole("columnheader", { name: "Department" })).toBeNull();
}, 30_000);

// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import { ApiProvider } from "@/shared/api/api-provider";
import { SessionProvider } from "@/shared/auth/session-provider";
import { forgetSession, rememberSession, stubBackend } from "@/test/backend";
import { openMenu } from "@/test/menu";
import { modules } from "../registry";
import { canAccess, routeAccessRule } from "../registry-model";
import { ReturnsPage } from "./components/returns-page";
import { batchHistorySchema, exceptionKeys, exceptionTypes, returnsPath } from "./lib/exceptions";
import { loadProblems } from "./lib/loading";
import { packSources, waybillChoices } from "./lib/sources";

HTMLElement.prototype.hasPointerCapture = () => false;
HTMLElement.prototype.setPointerCapture = () => {};
HTMLElement.prototype.releasePointerCapture = () => {};
HTMLElement.prototype.scrollIntoView = () => {};
afterEach(() => { cleanup(); forgetSession(); });

const base = { id: "e1", code: "EX-261223-001", type: 0, status: 0, batchManufacturingRecordId: "b1", batchNumber: "B-1", productName: "Paracetamol", packingStyle: "10 x 10", packsPerShipper: 20, departmentName: "Tablet",
  customerId: "c1", customerName: "Alpha Pharmacy", originalWaybill: "WB-1", recalled: false, packs: 50, restrictedPacks: 50, reason: "Crushed cartons", createdAt: "2026-12-23T10:00:00Z", repackagings: [], shipments: [] };
const ready = { ...base, status: 2, restrictedPacks: 0, readyPacks: 45 };
const history = { batchManufacturingRecordId: "b1", batchNumber: "B-1", productName: "Paracetamol", recallCode: null, recallOpen: false,
  stocks: [{ finishedGoodsTransferNoteId: "n1", transferNoteNumber: "FGTN-1", packingStyle: "10 x 10", packsPerShipper: 20, receivedPacks: 500, freePacks: 30, reservedPacks: 0, restrictedPacks: 0 }],
  consignments: [{ finishedGoodsTransferNoteId: "n1", customerId: "c1", customerName: "Alpha Pharmacy", packingListId: "p1", packingListCode: "PL-1", waybillCode: "WB-1", invoiceNumber: "INV-9", packsPerShipper: 20,
    dispatchedAt: "2026-12-01T00:00:00Z", deliveredAt: "2026-12-02T00:00:00Z", dispatchedPacks: 100, receivedPacks: 90 }],
  holdings: [{ finishedGoodsTransferNoteId: "n1", customerId: "c1", customerName: "Alpha Pharmacy", packingStyle: "10 x 10", packsPerShipper: 20, dispatchedPacks: 100, heldPacks: 90, refusablePacks: 100 }],
  exceptions: [], transfers: [{ id: "t1", code: "CTR-1", fromCustomerName: "Alpha Pharmacy", toCustomerName: "Beta Pharmacy", toCustomerContact: "0200000000", packs: 5, transferredAt: "2026-12-10T00:00:00Z" }] };
const shipment = { id: "s1", code: "RLD-1", waybillCode: "RWB-1", status: 0, customerName: "Alpha Pharmacy", vehicle: "GT-1", driverName: "Kofi", driverPhone: "024", loadedAt: "2026-12-23T11:00:00Z",
  lines: [{ exceptionId: "e1", exceptionCode: base.code, productName: "Paracetamol", batchNumber: "B-1", packsPerShipper: 20, packs: 45 }] };
const page = (data: object[]) => ({ data, pageIndex: 1, pageCount: 1, totalRecordCount: data.length });
const root = "/api/v1/finished-goods-exceptions";
interface Call { method: string; path: string; search: URLSearchParams; body: object | null }

function open(permissions: string[], { record = base as object, address = returnsPath, sent = shipment as object } = {}) {
  const backend = stubBackend({ permissions: [exceptionKeys.view, ...permissions] }); const session = backend.fetcher.getMockImplementation();
  rememberSession(); const calls: Call[] = [];
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const url = new URL(input.url);
    calls.push({ method: input.method, path: url.pathname, search: url.searchParams, body: input.method === "GET" ? null : await input.clone().json().catch(() => null) as object | null });
    if (input.method === "POST") return Response.json("new-id");
    if (input.method === "PUT") return new Response(null, { status: 204 });
    if (url.pathname === root) return Response.json(page([record]));
    if (url.pathname === `${root}/batches`) return Response.json([history]);
    if (url.pathname === `${root}/batches/b1`) return Response.json(history);
    if (url.pathname === `${root}/ready`) return Response.json([ready]);
    if (url.pathname === `${root}/shipments`) return Response.json(page([sent]));
    if (url.pathname === "/api/v1/shipping/loading-supervisors") return Response.json([{ id: "u1", name: "Ama Mensah" }]);
    return new Response(null, { status: 404 });
  });
  const router = createMemoryRouter([{ path: returnsPath, element: <ReturnsPage /> }], { initialEntries: [address] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return calls;
}
const writes = (calls: readonly Call[]) => calls.filter((call) => call.method !== "GET");
const menuItems = async () => (await screen.findAllByRole("menuitem")).map((item) => item.textContent);

it("opens only with its view key", () => {
  const rule = routeAccessRule(modules, returnsPath) ?? { kind: "all" as const, permissions: ["never"] };
  expect(canAccess(rule, { state: "authenticated", permissions: new Set([exceptionKeys.view]) })).toBe(true);
  expect(canAccess(rule, { state: "authenticated", permissions: new Set(["CanViewFinishedGoodsShipping", exceptionKeys.log]) })).toBe(false);
});

it("names all seven exception types in the server's order", () => {
  expect(exceptionTypes.map((item) => item.label)).toEqual(["Customer Return", "Transport Damage", "Product Rejection", "Batch Recall", "Repackaging", "Authorized Rework", "Destruction"]);
});

it("offers the packs each type can take, and own stock only where no customer is needed", () => {
  const parsed = batchHistorySchema.parse(history);
  expect(packSources(parsed, 0).map((item) => [item.customerId, item.packs])).toEqual([["c1", 90]]);
  expect(packSources(parsed, 1).map((item) => item.packs)).toEqual([100]);
  expect(packSources(parsed, 6).map((item) => [item.customerId, item.packs])).toEqual([["c1", 90], [null, 30]]);
  const [customer, own] = packSources(parsed, 4);
  expect(waybillChoices(parsed, customer ?? null).map((item) => item.packingListId)).toEqual(["p1"]);
  expect(waybillChoices(parsed, own ?? null)).toEqual([]);
});

it("logs a customer return against its waybill, and refuses more packs than the customer has", async () => {
  const calls = open([exceptionKeys.log]);
  await userEvent.click(await screen.findByRole("button", { name: "Log Return, Recall, or Rework" }));
  const dialog = within(await screen.findByRole("dialog"));
  const choose = async (field: RegExp, choice: RegExp, search?: string) => {
    await userEvent.click(await dialog.findByRole("combobox", { name: field }));
    if (search) await userEvent.type(await screen.findByPlaceholderText("Type the batch number"), search);
    await userEvent.click(await screen.findByRole("option", { name: choice }));
  };
  await choose(/Exception Type/, /Customer Return/);
  await choose(/Affected Batch/, /B-1/, "B-1");
  await waitFor(() => expect(dialog.getByRole("combobox", { name: /^Customer/ })).toHaveProperty("disabled", false));
  await choose(/^Customer/, /Alpha Pharmacy/);
  await choose(/Original Waybill/, /WB-1/);
  const packs = dialog.getByRole("spinbutton", { name: /Quantity/ });
  await userEvent.type(packs, "95");
  await userEvent.type(dialog.getByRole("textbox", { name: /Reason/ }), "Crushed cartons");
  await userEvent.click(dialog.getByRole("button", { name: "Record Exception" }));
  expect(await dialog.findByText("Enter at most 90 packs")).toBeTruthy();
  expect(writes(calls)).toEqual([]);
  await userEvent.clear(packs); await userEvent.type(packs, "50");
  await userEvent.click(dialog.getByRole("button", { name: "Record Exception" }));
  await waitFor(() => expect(writes(calls)).toHaveLength(1));
  expect(writes(calls)[0]).toMatchObject({ method: "POST", path: root, body: { type: 0, finishedGoodsTransferNoteId: "n1", customerId: "c1", packingListId: "p1", originalWaybill: "WB-1", packs: 50, reason: "Crushed cartons" } });
}, 30_000);

it("shows no task without its key", async () => {
  open([]);
  await screen.findByText("Paracetamol");
  expect(screen.queryByRole("button", { name: "Log Return, Recall, or Rework" })).toBeNull();
  await openMenu(`Actions for ${base.code}`);
  expect(await menuItems()).toEqual(["View Details"]);
});

it.each([[exceptionKeys.repackage, "Send for repackaging"], [exceptionKeys.rework, "Authorise rework"], [exceptionKeys.destroy, "Record destruction"], [exceptionKeys.cancel, "Cancel record"]])("offers %s only its own task", async (key, label) => {
  open([key]);
  await screen.findByText("Paracetamol");
  await openMenu(`Actions for ${base.code}`);
  expect(await menuItems()).toEqual([label, "View Details"]);
});

it("offers only destruction for a recalled batch", async () => {
  open([exceptionKeys.repackage, exceptionKeys.rework, exceptionKeys.destroy, exceptionKeys.cancel], { record: { ...base, type: 3, recalled: true } });
  await screen.findByText("Paracetamol");
  await openMenu(`Actions for ${base.code}`);
  expect(await menuItems()).toEqual(["Record destruction", "View Details"]);
});

it("sends part of the packs for repackaging, and asks for evidence before a destruction", async () => {
  const calls = open([exceptionKeys.repackage, exceptionKeys.destroy]);
  await screen.findByText("Paracetamol");
  await openMenu(`Actions for ${base.code}`);
  await userEvent.click(await screen.findByRole("menuitem", { name: "Send for repackaging" }));
  let dialog = within(await screen.findByRole("dialog"));
  const packs = await dialog.findByRole("spinbutton", { name: /Quantity/ });
  await userEvent.clear(packs); await userEvent.type(packs, "40");
  await userEvent.click(dialog.getByRole("button", { name: "Send for repackaging" }));
  await waitFor(() => expect(writes(calls)).toHaveLength(1));
  expect(writes(calls)[0]).toMatchObject({ method: "PUT", path: `${root}/e1/repackage`, body: { packs: 40 } });
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  await openMenu(`Actions for ${base.code}`);
  await userEvent.click(await screen.findByRole("menuitem", { name: "Record destruction" }));
  dialog = within(await screen.findByRole("dialog"));
  await dialog.findByRole("spinbutton", { name: /Quantity/ });
  await userEvent.click(dialog.getByRole("button", { name: "Record destruction" }));
  expect(await dialog.findByText("Enter the destruction reference and who authorised it")).toBeTruthy();
  expect(writes(calls)).toHaveLength(1);
}, 30_000);

it("loads finished goods straight back to the same customer, with the shipping key", async () => {
  const calls = open(["CanLoadFinishedGoods"], { record: ready });
  await screen.findByText("Paracetamol");
  await openMenu(`Actions for ${base.code}`);
  await userEvent.click(await screen.findByRole("menuitem", { name: "Load for customer" }));
  const dialog = within(await screen.findByRole("dialog"));
  expect(await dialog.findByRole("spinbutton", { name: `Load packs for ${base.code}` })).toHaveProperty("value", "45");
  await userEvent.click(dialog.getByRole("button", { name: "Complete Loading" }));
  expect(await dialog.findByText("Enter the vehicle.")).toBeTruthy();
  await userEvent.type(dialog.getByLabelText("Vehicle"), "GT-1"); await userEvent.type(dialog.getByLabelText("Driver name"), "Kofi"); await userEvent.type(dialog.getByLabelText("Driver phone"), "024");
  await userEvent.click(dialog.getByRole("combobox", { name: "Loading Supervisor" })); await userEvent.click(await screen.findByRole("option", { name: /Ama Mensah/ }));
  await userEvent.click(dialog.getByRole("button", { name: "Complete Loading" }));
  await waitFor(() => expect(writes(calls)).toHaveLength(1));
  expect(calls.find((call) => call.path === `${root}/ready`)?.search.get("customerId")).toBe("c1");
  expect(writes(calls)[0]).toMatchObject({ path: `${root}/shipments`, body: { customerId: "c1", vehicle: "GT-1", loadingSupervisorId: "u1", lines: [{ exceptionId: "e1", packs: 45 }] } });
}, 30_000);

it("gives a loaded vehicle dispatch and unload, and a dispatched one delivery, each with its key", async () => {
  const keys = ["CanDispatchFinishedGoods", "CanUnloadFinishedGoods", "CanDeliverFinishedGoods"];
  open(keys, { address: `${returnsPath}?tab=sent` });
  await screen.findByText("RWB-1"); await openMenu("Actions for RWB-1");
  expect(await menuItems()).toEqual(["Print waybill", "Dispatch", "Unload vehicle"]);
  cleanup();
  open(keys, { address: `${returnsPath}?tab=sent`, sent: { ...shipment, status: 1 } });
  await screen.findByText("RWB-1"); await openMenu("Actions for RWB-1");
  expect(await menuItems()).toEqual(["Print waybill", "Record delivery"]);
  cleanup();
  open([], { address: `${returnsPath}?tab=sent` });
  await screen.findByText("RWB-1"); await openMenu("Actions for RWB-1");
  expect(await menuItems()).toEqual(["Print waybill"]);
});

it("shows everything about a batch found by its number", async () => {
  open([], { address: `${returnsPath}?tab=batch&batch=b1` });
  for (const text of ["INV-9", "WB-1", "FGTN-1", "CTR-1", "Beta Pharmacy"]) expect(await screen.findByText(text)).toBeTruthy();
});

it("lists every loading problem at once", () => {
  expect(loadProblems({ vehicle: "", driver: "", phone: "", supervisor: "" }, [{ code: "EX-1", packs: 9, ready: 5 }])).toHaveLength(4);
  expect(loadProblems({ vehicle: "GT", driver: "K", phone: "0", supervisor: "u" }, [{ code: "EX-1", packs: 0, ready: 5 }])).toEqual(["Enter the packs to load."]);
});

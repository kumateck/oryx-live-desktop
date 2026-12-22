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
import { modules } from "../registry";
import { canAccess, routeAccessRule } from "../registry-model";
import { ShippingPage } from "./components/shipping-page";
import { loadingProblems, owedPacks, replacementKey } from "./lib/loading";
import { podProblems } from "./lib/pod";
import { shippingKeys } from "./lib/shipping";

HTMLElement.prototype.hasPointerCapture = () => false;
HTMLElement.prototype.setPointerCapture = () => {};
HTMLElement.prototype.releasePointerCapture = () => {};
HTMLElement.prototype.scrollIntoView = () => {};
afterEach(() => { cleanup(); forgetSession(); });

const supervisor = "40000000-0000-4000-8000-000000000001";
const ready = [{ commercialTransactionId: "ct-1", code: "CT-001", customerName: "Mercy Pharmacy", status: "Ready for Loading", orderApproved: true, packingLists: ["PL-001"], lines: [
  { allocateProductionOrderId: "pl-1", packingListCode: "PL-001", productName: "Amoxil", productPackingId: "k1", packingStyle: "10 x 10", packsPerShipper: 20, finishedGoodsTransferNoteId: "n1", batchNumber: "B-1", plannedPacks: 40 },
  { allocateProductionOrderId: "pl-1", packingListCode: "PL-001", productName: "Amoxil", productPackingId: "k1", packingStyle: "10 x 10", packsPerShipper: 20, finishedGoodsTransferNoteId: "n2", batchNumber: "B-2", plannedPacks: 10 }],
  owed: [], stock: [{ finishedGoodsTransferNoteId: "n1", productPackingId: "k1", batchNumber: "B-1", expiryDate: "2028-01-01T00:00:00Z", availablePacks: 15 }, { finishedGoodsTransferNoteId: "n3", productPackingId: "k1", batchNumber: "B-3", expiryDate: "2029-01-01T00:00:00Z", availablePacks: 25 }] }];
const record = { id: "lr-1", code: "LR-001", commercialTransactionCode: "CT-001", customerName: "Mercy Pharmacy", vehicle: "GT-1234-26", containerReference: "C-9",
  loadingSupervisorName: "Ama Mensah", driverName: "Kofi", driverPhone: "0240000000", completedAt: "2026-12-20T10:00:00Z", status: "Loaded", waybillCode: null, orderApproved: true, dispatched: false, totalLoaded: 50,
  lines: [{ id: "lrl-1", packingListCode: "PL-001", productName: "Amoxil", batchNumber: "B-1", plannedPacks: 40, loadedPacks: 40 }] };
const waybill = (status: number, shipmentStatus: number | null) => ({ id: "wb-1", code: "WB-001", loadingRecordCode: "LR-001", customerName: "Mercy Pharmacy", deliveryMethod: 0,
  status, shipmentStatus, totalLoaded: 50, totalDelivered: 0, issuedAt: "2026-12-20T11:00:00Z",
  lines: [{ id: "wl-1", productName: "Amoxil", batchNumber: "B-1", packsPerShipper: 20, loadedPacks: 40 }, { id: "wl-2", productName: "Amoxil", batchNumber: "B-2", packsPerShipper: 20, loadedPacks: 10 }] });
const substitution = { id: "bs-1", code: "BS-001", packingListCode: "PL-001", productName: "Amoxil", originalBatch: "B-1", replacementBatch: "B-3", packs: 10,
  reason: "Damaged shippers", supervisorName: "Ama Mensah", status: 0, createdAt: "2026-12-20T12:00:00Z" };
const page = (data: object[]) => ({ data, pageIndex: 1, pageCount: 1, totalRecordCount: data.length });
interface Call { method: string; path: string; body: object | null }

function open(tab: string, permissions: string[], { waybillStatus = 0, shipment = null as number | null, approved = true } = {}) {
  const backend = stubBackend({ permissions }); const session = backend.fetcher.getMockImplementation();
  rememberSession(); const calls: Call[] = [];
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const path = new URL(input.url).pathname;
    calls.push({ method: input.method, path, body: input.method === "GET" ? null : await input.clone().json().catch(() => null) as object | null });
    if (path === "/api/v1/shipping/ready-for-loading") return Response.json(ready.map((row) => ({ ...row, orderApproved: approved })));
    if (path === "/api/v1/shipping/loading-supervisors") {
      const term = new URL(input.url).searchParams.get("searchQuery")?.toLowerCase() ?? "";
      return Response.json([{ id: supervisor, name: "Ama Mensah", departmentName: "FG Warehouse" }, { id: "40000000-0000-4000-8000-000000000002", name: "Yaw Boateng", departmentName: "Production" }].filter((person) => person.name.toLowerCase().includes(term)));
    }
    if (path === "/api/v1/shipping/loading-records" && input.method === "POST") return Response.json({ id: "lr-2", code: "LR-002" }, { status: 201 });
    if (path === "/api/v1/shipping/loading-records") return Response.json(page([{ ...record, orderApproved: approved }]));
    if (path === "/api/v1/shipping/waybills" && input.method === "POST") return Response.json({ id: "wb-2", code: "WB-002" }, { status: 201 });
    if (path === "/api/v1/shipping/waybills") return Response.json(page([waybill(waybillStatus, shipment)]));
    if (path === "/api/v1/shipping/batch-substitutions/candidates") return Response.json([{ id: "pl-1", code: "PL-001", customerName: "Mercy Pharmacy", batches: [
      { finishedGoodsTransferNoteId: "n1", batchNumber: "B-1", productName: "Amoxil", packs: 40, replacements: [{ finishedGoodsTransferNoteId: "n3", batchNumber: "B-3", expiryDate: "2029-01-01T00:00:00Z", availablePacks: 25 }] }] }]);
    if (path === "/api/v1/shipping/batch-substitutions" && input.method === "POST") return Response.json({ id: "bs-2", code: "BS-002" }, { status: 201 });
    if (path === "/api/v1/shipping/batch-substitutions") return Response.json(page([substitution]));
    if (input.method === "PUT") return new Response(null, { status: 204 });
    return new Response(null, { status: 404 });
  });
  const router = createMemoryRouter([{ element: <PageSearchProvider><AnimatedSearch groups={[]} /><Outlet /></PageSearchProvider>,
    children: [{ path: "/warehouse/shipping", element: <ShippingPage /> }] }], { initialEntries: [`/warehouse/shipping?tab=${tab}`] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return calls;
}
const writes = (calls: readonly Call[]) => calls.filter((call) => call.method !== "GET");
const allow = (permissions: string[]) => canAccess(routeAccessRule(modules, "/warehouse/shipping") ?? { kind: "all", permissions: ["never"] },
  { state: "authenticated", permissions: new Set(permissions) });
async function choose(label: string, option: RegExp | string) {
  await userEvent.click(screen.getByRole("combobox", { name: label }));
  await userEvent.click(await screen.findByRole("option", { name: option }));
}

it("opens the page with the shipping or substitution view key, and shows only the tabs a person may see", async () => {
  expect(allow([shippingKeys.view])).toBe(true);
  expect(allow([shippingKeys.viewSubstitutions])).toBe(true);
  expect(allow([shippingKeys.load, shippingKeys.dispatch, "CanViewWaybillForFgw"])).toBe(false);
  open("ready", [shippingKeys.viewSubstitutions]);
  expect((await screen.findAllByRole("tab")).map((tab) => tab.textContent)).toEqual(["Batch Substitution"]);
  expect(await screen.findByText("BS-001")).toBeTruthy();
});

it("completes loading with the loader key, asking for a reason for each shortage", async () => {
  const calls = open("ready", [shippingKeys.view, shippingKeys.load]);
  await screen.findByText("CT-001");
  await openMenu("Actions for CT-001");
  await userEvent.click(await screen.findByRole("menuitem", { name: "Create Loading Record" }));
  const dialog = within(await screen.findByRole("dialog"));
  await userEvent.type(dialog.getByLabelText("Vehicle"), "GT-1234-26");
  await userEvent.type(dialog.getByLabelText("Container"), "C-9");
  // The server sends only the first 50 people, so the search is asked of the server.
  await userEvent.click(dialog.getByRole("combobox", { name: "Loading Supervisor" }));
  expect(await screen.findAllByRole("option")).toHaveLength(2);
  await userEvent.type(screen.getByPlaceholderText("Search by name"), "ama");
  await waitFor(() => expect(screen.getAllByRole("option").map((item) => item.textContent)).toEqual(["Ama Mensah · FG Warehouse"]));
  await userEvent.click(screen.getByRole("option", { name: /Ama Mensah/ }));
  await userEvent.type(dialog.getByLabelText("Driver name"), "Kofi");
  await userEvent.type(dialog.getByLabelText("Driver phone"), "0240000000");
  const loaded = dialog.getByLabelText("Loaded packs for B-2");
  await userEvent.clear(loaded); await userEvent.type(loaded, "6");
  await userEvent.click(dialog.getByRole("button", { name: "Complete Loading" }));
  expect(await dialog.findByText("B-2: give the reason for the shortage.")).toBeTruthy();
  expect(writes(calls)).toEqual([]);
  await userEvent.type(dialog.getByLabelText("Shortage reason for B-2"), "Torn shipper");
  await userEvent.click(dialog.getByRole("button", { name: "Complete Loading" }));
  await waitFor(() => expect(writes(calls)).toHaveLength(1));
  expect(writes(calls)[0]?.body).toEqual({ commercialTransactionId: "ct-1", vehicle: "GT-1234-26", containerReference: "C-9", loadingSupervisorId: supervisor, driverName: "Kofi", driverPhone: "0240000000",
    replacements: [],
    lines: [{ allocateProductionOrderId: "pl-1", finishedGoodsTransferNoteId: "n1", loadedPacks: 40, damagedPacks: 0, damageNotes: null, shortageReason: null },
      { allocateProductionOrderId: "pl-1", finishedGoodsTransferNoteId: "n2", loadedPacks: 6, damagedPacks: 0, damageNotes: null, shortageReason: "Torn shipper" }] });
}, 30_000);

it("sends a damaged shipper back for repackaging and replaces it from the same batch and another", async () => {
  const calls = open("ready", [shippingKeys.view, shippingKeys.load]);
  await screen.findByText("CT-001");
  await openMenu("Actions for CT-001");
  await userEvent.click(await screen.findByRole("menuitem", { name: "Create Loading Record" }));
  const dialog = within(await screen.findByRole("dialog"));
  const fill = async (label: string, value: string) => { const field = dialog.getByLabelText(label); await userEvent.clear(field); await userEvent.type(field, value); };
  await fill("Vehicle", "GT-1"); await fill("Driver name", "Kofi"); await fill("Driver phone", "0240000000");
  await userEvent.click(dialog.getByRole("combobox", { name: "Loading Supervisor" }));
  await userEvent.click(await screen.findByRole("option", { name: /Ama Mensah/ }));
  expect(dialog.queryByRole("region", { name: "Replace damaged packs" })).toBeNull();
  await fill("Damaged packs for B-1", "20");
  // The damaged packs come off the loaded ones; they are not a shortage, so no reason is asked.
  expect(dialog.getByLabelText("Loaded packs for B-1")).toHaveProperty("value", "20");
  expect(dialog.queryByLabelText("Shortage reason for B-1")).toBeNull();
  await fill("Damage notes for B-1", "Crushed by forklift");
  await fill("Replacement packs from B-1 for PL-001", "15");
  await fill("Replacement packs from B-3 for PL-001", "6");
  await userEvent.click(dialog.getByRole("button", { name: "Complete Loading" }));
  expect(await dialog.findByText("Amoxil on PL-001: only 20 damaged packs can be replaced.")).toBeTruthy();
  expect(writes(calls)).toEqual([]);
  await fill("Replacement packs from B-3 for PL-001", "5");
  await userEvent.click(dialog.getByRole("button", { name: "Complete Loading" }));
  await waitFor(() => expect(writes(calls)).toHaveLength(1));
  expect(writes(calls)[0]?.body).toMatchObject({ lines: [{ finishedGoodsTransferNoteId: "n1", loadedPacks: 20, damagedPacks: 20, damageNotes: "Crushed by forklift", shortageReason: null }, { finishedGoodsTransferNoteId: "n2", loadedPacks: 10, damagedPacks: 0 }],
    replacements: [{ allocateProductionOrderId: "pl-1", productPackingId: "k1", finishedGoodsTransferNoteId: "n1", packs: 15 }, { allocateProductionOrderId: "pl-1", productPackingId: "k1", finishedGoodsTransferNoteId: "n3", packs: 5 }] });
}, 40_000);

it("replaces packs still owed from an earlier loading, without taking one batch twice over two packing lists", () => {
  const owedLine = (list: string) => ({ allocateProductionOrderId: list, packingListCode: list, productName: "Amoxil", productPackingId: "k1", packingStyle: null, packsPerShipper: 20, packs: 10 });
  const stock = [{ finishedGoodsTransferNoteId: "n3", productPackingId: "k1", batchNumber: "B-3", expiryDate: null, availablePacks: 12 }];
  const owed = owedPacks({ owed: [owedLine("PL-1"), owedLine("PL-2")], stock }, []);
  const header = { vehicle: "v", supervisor: "s", driver: "d", phone: "p" };
  const chosen = (first: number, second: number) => new Map(owed.map((group, index) => [replacementKey(group, "n3"), index === 0 ? first : second]));
  expect(loadingProblems(header, [], owed, chosen(6, 6))).toEqual([]);
  expect(loadingProblems(header, [], owed, chosen(10, 10))).toEqual(["Batch B-3 has only 12 packs free."]);
  expect(loadingProblems(header, [], owed, chosen(0, 0))).toEqual(["Load at least one pack."]);
});

it("offers no loading, waybill, dispatch or POD without their keys", async () => {
  open("ready", [shippingKeys.view]);
  await screen.findByText("CT-001");
  // With no action allowed the row has no menu at all.
  expect(screen.queryByRole("button", { name: "Actions for CT-001" })).toBeNull();
  cleanup(); forgetSession();
  open("loading", [shippingKeys.view]);
  await screen.findByText("LR-001");
  await openMenu("Actions for LR-001");
  expect(screen.queryByRole("menuitem", { name: "Generate Waybill" })).toBeNull();
  cleanup(); forgetSession();
  open("waybills", [shippingKeys.view]);
  await screen.findByText("WB-001");
  await openMenu("Actions for WB-001");
  expect(await screen.findByRole("menuitem", { name: "Print" })).toBeTruthy();
  expect(screen.queryByRole("menuitem", { name: "Dispatch" })).toBeNull();
}, 30_000);

it("generates a waybill with its delivery method", async () => {
  const calls = open("loading", [shippingKeys.view, shippingKeys.waybill]);
  await screen.findByText("LR-001");
  await openMenu("Actions for LR-001");
  await userEvent.click(await screen.findByRole("menuitem", { name: "Generate Waybill" }));
  await choose("Delivery method", "Customer pickup");
  await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Generate Waybill" }));
  await waitFor(() => expect(writes(calls).map((call) => [call.path, call.body])).toEqual([["/api/v1/shipping/waybills", { loadingRecordId: "lr-1", deliveryMethod: 1 }]]));
}, 20_000);

it("loads an order that is not approved yet, but offers no waybill until it is", async () => {
  open("ready", [shippingKeys.view, shippingKeys.load], { approved: false });
  expect(await screen.findByText("Order not approved yet")).toBeTruthy();
  await openMenu("Actions for CT-001");
  await userEvent.click(await screen.findByRole("menuitem", { name: "Create Loading Record" }));
  expect(within(await screen.findByRole("dialog")).getByText(/the waybill and dispatch wait for the approval/)).toBeTruthy();
  cleanup(); forgetSession();
  open("loading", [shippingKeys.view, shippingKeys.waybill], { approved: false });
  await screen.findByText("LR-001");
  await openMenu("Actions for LR-001");
  expect(await screen.findByRole("menuitem", { name: "View batches" })).toBeTruthy();
  expect(screen.queryByRole("menuitem", { name: "Generate Waybill" })).toBeNull();
}, 20_000);

it("unloads a vehicle with a reason, only with the unload key", async () => {
  const calls = open("loading", [shippingKeys.view, shippingKeys.unload], { approved: false });
  await screen.findByText("LR-001");
  await openMenu("Actions for LR-001");
  await userEvent.click(await screen.findByRole("menuitem", { name: "Unload vehicle" }));
  const dialog = within(await screen.findByRole("dialog"));
  await userEvent.type(dialog.getByRole("textbox", { name: /Reason/ }), "Order rejected");
  await userEvent.click(dialog.getByRole("button", { name: "Unload vehicle" }));
  await waitFor(() => expect(writes(calls).map((call) => [call.path, call.body])).toEqual([["/api/v1/shipping/loading-records/lr-1/unload", { reason: "Order rejected" }]]));
  cleanup(); forgetSession();
  open("loading", [shippingKeys.view, shippingKeys.load]);
  await screen.findByText("LR-001");
  await openMenu("Actions for LR-001");
  expect(screen.queryByRole("menuitem", { name: "Unload vehicle" })).toBeNull();
}, 20_000);

it("dispatches a waybill after confirmation", async () => {
  const calls = open("waybills", [shippingKeys.view, shippingKeys.dispatch]);
  await screen.findByText("WB-001");
  await openMenu("Actions for WB-001");
  await userEvent.click(await screen.findByRole("menuitem", { name: "Dispatch" }));
  await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Dispatch" }));
  await waitFor(() => expect(writes(calls).map((call) => call.path)).toEqual(["/api/v1/shipping/waybills/wb-1/dispatch"]));
}, 20_000);

it("records a partial delivery with notes", async () => {
  const calls = open("waybills", [shippingKeys.view, shippingKeys.deliver], { waybillStatus: 1, shipment: 0 });
  await screen.findByText("WB-001");
  await openMenu("Actions for WB-001");
  await userEvent.click(await screen.findByRole("menuitem", { name: "Record POD" }));
  const dialog = within(await screen.findByRole("dialog"));
  await choose("Shipment status", "Partially delivered");
  const second = dialog.getByLabelText("Delivered packs for B-2");
  await userEvent.clear(second); await userEvent.type(second, "4");
  await userEvent.click(dialog.getByRole("button", { name: "Record POD" }));
  expect(await dialog.findByText("Describe what happened in the delivery notes.")).toBeTruthy();
  await userEvent.type(dialog.getByLabelText("Delivery notes"), "Six packs crushed");
  await userEvent.type(dialog.getByLabelText("Received by"), "Pharmacist");
  await userEvent.click(dialog.getByRole("button", { name: "Record POD" }));
  await waitFor(() => expect(writes(calls)).toHaveLength(1));
  expect(writes(calls)[0]?.body).toEqual({ shipmentStatus: 1, podReference: null, receivedBy: "Pharmacist", deliveryNotes: "Six packs crushed",
    lines: [{ lineId: "wl-1", deliveredPacks: 40 }, { lineId: "wl-2", deliveredPacks: 4 }] });
}, 30_000);

it("applies the POD rules the server enforces", () => {
  const lines = [{ loaded: 10, delivered: 10 }];
  expect(podProblems(2, 10, 10, "", lines)).toEqual([]);
  expect(podProblems(2, 10, 8, "", [{ loaded: 10, delivered: 8 }])).toHaveLength(1);
  expect(podProblems(1, 10, 10, "late", lines)).toEqual(["Partially delivered needs some, but not all, packs delivered."]);
  expect(podProblems(3, 10, 10, "", lines)).toEqual(["Describe what happened in the delivery notes."]);
  expect(podProblems(0, 10, 0, "", [{ loaded: 10, delivered: 0 }])).toEqual([]);
});

it("records a batch substitution with the request key and approves it only with the approve key", async () => {
  const calls = open("substitution", [shippingKeys.viewSubstitutions, shippingKeys.requestSubstitution]);
  await screen.findByText("BS-001");
  expect(screen.queryByRole("button", { name: "Actions for BS-001" })).toBeNull();
  await userEvent.click(screen.getByRole("button", { name: "Record Batch Substitution" }));
  await choose("Packing list", /PL-001/);
  await choose("Original batch", /B-1/);
  await choose("Replacement batch", /B-3/);
  const dialog = within(screen.getByRole("dialog"));
  const packs = dialog.getByLabelText(/Packs/);
  await userEvent.clear(packs); await userEvent.type(packs, "10");
  await userEvent.type(dialog.getByLabelText("Reason"), "Damaged shippers");
  await userEvent.click(dialog.getByRole("button", { name: "Record Substitution" }));
  await waitFor(() => expect(writes(calls).map((call) => call.body)).toEqual([{ allocateProductionOrderId: "pl-1", originalNoteId: "n1", replacementNoteId: "n3", packs: 10, reason: "Damaged shippers" }]));
  cleanup(); forgetSession();
  const approved = open("substitution", [shippingKeys.viewSubstitutions, shippingKeys.approveSubstitution]);
  await screen.findByText("BS-001");
  expect(screen.queryByRole("button", { name: "Record Batch Substitution" })).toBeNull();
  await openMenu("Actions for BS-001");
  expect(screen.queryByRole("menuitem", { name: "Reject" })).toBeNull();
  await userEvent.click(await screen.findByRole("menuitem", { name: "Approve" }));
  await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Approve" }));
  await waitFor(() => expect(writes(approved).map((call) => [call.path, call.body])).toEqual([["/api/v1/shipping/batch-substitutions/bs-1/approve", { comments: null }]]));
}, 40_000);

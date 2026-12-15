// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import ApprovedProductsRoute from "../../pages/(workspace)/warehouse/approved-products/page";
import TransferNotesRoute from "../../pages/(workspace)/warehouse/finished-goods-transfer-notes/page";
import { NoteDetailPage } from "./note-pages";
import { ApiProvider } from "../../shared/api/api-provider";
import { SessionProvider } from "../../shared/auth/session-provider";
import { forgetSession, rememberSession, stubBackend } from "../../test/backend";
import { openMenu } from "../../test/menu";
import { stockSummary } from "../approved-products/approved-products";
import { fgLayout } from "../../shared/packing/fg-quantity";
import { approveSchema } from "./notes";

HTMLElement.prototype.hasPointerCapture = () => false;
HTMLElement.prototype.setPointerCapture = () => {};
HTMLElement.prototype.releasePointerCapture = () => {};
HTMLElement.prototype.scrollIntoView = () => {};
afterEach(() => { cleanup(); forgetSession(); });

// Dicnac: 80 boxes per shipper, a box holds 20 strips of 10 tablets, so one shipper is 16,000 tablets.
const dicnac = fgLayout({ packPerShipper: 80, basePackingUoM: { name: "Tablet" }, packingLists: [{ uom: { name: "Shipper" }, quantity: 80, order: 1 }, { uom: { name: "Box" }, quantity: 20, order: 2 }, { uom: { name: "Strip" }, quantity: 10, order: 3 }] });

it("checks what the store received as yield, entered as shippers and loose packs", () => {
  const schema = approveSchema({ total: 1_600_200, layout: dicnac });
  expect(schema.safeParse({ shippers: 100, loose: 1, notes: "" }).success).toBe(true);
  expect(schema.safeParse({ shippers: 100, loose: 2, notes: "" }).error?.issues[0]?.message).toBe("That is more than was sent (100 shippers · 1 loose)");
  expect(schema.safeParse({ shippers: Number.NaN, loose: Number.NaN, notes: "" }).error?.issues[0]?.message).toBe("Enter what was received or explain a zero receipt");
  const incomplete = fgLayout({ packPerShipper: 80, packingLists: [{ uom: { name: "Shipper" }, quantity: 7, order: 1 }] });
  expect(approveSchema({ total: 100, layout: incomplete }).safeParse({ shippers: 1, loose: 0, notes: "" }).error?.issues[0]?.message).toContain("does not say how many units fill a pack");
});

it("adds up a product's stock per transfer, each with its own packing style", () => {
  const byPack = fgLayout({ packPerShipper: 100 });
  expect(stockSummary([
    { total: 32_000, received: 32_000, remaining: 16_200, perShipper: 80, packing: "80 X 20 X 10", layout: dicnac },
    { total: 250, received: 240, remaining: 150, perShipper: 100, packing: "10 x 10", layout: byPack },
  ])).toEqual({ transferred: { shippers: 4, loose: 50, units: 0 }, received: { shippers: 4, loose: 40, units: 0 }, remaining: { shippers: 2, loose: 51, units: 0 }, baseName: "Tablet",
    packings: ["80 X 20 X 10 (80 per shipper)", "10 x 10 (100 per shipper)"] });
});

const note = { id: "n1", isApproved: false, totalQuantity: 250, quantityPerPack: 1, remainingQuantity: 0, productPacking: { id: "k1", name: "10 x 10", packPerShipper: 100 },
  batchManufacturingRecord: { batchNumber: "B-1", manufacturingDate: "2026-01-15T00:00:00Z", expiryDate: "2028-01-31T00:00:00Z", productionScheduleProduct: { product: { id: "p1", name: "Dicnac 100", code: "FP-1" } } } };
interface Call { method: string; path: string; search: string; body?: unknown }
function open(address: string, permissions: string[], shown: object = note) {
  const backend = stubBackend({ permissions });
  rememberSession();
  const calls: Call[] = [];
  const session = backend.fetcher.getMockImplementation();
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const url = new URL(input.url);
    calls.push({ method: input.method, path: url.pathname, search: url.search, ...(input.method !== "GET" ? { body: await input.clone().json().catch(() => null) } : {}) });
    if (url.pathname === "/api/v1/production-schedule/finished-goods-transfer-note") return Response.json({ data: [shown], pageIndex: 1, pageCount: 1, totalRecordCount: 1 });
    if (url.pathname === "/api/v1/production-schedule/finished-goods-transfer-note/n1") return Response.json(shown);
    if (url.pathname === "/api/v1/production-schedule/finished-goods-transfer-note/n1/approve") return new Response(null, { status: 204 });
    if (url.pathname === "/api/v1/production-orders/allocate/from-transfer-note/n1") return calls.filter((call) => call.method === "POST").length === 1
      ? Response.json({ title: "FinishedGoods.Fefo", detail: "Use available earlier-expiring stock first, or record the authorised FEFO exception reason.", status: 400, errors: [{ code: "FinishedGoods.Fefo", description: "Use available earlier-expiring stock first, or record the authorised FEFO exception reason." }] }, { status: 400 })
      : Response.json(["a1"]);
    if (url.pathname === "/crm/allocations/a1") return Response.json({});
    if (url.pathname === "/api/v1/production-schedule/approved-products") return Response.json([{ product: { id: "p1", code: "FP-1", name: "Dicnac 100" }, totalQuantity: 250, totalRemainingQuantity: 90, stocks: [{ transferNoteId: "n1", productPackingId: "k1", packingStyle: "10 x 10", quantityPerPack: 1, packsPerShipper: 100, sent: 250, received: 240, physical: 240, reserved: 150, available: 90 }] }]);
    if (url.pathname === "/api/v1/production-schedule/approved-products/p1") return Response.json([{ ...note, isApproved: true, quantityReceived: 240 }]);
    return new Response(null, { status: 404 });
  });
  const router = createMemoryRouter([{ path: "/warehouse/finished-goods-transfer-notes", element: <TransferNotesRoute /> },
    { path: "/warehouse/finished-goods-transfer-notes/:id", element: <NoteDetailPage /> }, { path: "/crm/allocations/:id", element: <p>Packing list opened</p> }, { path: "/warehouse/approved-products", element: <ApprovedProductsRoute /> }], { initialEntries: [address] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return calls;
}

it("shows transferred quantity and pending receipt instead of four misleading zero balances", async () => {
  open("/warehouse/finished-goods-transfer-notes/n1", ["CanViewFgtn", "CanApproveFgtn"]);
  expect((await screen.findAllByText("2 shippers · 50 loose")).length).toBeGreaterThan(0);
  expect(screen.getAllByText("Awaiting warehouse receipt").length).toBeGreaterThan(0);
  expect(screen.getByRole("button", { name: "Receive transfer" })).toBeTruthy();
  expect(screen.queryByText("0 shippers · 0 loose")).toBeNull();
  expect(screen.getByText("Not yet received")).toBeTruthy();
});

it.each([false, true])("receives current cartons, shippers and leftover tubes with a cleared remainder: %s", async clearRemainder => {
  const shown = { ...note, totalQuantity: 3_500_005, packsPerShipperSnapshot: 360, productPacking: {
    ...note.productPacking, packPerShipper: 18, basePackingUoM: { name: "Tube" }, packingLists: [
      { uom: { name: "Shipper" }, quantity: 18, order: 1 }, { uom: { name: "Outer Carton" }, quantity: 20, order: 2 },
    ],
  } };
  const calls = open("/warehouse/finished-goods-transfer-notes/n1", ["CanViewFgtn", "CanApproveFgtn"], shown);
  expect((await screen.findAllByText("9,722 shippers · 4 loose · 5 tubes")).length).toBeGreaterThan(0);
  const user = userEvent.setup();
  await user.click(screen.getByRole("button", { name: "Receive transfer" }));
  const dialog = await screen.findByRole("dialog");
  const remainder = await within(dialog).findByRole("spinbutton", { name: /Loose tubes received/ });
  expect(remainder).toHaveProperty("value", "5");
  if (clearRemainder) {
    await user.clear(remainder);
    await user.type(within(dialog).getByRole("textbox", { name: /Notes/ }), "Five loose tubes not received");
  }
  await user.click(within(dialog).getByRole("button", { name: "Receive transfer" }));
  await waitFor(() => expect(calls.find(call => call.method === "PUT")?.body).toEqual({ quantityReceived: clearRemainder ? 3_500_000 : 3_500_005, notes: clearRemainder ? "Five loose tubes not received" : null }));
});

it("approves a transfer with what was counted in, only with the approve permission", async () => {
  const user = userEvent.setup();
  open("/warehouse/finished-goods-transfer-notes", ["CanViewFgtn"]);
  expect(await screen.findByText("2 shippers · 50 loose")).toBeTruthy();
  expect(screen.getByText(new Intl.DateTimeFormat(undefined, { month: "short", year: "numeric" }).format(new Date(2028, 0, 1)))).toBeTruthy();
  await openMenu("Actions for batch B-1");
  expect(screen.queryByRole("menuitem", { name: "Receive" })).toBeNull();
  cleanup();
  const calls = open("/warehouse/finished-goods-transfer-notes", ["CanViewFgtn", "CanApproveFgtn"]);
  await screen.findByText("2 shippers · 50 loose");
  await openMenu("Actions for batch B-1");
  await user.click(await screen.findByRole("menuitem", { name: "Receive" }));
  const dialog = await screen.findByRole("dialog");
  const loose = await within(dialog).findByRole("spinbutton", { name: /Loose packs received/ });
  await user.clear(loose);
  await user.type(loose, "40");
  expect(await within(dialog).findByText(/0 shippers · 10 loose fewer than sent/)).toBeTruthy();
  expect(calls.filter((call) => call.method !== "GET")).toEqual([]);
  await user.type(within(dialog).getByRole("textbox", { name: /Notes|reason/i }), "Count discrepancy DR-1");
  await user.click(within(dialog).getByRole("button", { name: "Receive transfer" }));
  await waitFor(() => expect(calls.find((call) => call.method === "PUT")?.body).toEqual({ quantityReceived: 240, notes: "Count discrepancy DR-1" }));
}, 20_000);

it("lists approved products with transferred, received and remaining in shippers and loose packs", async () => {
  open("/warehouse/approved-products", ["CanViewApprovedProducts"]);
  expect(await screen.findByText("Dicnac 100")).toBeTruthy();
  expect(await screen.findByText("10 x 10")).toBeTruthy();
  expect(screen.getByText("2 shippers · 50 loose")).toBeTruthy();
  expect(screen.getAllByText("2 shippers · 40 loose")[0]).toBeTruthy();
  expect(screen.getByText("0 shippers · 90 loose")).toBeTruthy();
  expect(screen.queryByRole("columnheader", { name: /Shippers and loose/ })).toBeNull();
});

const received = { ...note, isApproved: true, approved: true, quantityReceived: 250, availableQuantity: 250, customerId: "c1", customerName: "Hospital" };

it("generates the packing list from a received transfer for its customer, asking for a FEFO reason when needed", async () => {
  const calls = open("/warehouse/finished-goods-transfer-notes/n1", ["CanViewFgtn", "CanGeneratePackingList"], received);
  expect(await screen.findByText("Hospital")).toBeTruthy();
  const user = userEvent.setup();
  await user.click(await screen.findByRole("button", { name: "Generate packing list" }));
  const dialog = await screen.findByRole("dialog");
  await user.click(within(dialog).getByRole("button", { name: "Generate packing list" }));
  const reason = await within(dialog).findByRole("textbox", { name: "Authorised FEFO exception reason" });
  await user.type(reason, "Customer asked for this batch, QA memo Q-9");
  await user.click(within(dialog).getByRole("button", { name: "Generate packing list" }));
  expect(await screen.findByText("Packing list opened")).toBeTruthy();
  expect(calls.filter((call) => call.method === "POST").map((call) => call.body)).toEqual([{ fefoExceptionReason: null }, { fefoExceptionReason: "Customer asked for this batch, QA memo Q-9" }]);
}, 20_000);

it("offers no packing list without the key, for general stock, or before receipt", async () => {
  const calls = open("/warehouse/finished-goods-transfer-notes/n1", ["CanViewFgtn"], received);
  expect(await screen.findByText("Hospital")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Generate packing list" })).toBeNull();
  cleanup();
  open("/warehouse/finished-goods-transfer-notes/n1", ["CanViewFgtn", "CanGeneratePackingList"], { ...received, customerId: undefined, customerName: undefined });
  expect(await screen.findByText("General stock")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Generate packing list" })).toBeNull();
  cleanup();
  // What was left after the customer's orders were filled is general stock now.
  open("/warehouse/finished-goods-transfer-notes/n1", ["CanViewFgtn", "CanGeneratePackingList"], { ...received, customerHoldReleasedAt: "2026-12-15T10:00:00Z" });
  expect(await screen.findByText("General stock (left over from Hospital)")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Generate packing list" })).toBeNull();
  cleanup();
  open("/warehouse/finished-goods-transfer-notes/n1", ["CanViewFgtn", "CanGeneratePackingList"], { ...note, customerId: "c1", customerName: "Hospital" });
  expect(await screen.findByText("Hospital")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Generate packing list" })).toBeNull();
  expect(calls.filter((call) => call.method !== "GET")).toEqual([]);
});

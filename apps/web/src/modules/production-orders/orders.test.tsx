// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import OrderRoute from "../../pages/(workspace)/crm/production-order/[id]/page";
import { ApiProvider } from "../../shared/api/api-provider";
import { SessionProvider } from "../../shared/auth/session-provider";
import { forgetSession, rememberSession, stubBackend } from "../../test/backend";
import { fulfilment, packingProblems, startingPacks } from "./lib/orders";
import { batchesSchema, orderSchema } from "./schemas/order-schema";

HTMLElement.prototype.hasPointerCapture = () => false;
HTMLElement.prototype.setPointerCapture = () => {};
HTMLElement.prototype.releasePointerCapture = () => {};
HTMLElement.prototype.scrollIntoView = () => {};
afterEach(() => { cleanup(); forgetSession(); });

const order = { id: "o-1", code: "PO-9", status: 1, approved: true, createdAt: "2026-09-20T00:00:00Z", totalValue: 900, customer: { id: "c-1", name: "Acme Pharmacy", email: "buy@acme.test", phone: "0244000000", address: "Accra" },
  products: [{ product: { id: "p1", code: "FP-1", name: "Dicnac 100" }, totalOrderQuantity: 250, shippers: 2, loose: 50, fulfilledQuantities: [{ quantity: 100 }], fulfilled: false, remainingQuantity: 150, productPacking: { id: "k1", name: "10 x 10", packPerShipper: 100 } },
    { product: { id: "p2", code: "FP-2", name: "Paracetamol" }, totalOrderQuantity: 40, shippers: 0, loose: 40, fulfilledQuantities: [{ quantity: 40 }], fulfilled: true, productPacking: { id: "k2", name: "Blister", packPerShipper: 0 } }] };
const notes = { finishedGoodsTransferNotes: [{ id: "n1", isApproved: true, totalQuantity: 500, availableQuantity: 120, approved: true, qualityReleased: true, remainingQuantity: 120, pendingAllocatedQuantity: 20, productPacking: { id: "k1", name: "10 x 10", packPerShipper: 100 }, batchManufacturingRecord: { batchNumber: "B-1", manufacturingDate: "2026-01-01T00:00:00Z", expiryDate: "2028-01-31T00:00:00Z" } },
  { id: "n2", isApproved: false, totalQuantity: 500, remainingQuantity: 500, pendingAllocatedQuantity: 0, productPacking: { id: "k1" }, batchManufacturingRecord: { batchNumber: "B-2" } },
  { id: "n3", isApproved: true, totalQuantity: 500, availableQuantity: 500, approved: true, qualityReleased: true, remainingQuantity: 500, pendingAllocatedQuantity: 0, productPacking: { id: "k9", packPerShipper: 50 }, batchManufacturingRecord: { batchNumber: "B-3", expiryDate: "2035-01-31T00:00:00Z" } },
  // Held as yield: 16,207 tablets at 200 a box is 81 whole boxes; the 7 tablets over cannot go on a packing list.
  { id: "n5", isApproved: true, totalQuantity: 32_000, availableQuantity: 16_207, approved: true, qualityReleased: true, remainingQuantity: 16_207, quantityPerPack: 200, productPacking: { id: "k5", name: "80 X 20 X 10", packPerShipper: 80 }, batchManufacturingRecord: { batchNumber: "B-5", expiryDate: "2035-01-31T00:00:00Z" } },
  // No saved units per pack: read from the packing style, whose "Tube = 25" row is the 25 g fill, not a count.
  { id: "n6", isApproved: true, totalQuantity: 720, availableQuantity: 720, approved: true, qualityReleased: true, remainingQuantity: 720, productPacking: { id: "k6", name: "18x20x25g", packPerShipper: 360, basePackingUoM: { name: "Tube", symbol: "Tu" },
    packingLists: [{ uom: { name: "Shipper", symbol: "s" }, quantity: 18, order: 0 }, { uom: { name: "Outer Carton", symbol: "Out ctn" }, quantity: 20, order: 0 }, { uom: { name: "Tube", symbol: "Tu" }, quantity: 25, order: 0 }] }, batchManufacturingRecord: { batchNumber: "B-6", expiryDate: "2035-01-31T00:00:00Z" } }] };
const pick = (key: string, noteId: string, packs: number, perShipper = 100) => ({ key, lineKey: "L", noteId, shippers: Math.floor(packs / perShipper), loose: packs % perShipper, packs });

it("reads an order's lines and checks a packing list against batch stock, not the ordered quantity", () => {
  const parsed = orderSchema.parse(order)!;
  expect(parsed.lines.map((line) => [line.fulfilled, line.remaining, line.complete])).toEqual([[100, 150, false], [40, 0, true]]);
  expect([fulfilment(250, 0), fulfilment(250, 100), fulfilment(250, 250)]).toEqual(["pending", "part", "fulfilled"]);
  // Only approved batches. Free stock is whole packs of the yield left; packing lists awaiting approval already took theirs.
  expect(batchesSchema.parse(notes).map((batch) => [batch.batchNumber, batch.free])).toEqual([["B-1", 120], ["B-3", 500], ["B-5", 81], ["B-6", 720]]);
  // Transferred when the style counted tubes (360 a shipper); the style now counts cartons (18 a shipper, 20 tubes each).
  // Like the server, the batch is counted the way the style is now, so its shippers match the order's.
  const tubes = notes.finishedGoodsTransferNotes.find((note) => note.id === "n6");
  const restyled = { finishedGoodsTransferNotes: [{ ...tubes, id: "n7", availableQuantity: 3_500_005, quantityPerPack: 1, packsPerShipperSnapshot: 360, packingStyleSnapshot: "18x20x30g",
    productPacking: { ...tubes?.productPacking, packPerShipper: 18 }, batchManufacturingRecord: { batchNumber: "BTHCG", expiryDate: "2035-01-31T00:00:00Z" } }] };
  expect(batchesSchema.parse(restyled).map((batch) => [batch.perShipper, batch.perPack, batch.free])).toEqual([[18, 20, 175_000]]);
  const line = { key: "L", productName: "Dicnac 100", remaining: 150 };
  const batch = { noteId: "n1", batchNumber: "B-1", free: 100 };
  expect(startingPacks(line, batch, [])).toBe(100);
  expect(startingPacks(line, { noteId: "n4", batchNumber: "B-4", free: 400 }, [pick("a", "n1", 100)])).toBe(50);
  const batches = new Map([["n1", batch], ["n4", { noteId: "n4", batchNumber: "B-4", free: 400 }]]);
  expect(packingProblems([], batches)).toEqual(["Add at least one batch to the packing list."]);
  expect(packingProblems([pick("a", "n1", 120)], batches)).toEqual(["Batch B-1 has 100 packs free; 120 are on the list."]);
  // Ten more than the order still needs: the customer agreed to them.
  expect(packingProblems([pick("a", "n1", 100), pick("b", "n4", 60)], batches)).toEqual([]);
  expect(startingPacks(line, { noteId: "n4", batchNumber: "B-4", free: 400 }, [pick("a", "n1", 150)])).toBe(0);
  expect(packingProblems([pick("a", "n1", 100), pick("b", "n4", 50)], batches)).toEqual([]);
  expect(packingProblems([{ ...pick("a", "n1", 0), shippers: Number.NaN, loose: Number.NaN }], batches)).toEqual(["Enter the shippers or loose packs taken from batch B-1."]);
  expect(packingProblems([{ ...pick("a", "n1", 50), loose: 2.5 }], batches)).toEqual(["Enter whole numbers of shippers and loose packs for batch B-1."]);
});

interface Call { method: string; path: string; search: string; body?: unknown }
function open(address: string, permissions: string[], shown: object = order) {
  const backend = stubBackend({ permissions });
  rememberSession();
  const calls: Call[] = [];
  const session = backend.fetcher.getMockImplementation();
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const url = new URL(input.url);
    calls.push({ method: input.method, path: url.pathname, search: url.search, ...(input.method !== "GET" ? { body: await input.clone().json().catch(() => null) } : {}) });
    if (url.pathname === "/api/v1/production-orders" && input.method === "GET") return Response.json({ data: [order], pageIndex: 1, pageCount: 1, totalRecordCount: 1 });
    if (url.pathname === "/api/v1/production-orders/o-1") return Response.json(shown);
    if (url.pathname === "/api/v1/production-schedule/approved-products/product/p1") return Response.json(notes);
    if (url.pathname === "/api/v1/production-orders/allocate") return new Response(null, { status: 204 });
    return new Response(null, { status: 404 });
  });
  const router = createMemoryRouter([{ path: "/crm/production-order/:id", element: <OrderRoute /> }], { initialEntries: [address] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return { calls, router };
}

it("shows what is packed and opens a packing list for every ordered product, also one already fully packed", async () => {
  const user = userEvent.setup();
  open("/crm/production-order/o-1", ["CanViewOrder"]);
  expect(await screen.findByText("1 shipper · 50 loose still to pack")).toBeTruthy();
  expect(screen.getByText("Part fulfilled")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Generate packing list" })).toBeNull();
  cleanup();
  const { calls } = open("/crm/production-order/o-1", ["CanViewOrder", "CanGeneratePackingList"]);
  await user.click(await screen.findByRole("button", { name: "Generate packing list" }));
  const dialog = await screen.findByRole("dialog");
  // The fully packed product stays, for packs the customer agrees to add.
  expect(within(dialog).getByText("Paracetamol")).toBeTruthy();
  expect((within(dialog).getByRole("button", { name: "Create packing list" }) as HTMLButtonElement).disabled).toBe(true);
  expect(calls.filter((call) => call.method !== "GET")).toEqual([]);
}, 20_000);

it("packs more than was ordered and says by how much", async () => {
  const user = userEvent.setup();
  // 100 ordered and all packed; the customer agrees to 60 more.
  const { calls } = open("/crm/production-order/o-1", ["CanViewOrder", "CanGeneratePackingList"], { ...order, status: 2,
    products: [{ ...order.products[0], totalOrderQuantity: 100, fulfilled: true, remainingQuantity: 0 }] });
  await user.click(await screen.findByRole("button", { name: "Generate packing list" }));
  const dialog = within(await screen.findByRole("dialog"));
  await user.click(dialog.getByRole("combobox", { name: "Product" }));
  await user.click(await screen.findByRole("option", { name: /Dicnac 100/ }));
  await waitFor(() => expect((dialog.getByRole("combobox", { name: "Approved batch" }) as HTMLButtonElement).disabled).toBe(false));
  await user.click(dialog.getByRole("combobox", { name: "Approved batch" }));
  await user.click(await screen.findByRole("option", { name: /B-1/ }));
  fireEvent.change(dialog.getByLabelText("Loose packs from batch B-1 for Dicnac 100"), { target: { value: "60" } });
  expect(dialog.getByText("60 more than ordered")).toBeTruthy();
  await user.click(dialog.getByRole("button", { name: "Create packing list" }));
  await waitFor(() => expect(calls.filter((call) => call.method === "POST")).toHaveLength(1));
  expect(calls.find((call) => call.method === "POST")?.body).toMatchObject({ products: [{ productId: "p1", fulfilledQuantities: [{ finishedGoodsTransferNoteId: "n1", quantity: 60 }] }] });
}, 20_000);

// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import ApprovedProductsRoute from "../../pages/(workspace)/warehouse/approved-products/page";
import ApprovedProductRoute from "../../pages/(workspace)/warehouse/approved-products/[id]/page";
import { ApiProvider } from "../../shared/api/api-provider";
import { SessionProvider } from "../../shared/auth/session-provider";
import { forgetSession, rememberSession, stubBackend } from "../../test/backend";
import { chooseAction, openMenu } from "../../test/menu";

HTMLElement.prototype.hasPointerCapture = () => false;
HTMLElement.prototype.setPointerCapture = () => {};
HTMLElement.prototype.releasePointerCapture = () => {};
HTMLElement.prototype.scrollIntoView = () => {};
afterEach(() => { cleanup(); forgetSession(); });

const beta = "11111111-1111-4111-8111-111111111111";
const bottle = { id: "u-bottle", name: "Bottle", symbol: "btl", type: 1 };
const style = { id: "33333333-3333-4333-8333-333333333333", name: "100 ml bottle", isDefault: true, basePackingQuantity: 100, packPerShipper: 24, expectedYield: 15000,
  basePackingUoM: bottle, packingLists: [{ uom: bottle, quantity: 1, order: 1 }] };
const stock = (id: string, sent: number, reserved = 0) => ({ transferNoteId: id, productPackingId: "k1", packingStyle: "10 x 10", baseUnit: "Tablet", quantityPerPack: 1, packsPerShipper: 100, sent, received: sent - 10, physical: sent - 10, reserved, available: sent - 10 - reserved });
const products = [
  { product: { id: beta, code: "BL-1", name: "Amoxicillin 250", division: 0 }, stocks: [stock("n1", 250, 150), stock("n2", 30), { ...stock("n3", 48), productPackingId: "k2", packingStyle: "Shipper of 24", packsPerShipper: 24, reserved: 0, available: 38 }] },
  { product: { id: "p2", code: "NL-1", name: "Wormee 4", division: 1 }, stocks: [] },
];
function open(address: string, permissions: string[], batches: object[] = [], movements: object[] = []) {
  const backend = stubBackend({ permissions });
  rememberSession();
  const cards: string[] = [];
  const posts: { path: string; body: string }[] = [];
  const session = backend.fetcher.getMockImplementation();
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const path = new URL(input.url).pathname;
    if (input.method === "POST" && path.startsWith("/api/v1/product/")) { posts.push({ path, body: await input.clone().text() }); return Response.json(beta); }
    if (path === "/api/v1/production-schedule/approved-products") return Response.json(products);
    if (path.startsWith("/api/v1/production-schedule/approved-products/")) return Response.json(batches);
    if (path.includes("/bincardinformation/")) { cards.push(new URL(input.url).searchParams.get("batchId") ?? "all"); return Response.json({ data: movements, pageIndex: 1, pageCount: 1, totalRecordCount: movements.length }); }
    if (path === `/api/v1/product/${beta}`) return Response.json({ id: beta, name: "Amoxicillin 250", code: "BL-1", fullBatchSize: 1_500_000, baseUoM: { symbol: "ml" } });
    if (path === `/api/v1/product/${beta}/packing`) return Response.json([style]);
    if (path === "/api/v1/collection/uom/paginated") return Response.json({ data: [bottle] });
    return new Response(null, { status: 404 });
  });
  const router = createMemoryRouter([
    { path: "/warehouse/approved-products", element: <ApprovedProductsRoute /> },
    { path: "/warehouse/approved-products/:id", element: <ApprovedProductRoute /> },
  ], { initialEntries: [address] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return { posts, router, cards };
}

it("lists each product per packing style with the founder's columns, in packs over shippers and loose", async () => {
  open("/warehouse/approved-products", ["CanViewApprovedProducts"]);
  expect((await screen.findAllByText("Amoxicillin 250")).length).toBe(2);
  for (const header of ["Product", "Pack Size", "Total Transferred to date", "Total Received to date", "Onsite", "Reserved", "Available"])
    expect(screen.getByRole("columnheader", { name: header })).toBeTruthy();
  // Two transfers of the 10 x 10 style add up: 250 + 30 packs sent.
  expect(screen.getByText("280 packs")).toBeTruthy();
  expect(screen.getByText("2 shippers · 80 loose")).toBeTruthy();
  expect(screen.getByText("48 packs")).toBeTruthy();
  expect(screen.getByText("Shipper of 24")).toBeTruthy();
  expect(screen.getByText("24 per shipper")).toBeTruthy();
  expect(screen.queryByRole("columnheader", { name: "Pack per shipper" })).toBeNull();
});

it("lists beta and non-beta products apart, behind division tabs", async () => {
  const { router } = open("/warehouse/approved-products", ["CanViewApprovedProducts"]);
  expect((await screen.findAllByText("Amoxicillin 250")).length).toBeGreaterThan(0);
  expect(screen.queryByText("Wormee 4")).toBeNull();
  fireEvent.click(screen.getByRole("tab", { name: "Non-Beta" }));
  expect(await screen.findByText(/No approved Non-Beta products/)).toBeTruthy();
  expect(screen.queryByText("Amoxicillin 250")).toBeNull();
  expect(router.state.location.search).toBe("?division=non-beta");
});

it("has one row action, View Details, which opens the stock by batch and the bin card", async () => {
  const { router } = open("/warehouse/approved-products", ["CanViewApprovedProducts"]);
  await openMenu("Actions for Amoxicillin 250, Shipper of 24");
  expect(screen.getAllByRole("menuitem").map((item) => item.textContent)).toEqual(["View Details"]);
  fireEvent.click(screen.getByRole("menuitem", { name: "View Details" }));
  await waitFor(() => expect(router.state.location.pathname).toBe(`/warehouse/approved-products/${beta}`));
  expect(await screen.findByRole("tab", { name: "Stock by batch" })).toBeTruthy();
  expect(screen.getByRole("tab", { name: "Bin card" })).toBeTruthy();
  expect(screen.queryByRole("link", { name: "Packing styles" })).toBeNull();
});

const packed = { name: "Shipper of 24", packPerShipper: 24, basePackingUoM: bottle, packingLists: [{ uom: { name: "Shipper", symbol: "shp" }, quantity: 24, order: 1 }] };
const lot = { id: "b1", batchNumber: "A-001", manufacturingDate: "2026-01-01T00:00:00Z", expiryDate: "2099-01-31T00:00:00Z" };
const received = (id: string, packs: number, dispatched: number) => ({ id, isApproved: true, qualityReleased: true, quantityPerPack: 1, packsPerShipperSnapshot: 24, productPacking: packed, batchManufacturingRecord: lot,
  totalQuantity: packs, quantityReceived: packs, physicalQuantity: packs - dispatched, dispatchedQuantity: dispatched, reservedQuantity: 0, availableQuantity: packs - dispatched });

it("adds up a batch's transfers in one row, and opens its movements in plain words and packs", async () => {
  const { cards } = open(`/warehouse/approved-products/${beta}`, ["CanViewApprovedProducts"], [received("n1", 240, 48), received("n2", 48, 0)],
    [{ id: "m1", createdAt: "2026-11-01T00:00:00Z", batch: lot, description: "Dispatch WB-1; loading LR-4", quantityReceived: 0, quantityIssued: 48, balanceQuantity: 240, uoM: bottle }]);
  const table = await screen.findByRole("table", { name: "Stock by batch" });
  const batch = await within(table).findByRole("button", { name: "Movements of batch A-001" });
  expect(within(table).getAllByRole("row").length).toBe(2);
  expect([within(table).getByText("288 packs"), within(table).getByText("48 packs"), within(table).getByText("Available")].length).toBe(3);
  expect(within(table).getAllByText("240 packs").length).toBe(2);
  fireEvent.click(batch);
  expect(await screen.findByText("Sent to customer")).toBeTruthy();
  expect([screen.getByText("48 packs"), screen.getByText("Loading LR-4")].length).toBe(2);
  expect(cards).toEqual(["b1"]);
});

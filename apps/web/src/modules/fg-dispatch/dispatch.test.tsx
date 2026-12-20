// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import AllocationRoute from "../../pages/(workspace)/crm/allocations/[id]/page";
import AllocationsRoute from "../../pages/(workspace)/crm/allocations/page";
import ProformaInvoiceRoute from "../../pages/(workspace)/crm/proforma-invoice/[id]/page";
import { ApiProvider } from "../../shared/api/api-provider";
import { SessionProvider } from "../../shared/auth/session-provider";
import { forgetSession, rememberSession, stubBackend } from "../../test/backend";
import { openMenu } from "../../test/menu";
import { agreementFor, nextStep, packingGroups, packingRows, priceLines, proformaNumber, totalsByCurrency } from "./lib/dispatch";

HTMLElement.prototype.hasPointerCapture = () => false;
HTMLElement.prototype.setPointerCapture = () => {};
HTMLElement.prototype.releasePointerCapture = () => {};
HTMLElement.prototype.scrollIntoView = () => {};
afterEach(() => { cleanup(); forgetSession(); });

it("orders the steps to the customer, groups a packing list and prices lines at the agreement in effect", () => {
  const at = (approved: boolean, loadedAt: string | null, hasWaybill: boolean, deliveredAt: string | null = null) => ({ approved, loadedAt, hasWaybill, deliveredAt });
  expect([nextStep(at(false, null, false)), nextStep(at(true, null, false)), nextStep(at(true, "2026-10-01", false)), nextStep(at(true, "2026-10-01", true)), nextStep(at(true, "2026-10-01", true, "2026-10-02"))]).toEqual([null, "load", "waybill", "costing", null]);
  const source = (quantity: number, batch: string, perShipper = 100) => ({ quantity, batch, made: null, expires: null, packing: "10 x 10", perShipper });
  const rows = packingRows([{ name: "Zinc", sources: [source(40, "B-9", 0)] }, { name: "Dicnac", sources: [source(250, "B-10"), source(120, "B-2")] }]);
  expect(rows.map((row) => [row.product, row.batch, row.shippers, row.loose])).toEqual([["Dicnac", "B-2", 1, 20], ["Dicnac", "B-10", 2, 50], ["Zinc", "B-9", 0, 40]]);
  // Only a product packed from more than one batch gets a subtotal.
  expect(packingGroups(rows).map((group) => group.subtotal)).toEqual([370, null]);
  const agreement = (id: string, price: number, from: string, to: string | null, symbol = "GHS") => ({ id, productId: "p1", productPackingId: "k1", agreedPrice: price, currency: { id: symbol, name: symbol, symbol }, effectiveFrom: from, effectiveTo: to });
  const agreements = [agreement("old", 2, "2026-01-01T00:00:00Z", "2026-06-30T23:59:59Z"), agreement("new", 3, "2026-07-01T00:00:00Z", null, "USD")];
  expect([agreementFor(agreements, "p1", "k1", "2026-03-01T00:00:00Z")?.id, agreementFor(agreements, "p1", "k1", "2026-09-01T00:00:00Z")?.id, agreementFor(agreements, "p1", "k9", "2026-09-01T00:00:00Z")]).toEqual(["old", "new", null]);
  const line = (key: string, productId: string, quantity: number, listPrice: number | null, listCurrencyId: string | null = "ghs") => ({ key, productId, productName: key, genericName: null, code: null, packingId: "k1", quantity, listPrice, listCurrencyId });
  const priced = priceLines([line("a", "p1", 10, 9), line("b", "p2", 5, 4)], agreements, "2026-09-01T00:00:00Z", new Map([["ghs", "GHS"]]));
  expect(priced.map((item) => [item.unitPrice, item.currency, item.source])).toEqual([[3, "USD", "agreement"], [4, "GHS", "default"]]);
  // A list price is shown in the currency it was set in, never the customer's; one without a currency says so rather than borrowing one.
  expect(priceLines([line("c", "p2", 1, 4, "usd")], [], null, new Map([["usd", "$"]]))[0]?.currency).toBe("$");
  expect(priceLines([line("d", "p2", 1, 4, null)], [], null, new Map())[0]).toMatchObject({ currency: null, currencyKey: "" });
  // One total per currency, never added together.
  expect(totalsByCurrency(priced)).toEqual([{ currency: "USD", amount: 30 }, { currency: "GHS", amount: 20 }]);
  expect(proformaNumber(7, 2026)).toBe("PFIN/FGP/26/008");
});

const allocation = (extra: object = {}) => ({ id: "a-1", approved: true, loadedAt: null, deliveredAt: null, createdAt: "2026-10-01T09:00:00Z", hasInvoice: false, hasWayBill: false,
  productionOrder: { id: "o-1", code: "PO-9", customer: { id: "c-1", name: "Acme Pharmacy", email: "buy@acme.test", address: "Accra", currency: { symbol: "GHS" } } },
  products: [{ product: { id: "p1", name: "Dicnac 100", code: "FP-1", price: 9 }, productPacking: { id: "k1", name: "10 x 10", packPerShipper: 100 },
    fulfilledQuantities: [{ quantity: 250, batchPackagingRecord: { batchNumber: "B-10", expiryDate: "2028-01-31T00:00:00Z" } }, { quantity: 120, batchPackagingRecord: { batchNumber: "B-2" } }] }], ...extra });
// The order this packing list fills: 400 packs ordered, the 370 on the list already counted as packed.
const productionOrder = { id: "o-1", code: "PO-9", status: 1, approved: true, customer: { id: "c-1", name: "Acme Pharmacy" },
  products: [{ product: { id: "p1", code: "FP-1", name: "Dicnac 100" }, totalOrderQuantity: 400, fulfilledQuantities: [{ quantity: 370 }], fulfilled: false, productPacking: { id: "k1", name: "10 x 10", packPerShipper: 100 } }] };
// Stock after this list took its packs: B-10 has none left, B-2 has 30 more.
const batch = (id: string, number: string, remaining: number) => ({ id, isApproved: true, approved: true, qualityReleased: true, availableQuantity: remaining, totalQuantity: 1000, remainingQuantity: remaining, quantityPerPack: 1, productPacking: { id: "k1", name: "10 x 10", packPerShipper: 100 }, batchManufacturingRecord: { batchNumber: number, expiryDate: "2035-01-31T00:00:00Z" } });
const batches = { finishedGoodsTransferNotes: [batch("n1", "B-10", 0), batch("n2", "B-2", 30)] };
const awaitingApproval = () => allocation({ approved: false, status: 0, products: [{ product: { id: "p1", name: "Dicnac 100", code: "FP-1", price: 9 }, productPacking: { id: "k1", name: "10 x 10", packPerShipper: 100 },
  fulfilledQuantities: [{ quantity: 250, finishedGoodsTransferNote: { id: "n1" }, batchPackagingRecord: { batchNumber: "B-10" } }, { quantity: 120, finishedGoodsTransferNote: { id: "n2" }, batchPackagingRecord: { batchNumber: "B-2" } }] }] });
interface Call { method: string; path: string; search: string; body?: unknown }
function open(address: string, permissions: string[], record: object = allocation(), documents = () => Response.json({}), waybillProforma?: object) {
  const backend = stubBackend({ permissions });
  rememberSession();
  const calls: Call[] = [];
  let purchaseOrderAttached = false;
  const session = backend.fetcher.getMockImplementation();
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const url = new URL(input.url);
    calls.push({ method: input.method, path: url.pathname, search: url.search, ...(input.method !== "GET" ? { body: await input.clone().json().catch(() => null) } : {}) });
    if (url.pathname === "/api/v1/finished-goods/allocations/a-1/documents") return documents();
    if (url.pathname === "/api/v1/production-orders/a-1/waybill" && input.method === "POST") return new Response(null, { status: 204 });
    if (url.pathname === "/api/v1/production-orders/allocate" && input.method === "GET") return Response.json({ data: [record], pageIndex: 1, pageCount: 1, totalRecordCount: 1 });
    if (url.pathname === "/api/v1/production-orders/allocate/a-1" && input.method === "GET") return Response.json(record);
    if (url.pathname === "/api/v1/finished-goods/allocations/a-1/load") return new Response(null, { status: 204 });
    if (url.pathname === "/api/v1/finished-goods/allocations/a-1/revise") return new Response(null, { status: 204 });
    if (url.pathname === "/api/v1/production-orders/allocate/a-1" && input.method === "PUT") return new Response(null, { status: 204 });
    if (url.pathname === "/api/v1/production-orders/o-1") return Response.json(productionOrder);
    if (url.pathname === "/api/v1/production-schedule/approved-products/product/p1") return Response.json(batches);
    if (url.pathname === "/api/v1/customers/c-1/pricing-agreements") return Response.json([{ id: "ag", productId: "p1", productName: "Dicnac 100", productPackingId: "k1", productPackingName: "10 x 10", agreedPrice: 3, currency: { id: "cur", name: "Ghana cedi", symbol: "GHS" }, effectiveFrom: "2026-01-01T00:00:00Z" }]);
    if (url.pathname === "/api/v1/collection") return Response.json({ Currency: [{ id: "cur", name: "Ghana cedi", symbol: "GHS" }] });
    if (url.pathname === "/api/v1/configuration/ProformaInvoice/count") return Response.json(7);
    if (url.pathname === "/api/v1/production-orders/proforma-invoice" && input.method === "POST") return Response.json("pi-1");
    if (url.pathname === "/api/v1/production-orders/proforma-invoice/pi-1") return Response.json({ id: "pi-1", code: "PFIN/FGP/26/008", status: 0, createdAt: "2026-10-01T10:00:00Z", allocateProductionOrder: record, products: [{ id: "l1", product: { id: "p1", name: "Dicnac 100", code: "FP-1", price: 9 }, quantity: 370 }] });
    if (url.pathname === "/api/v1/file/ProformaInvoice/pi-sent" && input.method === "POST") {
      purchaseOrderAttached = true;
      return new Response(null, { status: 204 });
    }
    if (url.pathname === "/api/v1/production-orders/proforma-invoice/pi-sent") return Response.json({
      id: "pi-sent", code: "PFIN/FGP/26/009", status: 1, allocateProductionOrder: record,
      attachments: purchaseOrderAttached ? [{ id: "attachment-1", name: "customer-po.pdf", link: "/api/v1/file/proformainvoice/pi-sent/file-1" }] : [],
    });
    if (url.pathname === "/api/v1/production-orders/proforma-invoice/pi-waybill" && waybillProforma) {
      return Response.json({ id: "pi-waybill", ...waybillProforma });
    }
    return new Response(null, { status: 404 });
  });
  const router = createMemoryRouter([{ path: "/crm/allocations", element: <AllocationsRoute /> }, { path: "/crm/allocations/:id", element: <AllocationRoute /> }, { path: "/crm/proforma-invoice/:id", element: <ProformaInvoiceRoute /> }], { initialEntries: [address] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return { calls, router };
}
// The currency lookup is a read the server takes as a POST; it changes nothing.
const writes = (calls: readonly Call[]) => calls.filter((call) => call.method !== "GET" && call.path !== "/api/v1/collection").map((call) => `${call.method} ${call.path}`);

it("shows an uploaded PO as attached and offers the file in Verify customer PO", async () => {
  const user = userEvent.setup();
  open("/crm/proforma-invoice/pi-sent", ["CanViewProformaInvoice", "CanSendProformaInvoice", "CanVerifyFinishedGoodsCustomerPo"]);
  expect(await screen.findByText("No purchase order attached")).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Attach purchase order" }));
  const attach = within(await screen.findByRole("dialog"));
  const upload = await attach.findByLabelText(/Customer's purchase order/, { selector: "input[type=file]" });
  await user.upload(upload, new File(["test"], "customer-po.pdf", { type: "application/pdf" }));
  await user.click(attach.getByRole("button", { name: "Attach" }));

  expect(await screen.findByText("Attached · awaiting verification")).toBeTruthy();
  expect(await screen.findByRole("button", { name: "customer-po.pdf" })).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Verify customer PO" }));
  const verify = within(await screen.findByRole("dialog"));
  await user.click(await verify.findByRole("combobox", { name: /Attached purchase order/ }));
  expect(await screen.findByRole("option", { name: "customer-po.pdf" })).toBeTruthy();
}, 20_000);

it("shows the missing proforma or issued invoice beside the waybill action", async () => {
  const user = userEvent.setup();
  const { calls } = open("/crm/allocations/a-1", ["CanViewInvoice", "CanCreateWaybillForFgw"]);
  await user.click(await screen.findByRole("button", { name: "Create waybill" }));
  const dialog = within(await screen.findByRole("dialog"));
  expect(await dialog.findByText("Generate proforma invoice on the allocation.")).toBeTruthy();
  const submit = dialog.getByRole<HTMLButtonElement>("button", { name: "Create waybill" });
  expect(submit.disabled).toBe(true);
  await user.click(submit);
  expect(writes(calls)).toEqual([]);
});

it.each([
  { status: 0, approved: false, attachments: [], verifiedAt: null, next: "Send the proforma to the customer.", remaining: 5 },
  { status: 1, approved: false, attachments: [], verifiedAt: null, next: "Attach the customer's purchase order.", remaining: 4 },
  { status: 1, approved: false, attachments: [{ id: "file-1", name: "PO.pdf" }], verifiedAt: null, next: "Verify customer PO on the proforma.", remaining: 3 },
  { status: 1, approved: false, attachments: [], verifiedAt: "2026-10-02T09:00:00Z", next: "Complete the proforma approval.", remaining: 2 },
  { status: 1, approved: true, attachments: [], verifiedAt: "2026-10-02T09:00:00Z", next: "Issue the invoice against the verified customer PO.", remaining: 1 },
])("shows $next and only the steps still outstanding", async ({ status, approved, attachments, verifiedAt, next, remaining }) => {
  const user = userEvent.setup();
  const { calls } = open("/crm/allocations/a-1", ["CanViewInvoice", "CanViewProformaInvoice", "CanCreateWaybillForFgw"], allocation(),
    () => Response.json({ proformaId: "pi-waybill", customerPoVerifiedAt: verifiedAt }), { status, approved, attachments });
  await user.click(await screen.findByRole("button", { name: "Create waybill" }));
  const dialog = within(await screen.findByRole("dialog"));
  const checklist = within(await dialog.findByRole("region", { name: "Waybill prerequisites" }));
  const steps = checklist.getAllByRole("listitem");
  expect(steps).toHaveLength(remaining);
  expect(steps[0]?.textContent).toBe(next);
  expect(checklist.getByRole("link", { name: "Open proforma invoice" }).getAttribute("href")).toBe("/crm/proforma-invoice/pi-waybill");
  expect(dialog.getByRole<HTMLButtonElement>("button", { name: "Create waybill" }).disabled).toBe(true);
  expect(writes(calls)).toEqual([]);
});

it("retries the invoice lookup, shows validation beside Save, and creates one waybill against the issued invoice", async () => {
  const user = userEvent.setup();
  const invoiceId = "01a26037-41da-7386-bb71-def6abf7691e";
  let lookupFails = true;
  const { calls } = open("/crm/allocations/a-1", ["CanViewInvoice", "CanCreateWaybillForFgw"], allocation({
    loadedVehicle: "GN-123-25", loadedDriver: "Sample driver", loadedDriverPhone: "0200000000", loadedAt: "2026-10-02T10:00:00Z",
  }), () => lookupFails ? new Response(null, { status: 500 }) : Response.json({ invoiceId, invoiceCode: "INV-9", customerPoVerifiedAt: "2026-10-02T09:00:00Z" }));
  await user.click(await screen.findByRole("button", { name: "Create waybill" }));
  const dialog = within(await screen.findByRole("dialog"));
  expect(await dialog.findByText(/Could not check the allocation documents/)).toBeTruthy();
  const submit = dialog.getByRole<HTMLButtonElement>("button", { name: "Create waybill" });
  expect(submit.disabled).toBe(true);
  lookupFails = false;
  await user.click(dialog.getByRole("button", { name: "Retry document lookup" }));
  expect(await dialog.findByText("Issued invoice INV-9")).toBeTruthy();
  await user.click(submit);
  expect(await dialog.findByText("Correct the highlighted fields before creating the waybill.")).toBeTruthy();
  expect(writes(calls)).toEqual([]);
  // Transporter, storage conditions and seal are optional; only the waybill number is still missing.
  await user.type(await dialog.findByRole("textbox", { name: /^Waybill number/ }), "WB-9");
  await user.click(submit);
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(writes(calls)).toEqual(["POST /api/v1/production-orders/a-1/waybill"]);
  expect(calls.find((call) => call.method === "POST")?.body).toMatchObject({ invoiceId, code: "WB-9", vehicleRegistration: "GN-123-25", deliveryAddress: "Accra", transporter: null, storageConditions: null, sealNumber: null });
}, 20_000);

it("lists packing lists and allocations behind their own permissions and loads an allocation only after confirming", async () => {
  const user = userEvent.setup();
  open("/crm/allocations?type=1", ["CanViewPackingList"]);
  // Allocations need the invoice permission; the packing list permission does not open them.
  await waitFor(() => expect(screen.queryByText("Acme Pharmacy")).toBeNull());
  cleanup();
  const { calls } = open("/crm/allocations?type=1", ["CanViewInvoice", "CanLoadFinishedGoods"]);
  expect(await screen.findByText("Acme Pharmacy")).toBeTruthy();
  expect(calls.find((call) => call.path === "/api/v1/production-orders/allocate")?.search).toContain("approved=true");
  await openMenu("Actions for order PO-9");
  await user.click(await screen.findByRole("menuitem", { name: "Record loading" }));
  expect(writes(calls)).toEqual([]);
  const loading = within(await screen.findByRole("dialog"));
  for (const [name, value] of [["Vehicle registration", "GR-1"], ["Driver", "Driver"], ["Driver contact", "0244"], ["Vehicle inspection reference", "INSP-1"]] as const) await user.type(await loading.findByRole("textbox", { name: new RegExp(`^${name}(?:\\s*\\*)?$`) }), value);
  await user.click(loading.getByRole("checkbox"));
  await user.click(loading.getByRole("button", { name: "Record loading" }));
  await waitFor(() => expect(writes(calls)).toEqual(["POST /api/v1/finished-goods/allocations/a-1/load"]));
}, 20_000);

it("raises a proforma invoice only when Generate is pressed, at the customer's agreed price", async () => {
  const user = userEvent.setup();
  const { calls, router } = open("/crm/allocations/a-1", ["CanViewInvoice", "CanGenerateProformaInvoice", "CanViewProformaInvoice"]);
  expect(await screen.findByText("Subtotal · Dicnac 100")).toBeTruthy();
  expect(screen.getByText("3 shippers · 70 loose")).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Generate proforma invoice" }));
  const dialog = await screen.findByRole("dialog");
  expect(await within(dialog).findByText("Agreed price")).toBeTruthy();
  expect(within(dialog).getAllByText("GHS 1,110.00").length).toBeGreaterThan(0);
  expect(await within(dialog).findByText(/PFIN\/FGP\/\d\d\/008/)).toBeTruthy();
  expect(writes(calls)).toEqual([]);
  await user.click(within(dialog).getByRole("button", { name: "Generate proforma invoice" }));
  await waitFor(() => expect(router.state.location.pathname).toBe("/crm/proforma-invoice/pi-1"));
  expect(calls.find((call) => call.method === "POST" && call.path === "/api/v1/production-orders/proforma-invoice")?.body).toMatchObject({ allocateProductionOrderId: "a-1", products: [{ productId: "p1", quantity: 370 }] });
  expect(await screen.findByRole("button", { name: "Send to customer" }).catch(() => null)).toBeNull();
}, 20_000);

it("will not invoice an allocation that is still waiting for approval", async () => {
  const user = userEvent.setup();
  open("/crm/allocations/a-1", ["CanViewPackingList", "CanGenerateProformaInvoice"], allocation({ approved: false }));
  expect(await screen.findByText(/waiting for approval. It can be invoiced/)).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Generate proforma invoice" }));
  const dialog = await screen.findByRole("dialog");
  expect(await within(dialog).findByText(/waiting for its own approval/)).toBeTruthy();
  expect((within(dialog).getByRole("button", { name: "Generate proforma invoice" }) as HTMLButtonElement).disabled).toBe(true);
});

it("offers editing a packing list only with the edit key", async () => {
  open("/crm/allocations/a-1", ["CanViewPackingList", "CanGeneratePackingList"], awaitingApproval());
  expect(await screen.findByText("Subtotal · Dicnac 100")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Edit packing list" })).toBeNull();
});

it("edits a packing list waiting for approval, counting its own packs as free again", async () => {
  const user = userEvent.setup();
  const { calls } = open("/crm/allocations/a-1", ["CanViewPackingList", "CanEditPackingList"], awaitingApproval());
  await user.click(await screen.findByRole("button", { name: "Edit packing list" }));
  // B-10 opens at 2 shippers and 50 loose; its 250 packs count as free in the batch again.
  const loose = await screen.findByRole("spinbutton", { name: "Loose packs from batch B-10 for Dicnac 100" }, { timeout: 5_000 });
  const dialog = screen.getByRole("dialog", { name: /Edit packing list/ });
  expect((loose as HTMLInputElement).value).toBe("50");
  // Ordered 400; with this list's 370 given back, nothing is packed and all 400 are still to pack.
  expect(within(dialog).getAllByText("4 shippers · 0 loose")).toHaveLength(2);
  expect(within(dialog).getByText("0 shippers · 0 loose")).toBeTruthy();
  await user.clear(loose);
  await user.type(loose, "0");
  expect(writes(calls)).toEqual([]);
  await user.click(within(dialog).getByRole("button", { name: "Save changes" }));
  await waitFor(() => expect(writes(calls)).toEqual(["PUT /api/v1/production-orders/allocate/a-1"]));
  expect(calls.find((call) => call.method === "PUT")?.body).toMatchObject({ productionOrderId: "o-1",
    products: [{ productId: "p1", productPackingId: "k1", fulfilledQuantities: [{ finishedGoodsTransferNoteId: "n1", quantity: 200 }, { finishedGoodsTransferNoteId: "n2", quantity: 120 }] }] });
}, 20_000);

it("does not offer editing once a packing list is approved", async () => {
  open("/crm/allocations/a-1", ["CanViewInvoice", "CanGeneratePackingList"]);
  expect(await screen.findByText("Subtotal · Dicnac 100")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Edit packing list" })).toBeNull();
});

it("marks the goods as loaded from the proforma invoice, before the purchase order is attached", async () => {
  const user = userEvent.setup();
  const { calls } = open("/crm/proforma-invoice/pi-1", ["CanViewProformaInvoice", "CanViewInvoice", "CanLoadFinishedGoods"]);
  await user.click(await screen.findByRole("button", { name: "Record loading" }));
  expect(writes(calls)).toEqual([]);
  const loading = within(await screen.findByRole("dialog"));
  for (const [name, value] of [["Vehicle registration", "GR-1"], ["Driver", "Driver"], ["Driver contact", "0244"], ["Vehicle inspection reference", "INSP-1"]] as const) await user.type(await loading.findByRole("textbox", { name: new RegExp(`^${name}(?:\\s*\\*)?$`) }), value);
  await user.click(loading.getByRole("checkbox"));
  await user.click(loading.getByRole("button", { name: "Record loading" }));
  await waitFor(() => expect(writes(calls)).toEqual(["POST /api/v1/finished-goods/allocations/a-1/load"]));
}, 20_000);

it("keeps saved pack price and currency through proforma generation without querying agreements", async () => {
  const record=allocation({ products: [{ unitPrice:7, priceCurrencyId:"cur", priceListRevisionId:"rev21",
    product:{id:"p1",name:"Dicnac 100",code:"FP-1",price:99},productPacking:{id:"k1",name:"10 x 10",packPerShipper:100},
    fulfilledQuantities:[{quantity:370,batchPackagingRecord:{batchNumber:"B-10"}}] }] });
  const { calls }=open("/crm/allocations/a-1",["CanViewInvoice","CanGenerateProformaInvoice"],record);
  await screen.findByText("B-10");
  await userEvent.click(await screen.findByRole("button",{name:"Generate proforma invoice"}));
  const dialog=await screen.findByRole("dialog");
  expect(await within(dialog).findByText("GHS 7.00")).toBeTruthy();
  expect(calls.some(call=>call.path.includes("pricing-agreements"))).toBe(false);
});

it("shows a rejected packing list as rejected, not as waiting for approval", async () => {
  open("/crm/allocations/a-1", ["CanViewPackingList", "CanEditPackingList"], { ...awaitingApproval(), approvalRejectedAt: "2026-12-01T09:00:00Z" });
  expect(await screen.findByText("This packing list was rejected")).toBeTruthy();
  expect(screen.queryByText(/waiting for approval. It can be invoiced/)).toBeNull();
  expect(screen.getByRole("button", { name: "Edit packing list" })).toBeTruthy();
});

it("holds a packing list flagged by a change to the customer's order until a holder of the revise key revises it", async () => {
  const user = userEvent.setup();
  const flagged = allocation({ status: 0, revisionRequiredAt: "2026-12-15T09:00:00Z", revisionRequiredReason: "Quotation QT-7-R1 changed the customer order: customer PO revision 2" });
  // Without the key: the reason is shown, the list goes no further and nothing can revise it.
  open("/crm/allocations/a-1", ["CanViewAllocatedProductionOrders", "CanLoadFinishedGoods", "CanCancelFinishedGoodsAllocation"], flagged);
  expect(await screen.findByText(/customer PO revision 2/)).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Record loading" })).toBeNull();
  expect(screen.queryByRole("button", { name: "Cancel / count goods back" })).toBeNull();
  expect(screen.queryByRole("button", { name: "Revise packing list" })).toBeNull();
  cleanup();
  const { calls } = open("/crm/allocations/a-1", ["CanViewAllocatedProductionOrders", "CanReviseFinishedGoodsPackingList"], flagged);
  await user.click(await screen.findByRole("button", { name: "Revise packing list" }));
  const dialog = await screen.findByRole("dialog");
  expect(within(dialog).getByText(/voids the list's unpaid invoice/)).toBeTruthy();
  await user.type(within(dialog).getByLabelText(/Unloading and count-back evidence/), "Truck unloaded, 370 packs counted back.");
  await user.click(within(dialog).getByRole("button", { name: "Revise packing list" }));
  await waitFor(() => expect(calls.filter((call) => call.method === "POST")).toEqual([{ method: "POST", path: "/api/v1/finished-goods/allocations/a-1/revise", search: "", body: { evidence: "Truck unloaded, 370 packs counted back." } }]));
}, 20_000);

it("marks a retired list and links a revision to the list it replaced", async () => {
  open("/crm/allocations/a-1", ["CanViewAllocatedProductionOrders"], allocation({ status: 5, cancelledAt: "2026-12-15T10:00:00Z", revisedAt: "2026-12-15T10:00:00Z", revisionNumber: 1, revisionOfId: "a-0" }));
  expect(await screen.findByText(/Retired for revision/)).toBeTruthy();
  expect(screen.getByRole("link", { name: "Open the retired list" }).getAttribute("href")).toBe("/crm/allocations/a-0");
  expect(screen.getByText("Revision 1")).toBeTruthy();
});

// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import type { ReactNode } from "react";
import { ApiProvider } from "@/shared/api/api-provider";
import { SessionReady } from "@/test/session-ready";
import { SessionProvider } from "@/shared/auth/session-provider";
import { forgetSession, rememberSession, stubBackend } from "@/test/backend";
import { CustomerPoDialog } from "./components/customer-po-dialog";
import { allocationSchema, invoiceSchema } from "./schemas/dispatch-schema";
import { RecallActionDialog, type RecallAction } from "../product-recalls/components/recall-action-dialog";
import { FinancialResolutionDialog } from "../product-recalls/components/financial-resolution-dialog";
import { detailSchema, recallKeys } from "../product-recalls/lib";
import { DeliveryEvidence } from "./components/delivery-evidence";
import { StockQualityActions } from "./components/stock-quality-actions";

HTMLElement.prototype.hasPointerCapture = () => false;
HTMLElement.prototype.setPointerCapture = () => {};
HTMLElement.prototype.releasePointerCapture = () => {};
HTMLElement.prototype.scrollIntoView = () => {};
afterEach(() => { cleanup(); forgetSession(); });
const record = { id: "a1", approved: true, productionOrder: { id: "o1", code: "ORDER-1", customer: { id: "c1", name: "Hospital" } },
  products: [{ product: { id: "p1", name: "Product" }, productPacking: { id: "k1", name: "100 tablets" },
    fulfilledQuantities: [{ quantity: 60, unitsPerPack: 100, yieldQuantity: 6000, finishedGoodsTransferNote: { id: "n1", packingStyleSnapshot: "100 tablets", quantityPerPack: 100 } }] }] };
const allocation = allocationSchema.parse(record);
if (!allocation) throw new Error("Test allocation missing");
const proformaRecord = { id: "pf1", code: "PF-1", approved: true, status: 2, issuedInvoiceId: "i1", customerPoVerifiedAt: "2026-11-20T00:00:00Z", customerPoNumber: "CPO-1", allocateProductionOrder: record,
  products: [{ id: "l1", product: { id: "p1", name: "Product" }, productPackingId: "k1", unitPrice: 12, priceCurrencyId: "cur1", quantity: 60 }] };
const proforma = invoiceSchema.parse(proformaRecord);
if (!proforma) throw new Error("Test proforma missing");
const recall = detailSchema.parse({ id: "r1", code: "RC-1", batchManufacturingRecordId: "b1", consignments: [], recoveries: [], stocks: [] });
interface Call { method: string; path: string; body: string }
function open(element: ReactNode, permissions: string[]) {
  const backend = stubBackend({ permissions }); rememberSession(); const calls: Call[] = [];
  const session = backend.fetcher.getMockImplementation();
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const url = new URL(input.url); calls.push({ method: input.method, path: url.pathname, body: input.method === "GET" ? "" : await input.clone().text() });
    if (url.pathname === "/api/v1/collection") return Response.json({ Currency: [{ id: "cur1", symbol: "GHS", name: "Cedi" }] });
    if (url.pathname.endsWith("/settlement-options") || url.pathname.endsWith("/reconciliation")) return Response.json([]);
    if (input.method === "POST") return new Response(null, { status: 204 });
    return new Response(null, { status: 404 });
  });
  const router = createMemoryRouter([{ path: "*", element: <SessionReady>{element}</SessionReady> }]);
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return calls;
}
const mutations = (calls: readonly Call[]) => calls.filter((c) => c.method === "POST" && c.path !== "/api/v1/collection");
const recallCases: readonly [RecallAction, string][] = [["decision", "Record authority decision"], ["create", "Initiate recall"], ["notify", "Record notification"], ["recover", "Receive recalled goods"], ["dispose", "Dispose recovered goods"], ["disposeStock", "Dispose held stock"], ["close", "Close recall"], ["reopen", "Reopen recall"]];
it.each(recallCases)("requires its separate recall task for %s", async (action, label) => {
  const element = <RecallActionDialog action={action} recall={recall} onClose={() => {}} onSaved={() => {}} />;
  const denied = open(element, []); expect((await screen.findByRole("button", { name: label })).hasAttribute("disabled")).toBe(true); expect(mutations(denied)).toEqual([]);
  cleanup(); open(element, [recallKeys[action]]); await waitFor(() => expect(screen.getByRole("button", { name: label }).hasAttribute("disabled")).toBe(false));
});
it.each([["verify", "Verify customer PO", "CanVerifyFinishedGoodsCustomerPo"], ["issue", "Issue invoice", "CanCreateInvoice"], ["void", "Void invoice", "CanVoidFinishedGoodsInvoice"]] as const)("separates customer-document permission %s", async (action, label, key) => {
  const element = <CustomerPoDialog invoice={proforma} action={action} onClose={() => {}} />;
  const calls = open(element, []); expect((await screen.findByRole("button", { name: label })).hasAttribute("disabled")).toBe(true); expect(mutations(calls)).toEqual([]);
  cleanup(); open(element, [key]); await waitFor(() => expect(screen.getByRole("button", { name: label }).hasAttribute("disabled")).toBe(false));
});
it("requires the Finance resolution permission independently of warehouse powers", async () => {
  open(<FinancialResolutionDialog id="r1" onClose={() => {}} onSaved={() => {}} />, ["CanCreateProductRecall"]);
  expect((await screen.findByRole("button", { name: "Record resolution" })).hasAttribute("disabled")).toBe(true);
  cleanup(); open(<FinancialResolutionDialog id="r1" onClose={() => {}} onSaved={() => {}} />, ["CanRecordProductRecallSettlement"]);
  await waitFor(() => expect(screen.getByRole("button", { name: "Record resolution" }).hasAttribute("disabled")).toBe(false));
});
it.each([[false, false, "CanHoldFinishedGoods", "Place batch on hold"], [true, false, "CanReleaseFinishedGoodsHold", "Release QA hold"], [false, true, "CanReconcileFinishedGoodsStock", "Reconcile stock"]] as const)("checks the separate stock control permission %s/%s", async (held, needsReconciliation, key, label) => {
  const element = <StockQualityActions id="n1" received held={held} needsReconciliation={needsReconciliation} unitsPerPack={100} packsPerShipper={80} packingName="100 tablets" />;
  open(element, ["CanApproveFgtn"]); await waitFor(() => expect(screen.queryByRole("button", { name: label })).toBeNull());
  cleanup(); open(element, [key]); expect(await screen.findByRole("button", { name: label })).toBeTruthy();
});
it("shows the saved receiver, POD and reconciled batch delivery quantities", () => {
  render(<DeliveryEvidence allocation={{ ...allocation, deliveredAt: "2026-11-21T10:00:00Z", deliveryReceiver: "Hospital receiving officer", deliveryEvidence: "Signed POD-1126",
    deliveryCondition: "One pack damaged", deliveryLines: [{ finishedGoodsTransferNoteId: "n1", acceptedYield: 5900, damagedYield: 100, shortYield: 0 }] }} />);
  expect(screen.getByText("Signed POD-1126")).toBeTruthy();
  expect(screen.getByText("Accepted 59 packs · Damaged 1 packs · Short 0 packs")).toBeTruthy();
});

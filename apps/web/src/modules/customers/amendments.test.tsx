// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import AmendQuotationRoute from "../../pages/(workspace)/crm/quotations/[id]/amend/page";
import QuotationRoute from "../../pages/(workspace)/crm/quotations/[id]/page";
import { ApiProvider } from "../../shared/api/api-provider";
import { SessionProvider } from "../../shared/auth/session-provider";
import { forgetSession, rememberSession, stubBackend } from "../../test/backend";
import { currentRevision, pendingAmendment, quotationNextStep } from "./lib/customers";
import { amendmentFormSchema } from "./schemas/customer-schema";

HTMLElement.prototype.hasPointerCapture = () => false;
HTMLElement.prototype.setPointerCapture = () => {};
HTMLElement.prototype.releasePointerCapture = () => {};
HTMLElement.prototype.scrollIntoView = () => {};
afterEach(() => { cleanup(); forgetSession(); });

const revision = (id: string, number: number, status: number, appliedAt: string | null, supersededAt: string | null) => ({ id, revision: number, status, appliedAt, supersededAt });

it("finds the order's current lines and a pending amendment, and says what an amendment does", () => {
  const original = revision("q-1", 0, 5, null, "2026-12-10T00:00:00Z");
  const first = revision("q-2", 1, 5, "2026-12-10T00:00:00Z", null);
  expect(currentRevision([original, first])?.id).toBe("q-2");
  expect(currentRevision([{ ...original, supersededAt: null }])?.id).toBe("q-1");
  expect(pendingAmendment([original, first, revision("q-3", 2, 1, null, null)])?.id).toBe("q-3");
  expect(pendingAmendment([original, first, revision("q-3", 2, 3, null, null)])).toBeNull();
  expect(quotationNextStep({ status: 1, approved: false, amendsQuotationId: "q-1" })).toEqual({ action: null, note: expect.stringMatching(/must be revised/) });
  const line = { product: { value: "p1", label: "P" }, packing: { value: "k1", label: "K" }, perShipper: 100, shippers: 2, loose: 0, unitPrice: 2, discount: 0, fromAgreement: null };
  expect(amendmentFormSchema.safeParse({ code: "", reason: "", validUntil: new Date(), items: [line] }).error?.issues[0]?.path).toEqual(["reason"]);
});

const ordered = (extra: object = {}) => ({ id: "q-1", customerId: "c-1", customerName: "Acme Pharmacy", currency: { id: "cur", name: "Ghana cedi", symbol: "GHS" }, code: "QT-7", status: 5, approved: true, validUntil: "2026-12-31T23:59:59Z", totalValue: 500, revision: 0,
  items: [{ id: "i1", productId: "p1", productPackingId: "k1", packPerShipper: 100, productName: "Dicnac 100", quantity: 250, shippers: 2, loose: 50, productPackingName: "10 x 10", unitPrice: 2, discountPercent: 0, totalValue: 500 }],
  approvals: [], revisions: [{ id: "q-1", code: "QT-7", revision: 0, status: 5, approved: true }], ...extra });
interface Call { method: string; path: string; body?: unknown }
function open(address: string, permissions: string[], record: object = ordered()) {
  const backend = stubBackend({ permissions });
  rememberSession();
  const calls: Call[] = [];
  const session = backend.fetcher.getMockImplementation();
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const path = new URL(input.url).pathname;
    calls.push({ method: input.method, path, ...(input.method !== "GET" ? { body: await input.clone().json().catch(() => null) } : {}) });
    if (path === "/api/v1/customers/quotations/q-1") return Response.json(record);
    if (path === "/api/v1/customers/quotations/q-1/amendments") return Response.json("q-2");
    if (path === "/api/v1/product/p1/packing") return Response.json([{ id: "k1", name: "10 x 10", packPerShipper: 100 }]);
    return new Response(null, { status: 404 });
  });
  const router = createMemoryRouter([{ path: "/crm/quotations/:id", element: <QuotationRoute /> }, { path: "/crm/quotations/:id/amend", element: <AmendQuotationRoute /> }], { initialEntries: [address] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return { calls, router };
}

it("offers to amend an ordered quotation only with the amend key, and not while an amendment waits for approval", async () => {
  open("/crm/quotations/q-1", ["ViewCustomerQuotations"]);
  expect(await screen.findByText("Dicnac 100")).toBeTruthy();
  expect(screen.queryByRole("link", { name: "Amend order" })).toBeNull();
  cleanup();
  open("/crm/quotations/q-1", ["ViewCustomerQuotations", "CanAmendCustomerQuotation"]);
  expect((await screen.findByRole("link", { name: "Amend order" })).getAttribute("href")).toBe("/crm/quotations/q-1/amend");
  cleanup();
  open("/crm/quotations/q-1", ["ViewCustomerQuotations", "CanAmendCustomerQuotation"], ordered({ revisions: [{ id: "q-1", code: "QT-7", revision: 0, status: 5 }, { id: "q-2", code: "QT-7-R1", revision: 1, status: 1, amendmentReason: "Customer PO revision 2" }] }));
  expect(await screen.findByText("Revisions of this order")).toBeTruthy();
  expect(screen.getByText("Customer PO revision 2")).toBeTruthy();
  expect(screen.queryByRole("link", { name: "Amend order" })).toBeNull();
});

it("sends the customer's change for approval with every line, keeping an unchanged price on record", async () => {
  const user = userEvent.setup();
  const denied = open("/crm/quotations/q-1/amend", ["ViewCustomerQuotations"]);
  expect((await screen.findByRole("button", { name: "Send for approval" })).hasAttribute("disabled")).toBe(true);
  expect(denied.calls.filter((call) => call.method === "POST")).toEqual([]);
  cleanup();
  const { calls, router } = open("/crm/quotations/q-1/amend", ["ViewCustomerQuotations", "CanAmendCustomerQuotation"]);
  await user.type(await screen.findByLabelText(/Why the customer changed the order/), "Customer PO revision 2");
  const shippers = screen.getByLabelText(/^Shippers/);
  await user.clear(shippers);
  await user.type(shippers, "3");
  await user.click(screen.getByRole("button", { name: "Send for approval" }));
  await waitFor(() => expect(calls.filter((call) => call.method === "POST")).toMatchObject([{ path: "/api/v1/customers/quotations/q-1/amendments",
    body: { reason: "Customer PO revision 2", items: [{ productId: "p1", productPackingId: "k1", quantity: 350, discountPercent: 0 }] } }]));
  const sent = calls.find((call) => call.method === "POST")?.body;
  expect(sent && typeof sent === "object" && "items" in sent && Array.isArray(sent.items) ? "unitPrice" in sent.items[0] : true).toBe(false);
  await waitFor(() => expect(router.state.location.pathname).toBe("/crm/quotations/q-2"));
}, 20_000);

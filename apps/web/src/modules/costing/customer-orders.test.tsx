// @vitest-environment jsdom
// Customer Purchase Order and the PFI/invoice steps (Final Finished Goods Processes, Costing tab 2 and the Customer PO tabs).
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, Outlet, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import { ApiProvider } from "@/shared/api/api-provider";
import { SessionProvider } from "@/shared/auth/session-provider";
import { PageSearchProvider } from "@/shared/search/page-search";
import { AnimatedSearch } from "@/components/shell/animated-search";
import { forgetSession, rememberSession, stubBackend } from "@/test/backend";
import { openMenu } from "@/test/menu";
import { directDocument } from "../pending-approvals/lib/direct-documents";
import { modules } from "../registry";
import { canAccess, routeAccessRule } from "../registry-model";
import { CommercialTransactionsPage } from "./components/commercial-transactions-page";
import { CustomerOrderDocument } from "./components/customer-order-document";
import { CustomerOrdersPage } from "./components/customer-orders-page";
import { commercialKeys, transactionStatus } from "./lib/commercial-transactions";

HTMLElement.prototype.hasPointerCapture = () => false;
HTMLElement.prototype.setPointerCapture = () => {};
HTMLElement.prototype.releasePointerCapture = () => {};
HTMLElement.prototype.scrollIntoView = () => {};
afterEach(() => { cleanup(); forgetSession(); });
const ct = "30000000-0000-4000-8000-000000000004";
const list = "30000000-0000-4000-8000-000000000002";
const cedi = "30000000-0000-4000-8000-000000000005";
const file = "30000000-0000-4000-8000-000000000009";
const line = { lineId: "30000000-0000-4000-8000-000000000010", packingListId: list, packingListReference: "PL-261220-001", productId: "p", productCode: "AMX-500",
  productName: "Amoxicillin", productPackingId: "pp", packingStyle: "10 x 10 tablets", departmentName: "Beta", packs: 30,
  batches: [{ batchNumber: "B-101", manufacturingDate: "2026-10-01T00:00:00Z", expiryDate: "2028-10-01T00:00:00Z", packs: 30 }], unitPrice: 12, discountPercent: 0,
  amount: 360, currencyId: cedi, currencySymbol: "GHS", currencyName: "Cedi", priceSource: 1, priceSourceReference: "FIN/PL/001 rev. 22", problem: null };
const totals = [{ currencyId: cedi, currencySymbol: "GHS", currencyName: "Cedi", amount: 360 }];
const summary = (status: number, extra: object = {}) => ({ id: ct, code: "CT-261220-001", status, customerId: "c", customerName: "Mercy Pharmacy",
  createdAt: "2026-12-20T09:00:00Z", createdBy: "Finance Officer", pricedAt: "2026-12-20T09:00:00Z", packingListCount: 1, totalPacks: 30, totals, version: 3,
  pfiCode: status === 0 ? null : "PFI-261220-001", invoiceCode: status >= 2 ? "INV-261220-001" : null, pfiSentAt: null, customerPoNumber: status >= 4 ? "LPO-77" : null,
  customerPoDate: status >= 4 ? "2026-12-19T00:00:00Z" : null, approvedAt: null, rejectedAt: null, rejectionReason: null, ...extra });
interface Call { method: string; path: string; body: object | null }

function open(address: string, permissions: string[], status: number, extra: object = {}) {
  const backend = stubBackend({ permissions }); const session = backend.fetcher.getMockImplementation();
  rememberSession(); const calls: Call[] = []; let attached = false;
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const path = new URL(input.url).pathname;
    const json = input.headers.get("content-type")?.includes("json") ?? false;
    calls.push({ method: input.method, path, body: json && input.body ? await input.clone().json() as object : null });
    const row = summary(status, extra);
    if (path === "/api/v1/commercial-transactions/customer-orders" || path === "/api/v1/commercial-transactions") return Response.json({ data: [row], pageIndex: 1, pageCount: 1, totalRecordCount: 1 });
    if (path === `/api/v1/file/CommercialTransaction/${ct}`) { attached = true; return new Response(null, { status: 204 }); }
    if (path === `/api/v1/commercial-transactions/${ct}`) return Response.json({ ...row, notes: null, cancelledAt: null, cancellationReason: null, lines: [line],
      packingLists: [{ id: list, reference: "PL-261220-001", departments: ["Beta"], totalPacks: 30, changed: false }],
      customerAddress: "Accra", customerEmail: null, customerPhone: null, pfiGeneratedAt: null, pfiGeneratedBy: null, invoiceGeneratedAt: null, invoiceGeneratedBy: null,
      pfiSentBy: null, customerPoAttachmentId: null, customerPoAttachmentName: null, customerPoAttachmentLink: null, customerPoNotes: null, customerPoReconciledAt: null,
      customerPoReconciledBy: null, attachments: attached ? [{ id: file, name: "po.pdf", reference: "po.pdf", link: "/x" }] : [], ...extra });
    if (path.startsWith(`/api/v1/commercial-transactions/${ct}/`)) return Response.json({ id: ct, code: path.endsWith("/pfi") ? "PFI-261220-001" : "INV-261220-001" });
    return new Response(null, { status: 404 });
  });
  const router = createMemoryRouter([{
    element: <PageSearchProvider><AnimatedSearch groups={[]} /><Outlet /></PageSearchProvider>,
    children: [{ path: "/finance/costing/transactions", element: <CommercialTransactionsPage /> },
      { path: "/finance/costing/customer-orders", element: <CustomerOrdersPage approved={false} /> },
      { path: "/finance/costing/customer-orders/approved", element: <CustomerOrdersPage approved /> },
      { path: "/finance/costing/customer-orders/:id", element: <CustomerOrderDocument id={ct} /> }],
  }], { initialEntries: [address] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return calls;
}
const allow = (path: string, permissions: string[]) => {
  const rule = routeAccessRule(modules, path);
  return canAccess(rule ?? { kind: "all", permissions: ["never"] }, { state: "authenticated", permissions: new Set(permissions) });
};
const posted = (calls: Call[], suffix: string) => calls.find((call) => call.method === "POST" && call.path.endsWith(suffix));

it("opens the Customer Purchase Order tabs with the PFI view key, and the approval document only with the commercial view key too", () => {
  for (const path of ["/finance/costing/customer-orders", "/finance/costing/customer-orders/approved"]) {
    expect(allow(path, [commercialKeys.viewPfi])).toBe(true);
    expect(allow(path, [commercialKeys.view, commercialKeys.approve, commercialKeys.recordPo])).toBe(false);
  }
  expect(allow(`/finance/costing/customer-orders/${ct}`, [commercialKeys.viewPfi, commercialKeys.view])).toBe(true);
  expect(allow(`/finance/costing/customer-orders/${ct}`, [commercialKeys.viewPfi, commercialKeys.approve])).toBe(false);
  expect(directDocument("CommercialTransaction")?.page(ct, null)).toBe(`/finance/costing/customer-orders/${ct}`);
});

it("generates the PFI from a priced transaction with its version, and offers it only with the PFI key", async () => {
  const calls = open("/finance/costing/transactions", [commercialKeys.view, commercialKeys.generatePfi], transactionStatus.priced);
  await screen.findByText("CT-261220-001");
  // The PDF shows the steps as buttons on the transaction; a click generates the document.
  await userEvent.click(await screen.findByRole("button", { name: "Generate PFI" }));
  await waitFor(() => expect(posted(calls, "/pfi")?.body).toEqual({ version: 3 }));
  cleanup(); forgetSession();
  const denied = open("/finance/costing/transactions", [commercialKeys.view, commercialKeys.cancel], transactionStatus.priced);
  await screen.findByText("CT-261220-001");
  expect(await screen.findByRole("button", { name: "Cancel" })).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Generate PFI" })).toBeNull();
  expect(posted(denied, "/pfi")).toBeUndefined();
});

it("generates the invoice after the PFI, only with the invoice key", async () => {
  const calls = open("/finance/costing/transactions", [commercialKeys.view, commercialKeys.generateInvoice], transactionStatus.priced, { pfiCode: "PFI-261220-001" });
  await screen.findByText("CT-261220-001");
  await userEvent.click(await screen.findByRole("button", { name: "Generate Invoice" }));
  expect(screen.queryByRole("button", { name: "Generate PFI" })).toBeNull();
  await waitFor(() => expect(posted(calls, "/invoice")?.body).toEqual({ version: 3 }));
});

it("lists PFIs yet to send with CT code, PFI, INV, customer and value, and sends the PFI with the send key", async () => {
  const calls = open("/finance/costing/customer-orders", [commercialKeys.viewPfi, commercialKeys.sendPfi], transactionStatus.documented);
  expect(await screen.findByText("PFI-261220-001")).toBeTruthy();
  expect(screen.getByText("INV-261220-001")).toBeTruthy();
  expect(screen.getByText("Mercy Pharmacy")).toBeTruthy();
  await openMenu("Actions for CT-261220-001");
  await userEvent.click(await screen.findByRole("menuitem", { name: "Send PFI and packing list" }));
  const dialog = within(await screen.findByRole("dialog"));
  // The invoice is never sent, and an email needs an address.
  expect(dialog.getByText(/The invoice is not sent/)).toBeTruthy();
  await userEvent.click(dialog.getByRole("button", { name: "Send email" }));
  expect(await dialog.findByText("Enter the customer's email address")).toBeTruthy();
  expect(posted(calls, "/send-pfi")).toBeUndefined();
  await userEvent.type(dialog.getByRole("textbox", { name: /Customer's email/ }), "buyer@example.test");
  await userEvent.click(dialog.getByRole("button", { name: "Send email" }));
  await waitFor(() => expect(posted(calls, "/send-pfi")?.body).toEqual({ version: 3, byEmail: true, email: "buyer@example.test", message: null }));
  expect(calls.find((call) => call.path.endsWith("/customer-orders"))).toBeTruthy();
});

it("without the send key offers no Send PFI and sends nothing", async () => {
  const calls = open("/finance/costing/customer-orders", [commercialKeys.viewPfi, commercialKeys.view], transactionStatus.documented);
  await screen.findByText("PFI-261220-001");
  await openMenu("Actions for CT-261220-001");
  expect(await screen.findByRole("menuitem", { name: "View documents" })).toBeTruthy();
  expect(screen.queryByRole("menuitem", { name: "Send PFI and packing list" })).toBeNull();
  expect(posted(calls, "/send-pfi")).toBeUndefined();
});

it("offers no sending before the documents are approved", async () => {
  open("/finance/costing/customer-orders", [commercialKeys.viewPfi, commercialKeys.view, commercialKeys.sendPfi], transactionStatus.awaitingApproval);
  await screen.findByText("PFI-261220-001");
  await openMenu("Actions for CT-261220-001");
  expect(await screen.findByRole("menuitem", { name: "View documents" })).toBeTruthy();
  expect(screen.queryByRole("menuitem", { name: "Send PFI and packing list" })).toBeNull();
});

it("costs again after a packing list was edited, only with the consolidate key", async () => {
  const calls = open("/finance/costing/transactions", [commercialKeys.view, commercialKeys.create], transactionStatus.recostRequired, { customerPoNumber: null });
  await userEvent.click(await screen.findByRole("button", { name: "Cost again" }));
  await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Cost again" }));
  await waitFor(() => expect(posted(calls, "/recost")?.body).toEqual({ version: 3 }));
  cleanup(); forgetSession();
  open("/finance/costing/transactions", [commercialKeys.view, commercialKeys.cancel], transactionStatus.recostRequired, { customerPoNumber: null });
  await screen.findByText("CT-261220-001");
  expect(screen.queryByRole("button", { name: "Cost again" })).toBeNull();
  expect(screen.getByRole("button", { name: "Cancel" })).toBeTruthy();
});

it("records the customer PO: attaches the file, then reconciles every PFI line with the file's id", async () => {
  const calls = open("/finance/costing/customer-orders", [commercialKeys.viewPfi, commercialKeys.view, commercialKeys.recordPo], transactionStatus.pfiSent);
  await screen.findByText("PFI-261220-001");
  await openMenu("Actions for CT-261220-001");
  await userEvent.click(await screen.findByRole("menuitem", { name: "Record PO" }));
  const dialog = await screen.findByRole("dialog");
  await userEvent.type(await within(dialog).findByRole("textbox", { name: /Customer PO number/ }), "LPO-77");
  await userEvent.upload(within(dialog).getByLabelText("PO attachment"), new File(["%PDF"], "po.pdf", { type: "application/pdf" }));
  expect(await within(dialog).findByText("Amoxicillin")).toBeTruthy();
  await userEvent.click(within(dialog).getByRole("button", { name: "Reconcile customer PO" }));
  await waitFor(() => expect(posted(calls, "/customer-po")).toBeTruthy());
  expect(calls.some((call) => call.method === "POST" && call.path === `/api/v1/file/CommercialTransaction/${ct}`)).toBe(true);
  expect(posted(calls, "/customer-po")?.body).toMatchObject({ version: 3, customerPoNumber: "LPO-77", attachmentId: file,
    lines: [{ lineId: line.lineId, packs: 30, unitPrice: 12, currencyId: cedi }] });
});

it("offers Record PO only with the commercial view key too, since the dialog reads the PFI lines", async () => {
  open("/finance/costing/customer-orders", [commercialKeys.viewPfi, commercialKeys.recordPo, commercialKeys.sendPfi], transactionStatus.pfiSent);
  await screen.findByText("PFI-261220-001");
  // Every item of this row reads the detail, so the row has no menu at all.
  expect(screen.queryByRole("button", { name: "Actions for CT-261220-001" })).toBeNull();
  expect(screen.queryByRole("menuitem", { name: "Record PO" })).toBeNull();
});

it("without the PO key offers no Record PO and sends nothing", async () => {
  const calls = open("/finance/costing/customer-orders", [commercialKeys.viewPfi, commercialKeys.view], transactionStatus.pfiSent);
  await screen.findByText("PFI-261220-001");
  await openMenu("Actions for CT-261220-001");
  await screen.findByRole("menuitem", { name: "View documents" });
  expect(screen.queryByRole("menuitem", { name: "Record PO" })).toBeNull();
  expect(posted(calls, "/customer-po")).toBeUndefined();
});

it("approves the customer order on its document with the approve key, and rejects with a reason with the reject key", async () => {
  const calls = open(`/finance/costing/customer-orders/${ct}`, [commercialKeys.viewPfi, commercialKeys.view, commercialKeys.approve], transactionStatus.awaitingApproval);
  expect((await screen.findAllByText(/LPO-77/)).length).toBeGreaterThan(0);
  // Without the invoice key the PFI is the document shown; the packing list is a tab away.
  expect(screen.getByRole("tab", { name: "PFI 261220-001" }).getAttribute("aria-selected")).toBe("true");
  await userEvent.click(screen.getByRole("tab", { name: "Packing list" }));
  expect(screen.getByRole("article", { name: "Packing List" }).textContent).toContain("B-101");
  expect(screen.getByRole("list", { name: "Progress" }).textContent).toContain("Customer PO matched");
  expect(screen.queryByRole("button", { name: "Reject" })).toBeNull();
  await userEvent.click(screen.getByRole("button", { name: "Approve" }));
  await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Approve" }));
  await waitFor(() => expect(posted(calls, "/approve")?.body).toEqual({ version: 3, comments: null }));
  cleanup(); forgetSession();
  const rejected = open(`/finance/costing/customer-orders/${ct}`, [commercialKeys.viewPfi, commercialKeys.view, commercialKeys.reject], transactionStatus.awaitingApproval);
  await screen.findAllByText(/LPO-77/);
  expect(screen.queryByRole("button", { name: "Approve" })).toBeNull();
  await userEvent.click(screen.getByRole("button", { name: "Reject" }));
  const dialog = await screen.findByRole("dialog");
  await userEvent.type(within(dialog).getByLabelText(/Reason/), "PO quantities differ");
  await userEvent.click(within(dialog).getByRole("button", { name: "Reject" }));
  await waitFor(() => expect(posted(rejected, "/reject")?.body).toEqual({ version: 3, comments: "PO quantities differ" }));
}, 20_000);

it("without the approve and reject keys the document offers neither and sends nothing", async () => {
  const calls = open(`/finance/costing/customer-orders/${ct}`, [commercialKeys.viewPfi, commercialKeys.view, commercialKeys.viewInvoice], transactionStatus.awaitingApproval);
  await screen.findAllByText(/LPO-77/);
  // With the invoice key the invoice is on the page, as it prints.
  expect(screen.getByRole("tab", { name: "Invoice 261220-001" }).getAttribute("aria-selected")).toBe("true");
  expect(screen.getByRole("article", { name: "Invoice" }).textContent).toContain("Amoxicillin");
  expect(await screen.findByRole("button", { name: "Print invoice" })).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Approve" })).toBeNull();
  expect(screen.queryByRole("button", { name: "Reject" })).toBeNull();
  expect(posted(calls, "/approve") ?? posted(calls, "/reject")).toBeUndefined();
});

it("shows the PFI and no invoice tab without the invoice key", async () => {
  open(`/finance/costing/customer-orders/${ct}`, [commercialKeys.viewPfi, commercialKeys.view], transactionStatus.awaitingApproval);
  await screen.findAllByText(/LPO-77/);
  expect(screen.queryByRole("tab", { name: /Invoice/ })).toBeNull();
  expect(screen.getByRole("tab", { name: "PFI 261220-001" }).getAttribute("aria-selected")).toBe("true");
  expect(screen.getByRole("article", { name: "Proforma Invoice" }).textContent).toContain("Amoxicillin");
});

it("draws the PFI and invoice with the client's information only, and the approving manager's signature", async () => {
  const signers = [{ role: 0, name: "Costing Officer", signature: null, signedAt: null }, { role: 2, name: "Ama Manager", signature: "manager.png", signedAt: "2026-12-21T09:00:00Z" }];
  open(`/finance/costing/customer-orders/${ct}`, [commercialKeys.viewPfi, commercialKeys.view, commercialKeys.viewInvoice], transactionStatus.documented, {
    pfiCode: "PFI-ENT/NT/2351126", invoiceCode: "INV-ENT/NT/2351126", customerAddress: "Trade House\nSpintex", customerPhone: "0302000000", customerEmail: "orders@example.test", paymentTerms: "Within 90 days after date of invoice",
    lines: [{ ...line, packs: 50, packsPerShipper: 20 }], pfiSigners: signers, invoiceSigners: signers });
  const invoice = await screen.findByRole("article", { name: "Invoice" });
  const headers = (sheet: HTMLElement) => within(sheet).getAllByRole("columnheader").map((cell) => cell.textContent);
  expect(headers(invoice)).toEqual(["Shippers", "Loose", "No. of batches", "Pack size", "Packs / bottles", "Description", "Unit price", "Amount"]);
  // 50 packs at 20 a shipper, from one batch.
  expect(within(invoice).getAllByRole("cell").slice(0, 6).map((cell) => cell.textContent)).toEqual(["2", "10", "1", "10 x 10 tablets", "50", "Amoxicillin"]);
  await userEvent.click(screen.getByRole("tab", { name: "PFI ENT/NT/2351126" }));
  const pfi = await screen.findByRole("article", { name: "Proforma Invoice" });
  expect(headers(pfi)).not.toContain("No. of batches");
  for (const text of ["PFI No. ENT/NT/2351126", "Trade House", "Spintex", "0302000000", "orders@example.test", "CT-261220-001", "Total FOB", "Within 90 days after date of invoice", "Ama Manager", "Auditor", "Head of Control"]) expect(pfi.textContent).toContain(text);
  for (const text of ["PL-261220-001", "B-101", "Priced", "Costing Officer"]) expect(pfi.textContent).not.toContain(text);
  expect(pfi.querySelector(".print-signature-image")?.getAttribute("src")).toBe("/api/v1/file/signature/manager.png");
});

it("emails the PFI to the address saved in Customer Management without asking for it", async () => {
  const calls = open("/finance/costing/customer-orders", [commercialKeys.viewPfi, commercialKeys.sendPfi], transactionStatus.documented, { customerEmail: "orders@example.test" });
  await openMenu("Actions for CT-261220-001");
  await userEvent.click(await screen.findByRole("menuitem", { name: "Send PFI and packing list" }));
  const dialog = within(await screen.findByRole("dialog"));
  expect(dialog.getByText("orders@example.test")).toBeTruthy();
  expect(dialog.queryByRole("textbox", { name: /Customer's email/ })).toBeNull();
  await userEvent.click(dialog.getByRole("button", { name: "Send email" }));
  await waitFor(() => expect(posted(calls, "/send-pfi")?.body).toEqual({ version: 3, byEmail: true, email: "orders@example.test", message: null }));
});

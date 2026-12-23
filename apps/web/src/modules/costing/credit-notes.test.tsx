// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, Outlet, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import { ApiProvider } from "@/shared/api/api-provider";
import { SessionProvider } from "@/shared/auth/session-provider";
import { PageSearchProvider } from "@/shared/search/page-search";
import { forgetSession, rememberSession, stubBackend } from "@/test/backend";
import { openMenu } from "@/test/menu";
import { modules } from "../registry";
import { canAccess, routeAccessRule } from "../registry-model";
import { CreditNoteDetailPage } from "./components/credit-note-detail-page";
import { CreditNoteFormPage } from "./components/credit-note-form-page";
import { CreditNotesPage } from "./components/credit-notes-page";
import { creditNoteDetailSchema, creditNoteFormSchema, creditNoteKeys, priceText, printedLines, type SoldBatch } from "./lib/credit-notes";

HTMLElement.prototype.hasPointerCapture = () => false;
HTMLElement.prototype.setPointerCapture = () => {};
HTMLElement.prototype.releasePointerCapture = () => {};
HTMLElement.prototype.scrollIntoView = () => {};
afterEach(() => { cleanup(); forgetSession(); });

const id = "20000000-0000-4000-8000-000000000001";
const customer = "20000000-0000-4000-8000-000000000002";
const sold: SoldBatch = { packingListId: "list-1", transferNoteId: "note-1", batchNumber: "A-1", productName: "Example tablets", packingStyle: "100 x 10", invoiceNumber: "ENT/NT/0070326",
  invoicedAt: "2026-03-04T09:00:00Z", unitPrice: 8, currency: "$", soldPacks: 28, creditedPacks: 10 };
const line = { id: "l1", type: 0, unit: 0, productId: "p1", productPackingId: "s1", batchNumber: "A-1", productName: "Example tablets", packingStyle: "100 x 10",
  invoiceNumber: "ENT/NT/0070326", invoicedAt: sold.invoicedAt, quantity: 10, unitPrice: 8, amount: 80 };
const note = { id, number: null, customerId: customer, customerName: "Example Distributor", customerAddress: "P O Box 1\nAccra", waybillNumbers: "501, 502", status: 0, currency: "$", totalQuantity: 15, totalAmount: 120,
  createdAt: "2026-12-22T09:00:00Z", createdBy: "Cost Officer", approvedAt: null, version: 4, rejectedAt: null, rejectionReason: null, cancelledAt: null, cancellationReason: null,
  lines: [line, { ...line, id: "l2", batchNumber: "A-2", quantity: 5, amount: 40 }], signers: [] };
const approved = { ...note, number: "001/12/26", status: 1, approvedAt: "2026-12-22T10:00:00Z", signers: [{ role: 2, name: "Head Manager", signature: null, signedAt: "2026-12-22T10:00:00Z" }] };
interface Call { method: string; path: string; body: object | null }

function open(address: string, permissions: string[], detail: object = note) {
  const backend = stubBackend({ permissions }); const session = backend.fetcher.getMockImplementation();
  rememberSession(); const calls: Call[] = [];
  const page = (data: object[]) => Response.json({ data, pageIndex: 1, pageCount: 1, totalRecordCount: data.length });
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const path = new URL(input.url).pathname.replace("/api/v1/", "").replace("costing/", "");
    calls.push({ method: input.method, path, body: input.body ? await input.clone().json() : null });
    if (path === "customers") return page([{ id: customer, name: "Example Distributor" }]);
    if (path === "credit-notes/sold-batches") return page([sold]);
    if (path === "credit-notes" && input.method === "POST") return Response.json(id);
    if (path === "credit-notes") return page([detail]);
    if (path === `credit-notes/${id}`) return Response.json(detail);
    if (path.startsWith(`credit-notes/${id}/`)) return new Response(null, { status: 204 });
    return session ? session(input, init) : new Response(null, { status: 404 });
  });
  const router = createMemoryRouter([{ element: <PageSearchProvider><Outlet /></PageSearchProvider>, children: [
    { path: root, element: <CreditNotesPage /> }, { path: `${root}/new`, element: <CreditNoteFormPage /> }, { path: `${root}/:id`, element: <CreditNoteDetailPage /> }] }], { initialEntries: [address] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return calls;
}
const root = "/finance/costing/credit-notes";
const writes = (calls: Call[]) => calls.filter((call) => call.method !== "GET" && call.path.startsWith("credit-notes"));

it("prepares a note from a batch the customer was sent, at its invoice price", async () => {
  const user = userEvent.setup();
  const calls = open(`${root}/new`, [creditNoteKeys.view, creditNoteKeys.create]);
  await user.click(await screen.findByRole("combobox", { name: /Customer/ }));
  await user.click(await screen.findByRole("option", { name: "Example Distributor" }));
  await user.click(screen.getByRole("combobox", { name: "Add a batch" }));
  await user.click(await screen.findByRole("option", { name: /A-1.*18 packs can come back/ }));
  const quantity = await screen.findByRole("spinbutton", { name: "Quantity for A-1" });
  await user.type(quantity, "19");
  await user.click(screen.getByRole("button", { name: "Send for approval" }));
  expect(await screen.findByText("Only 18 can come back")).toBeTruthy();
  expect(screen.getByText("Enter the number of the waybill the goods came back on")).toBeTruthy();
  expect(writes(calls)).toEqual([]);
  await user.clear(quantity); await user.type(quantity, "3");
  await user.type(screen.getByRole("textbox", { name: /Return waybill/ }), "501");
  expect(screen.getAllByText("$ 24.00").length).toBe(2);
  await user.click(screen.getByRole("button", { name: "Send for approval" }));
  await waitFor(() => expect(writes(calls)[0]?.body).toEqual({ customerId: customer, waybillNumbers: "501", lines: [{ packingListId: "list-1", transferNoteId: "note-1", type: 0, unit: 0, quantity: 3 }] }));
  expect(await screen.findByRole("article", { name: "Credit note" })).toBeTruthy();
});

it("prints the client's columns, one row for batches sold together, and the manager's signature", async () => {
  open(`${root}/${id}`, [creditNoteKeys.view], approved);
  const sheet = within(await screen.findByRole("article", { name: "Credit note" }));
  expect(sheet.getByText("CREDIT NOTE NO.: 001/12/26")).toBeTruthy();
  expect(sheet.getAllByRole("columnheader").map((cell) => cell.textContent)).toEqual(["SR.N", "Invoice date", "Batch no.", "Description", "Type of C/Note", "Qty", "Unit", "Unit price $", "Amount $"]);
  expect(sheet.getByText("A-1, A-2")).toBeTruthy();
  expect(sheet.getByText(/Goods return as per waybill no: 501, 502/)).toBeTruthy();
  expect(sheet.getByText("Head Manager")).toBeTruthy();
});

it("offers no decision, cancellation or new note without their keys", async () => {
  const calls = open(`${root}/${id}`, [creditNoteKeys.view]);
  expect(await screen.findByRole("button", { name: "Print" })).toBeTruthy();
  for (const name of ["Approve", "Reject", "Actions for Credit note"]) expect(screen.queryByRole("button", { name })).toBeNull();
  cleanup();
  open(root, [creditNoteKeys.view]);
  expect(await screen.findByText("No number yet")).toBeTruthy();
  expect(screen.queryByRole("link", { name: "New credit note" })).toBeNull();
  cleanup();
  open(`${root}/new`, [creditNoteKeys.view]);
  expect((await screen.findByRole("button", { name: "Send for approval" })).hasAttribute("disabled")).toBe(true);
  expect(writes(calls)).toEqual([]);
});

it("approves and rejects with the version that was read, each with its own key", async () => {
  const user = userEvent.setup();
  let calls = open(`${root}/${id}`, [creditNoteKeys.view, creditNoteKeys.approve]);
  await user.click(await screen.findByRole("button", { name: "Approve" }));
  expect(screen.queryByRole("button", { name: "Reject" })).toBeNull();
  await user.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Approve" }));
  await waitFor(() => expect(writes(calls)).toEqual([{ method: "POST", path: `credit-notes/${id}/approve`, body: { version: 4, comments: null } }]));
  cleanup();
  calls = open(`${root}/${id}`, [creditNoteKeys.view, creditNoteKeys.reject]);
  await user.click(await screen.findByRole("button", { name: "Reject" }));
  const dialog = within(await screen.findByRole("dialog"));
  await user.type(dialog.getByRole("textbox", { name: "Reason" }), "Wrong batch");
  await user.click(dialog.getByRole("button", { name: "Reject" }));
  await waitFor(() => expect(writes(calls)[0]?.body).toEqual({ version: 4, comments: "Wrong batch" }));
});

it("cancels an approved note with a reason", async () => {
  const user = userEvent.setup();
  const calls = open(`${root}/${id}`, [creditNoteKeys.view, creditNoteKeys.cancel], approved);
  await screen.findByRole("article", { name: "Credit note" });
  await openMenu("Actions for Credit note 001/12/26");
  await user.click(await screen.findByRole("menuitem", { name: "Cancel credit note" }));
  const dialog = within(await screen.findByRole("dialog"));
  await user.type(dialog.getByRole("textbox", { name: "Reason" }), "Wrong customer");
  await user.click(dialog.getByRole("button", { name: "Cancel credit note" }));
  await waitFor(() => expect(writes(calls)[0]).toEqual({ method: "POST", path: `credit-notes/${id}/cancel`, body: { version: 4, reason: "Wrong customer" } }));
});

it("checks each returned batch the way the server does", () => {
  const entry = (batch: SoldBatch, type: "0" | "1", quantity: number | null) => ({ batch, type, unit: "0" as const, quantity });
  const problems = (...lines: ReturnType<typeof entry>[]) => creditNoteFormSchema.safeParse({ customer: { value: customer, label: "Example" }, waybillNumbers: "501", lines }).error?.issues.map((issue) => issue.message) ?? [];
  expect(problems(entry(sold, "0", 10), entry(sold, "1", 8))).toEqual([]);
  expect(problems()).toEqual(["Add at least one returned batch"]);
  expect(problems(entry(sold, "0", 1.5))).toEqual(["Enter whole packs"]);
  expect(problems(entry(sold, "0", 10), entry(sold, "1", 9))).toEqual(["Only 18 can come back", "Only 18 can come back"]);
  expect(problems(entry(sold, "0", 1), entry(sold, "0", 1))).toHaveLength(2);
  expect(problems(entry({ ...sold, unitPrice: null }, "0", 1))).toEqual(["No invoice price was found, so it can only come back for re-work"]);
  expect(problems(entry(sold, "0", 1), entry({ ...sold, packingListId: "list-2", currency: "GH₵" }, "0", 1))).toEqual(["Put invoices in another currency on their own credit note"]);
});

it("joins batches only when product, invoice, price and type are the same, and keeps small prices exact", () => {
  const lines = creditNoteDetailSchema.parse({ ...note, lines: [...note.lines, { ...line, id: "l3", type: 1, unitPrice: 0, amount: 0 }] }).lines;
  expect(printedLines(lines).map((row) => [row.batches.join(), row.quantity, row.amount])).toEqual([["A-1,A-2", 15, 120], ["A-1", 10, 0]]);
  expect(priceText(0.0825, "$")).toBe("$ 0.0825");
  expect(priceText(8)).toBe("8.00");
});

it.each([[root, creditNoteKeys.view], [`${root}/${id}`, creditNoteKeys.view], [`${root}/new`, creditNoteKeys.create]])("guards %s with its own key", (path, key) => {
  const rule = routeAccessRule(modules, path) ?? { kind: "all" as const, permissions: ["never"] };
  const holding = (keys: string[]) => ({ state: "authenticated" as const, permissions: new Set(keys) });
  expect(canAccess(rule, holding([key]))).toBe(true);
  expect(canAccess(rule, holding(["CanViewCostingPriceList", "CanViewCommercialTransactions", ...Object.values(creditNoteKeys).filter((other) => other !== key)]))).toBe(false);
});

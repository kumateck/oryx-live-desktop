// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import { ApiProvider } from "@/shared/api/api-provider";
import { SessionProvider } from "@/shared/auth/session-provider";
import { forgetSession, rememberSession, stubBackend } from "@/test/backend";
import { modules } from "../registry";
import { canAccess, routeAccessRule } from "../registry-model";
import { CustomerTransfersPage } from "./components/customer-transfers-page";
import { customerTransferKeys, customerTransfersPath } from "./lib/customer-transfers";

HTMLElement.prototype.hasPointerCapture = () => false;
HTMLElement.prototype.setPointerCapture = () => {};
HTMLElement.prototype.releasePointerCapture = () => {};
HTMLElement.prototype.scrollIntoView = () => {};
afterEach(() => { cleanup(); forgetSession(); });

const root = "/api/v1/customer-stock-transfers";
const transfer = { id: "t1", code: "CTR-261223-001", batchNumber: "B-1", productName: "Paracetamol", packsPerShipper: 20, fromCustomerName: "Alpha Pharmacy", toCustomerName: "Beta Pharmacy", packs: 5,
  transferredAt: "2026-12-10T00:00:00Z", createdAt: "2026-12-11T00:00:00Z" };
function open(permissions: string[]) {
  const backend = stubBackend({ permissions: [customerTransferKeys.view, ...permissions] }); const session = backend.fetcher.getMockImplementation();
  rememberSession(); const writes: { path: string; body: object }[] = [];
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const path = new URL(input.url).pathname;
    if (input.method === "POST") { writes.push({ path, body: await input.clone().json() as object }); return Response.json("t2"); }
    if (path === `${root}/holdings`) return Response.json([{ finishedGoodsTransferNoteId: "n1", customerId: "c1", customerName: "Alpha Pharmacy", batchNumber: "B-1", productName: "Paracetamol", packsPerShipper: 20, heldPacks: 90 }]);
    if (path === `${root}/customers`) return Response.json([{ id: "c1", name: "Alpha Pharmacy" }, { id: "c2", name: "Beta Pharmacy" }]);
    if (path === root) return Response.json({ data: [transfer], pageIndex: 1, pageCount: 1, totalRecordCount: 1 });
    return new Response(null, { status: 404 });
  });
  const router = createMemoryRouter([{ path: customerTransfersPath, element: <CustomerTransfersPage /> }], { initialEntries: [customerTransfersPath] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return writes;
}

it("opens only with its view key, and logs only with the log key", async () => {
  const rule = routeAccessRule(modules, customerTransfersPath) ?? { kind: "all" as const, permissions: ["never"] };
  expect(canAccess(rule, { state: "authenticated", permissions: new Set([customerTransferKeys.view]) })).toBe(true);
  expect(canAccess(rule, { state: "authenticated", permissions: new Set([customerTransferKeys.log]) })).toBe(false);
  open([]);
  await screen.findByText("CTR-261223-001");
  expect(screen.queryByRole("button", { name: "Log Transfer" })).toBeNull();
});

it("logs packs from the customer who has them to another customer", async () => {
  const writes = open([customerTransferKeys.log]);
  await userEvent.click(await screen.findByRole("button", { name: "Log Transfer" }));
  const dialog = within(await screen.findByRole("dialog"));
  await userEvent.click(await dialog.findByRole("combobox", { name: /customer who has it/ }));
  await userEvent.type(await screen.findByPlaceholderText("Type the batch number"), "B-1");
  await userEvent.click(await screen.findByRole("option", { name: /Alpha Pharmacy/ }));
  const to = async (name: RegExp) => { await userEvent.click(dialog.getByRole("combobox", { name: /Transferred to/ })); await userEvent.click(await screen.findByRole("option", { name })); };
  await to(/Alpha/);
  const packs = dialog.getByRole("spinbutton", { name: /Quantity/ });
  await userEvent.type(packs, "95");
  await userEvent.click(dialog.getByRole("button", { name: "Log transfer" }));
  expect(await dialog.findByText("Choose a different customer")).toBeTruthy();
  await to(/Beta/);
  await userEvent.click(dialog.getByRole("button", { name: "Log transfer" }));
  expect(await dialog.findByText("Enter at most 90 packs")).toBeTruthy();
  expect(writes).toEqual([]);
  await userEvent.clear(packs); await userEvent.type(packs, "25");
  await userEvent.click(dialog.getByRole("button", { name: "Log transfer" }));
  await waitFor(() => expect(writes).toHaveLength(1));
  expect(writes[0]).toMatchObject({ path: root, body: { finishedGoodsTransferNoteId: "n1", fromCustomerId: "c1", toCustomerId: "c2", packs: 25 } });
}, 30_000);

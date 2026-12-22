// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import CustomerRoute from "../../pages/(workspace)/crm/customers/[id]/page";
import CustomersRoute from "../../pages/(workspace)/crm/customers/page";
import { ApiProvider } from "../../shared/api/api-provider";
import { SessionProvider } from "../../shared/auth/session-provider";
import { forgetSession, rememberSession, stubBackend } from "../../test/backend";
import { openMenu } from "../../test/menu";

HTMLElement.prototype.hasPointerCapture = () => false;
HTMLElement.prototype.setPointerCapture = () => {};
HTMLElement.prototype.releasePointerCapture = () => {};
HTMLElement.prototype.scrollIntoView = () => {};
afterEach(() => { cleanup(); forgetSession(); });

interface Call { method: string; path: string }
function open(address: string, permissions: string[]) {
  const backend = stubBackend({ permissions });
  rememberSession();
  const calls: Call[] = [];
  const session = backend.fetcher.getMockImplementation();
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const path = new URL(input.url).pathname;
    calls.push({ method: input.method, path });
    if (path === "/api/v1/customers" && input.method === "GET") return Response.json({ data: [{ id: "c-1", name: "Acme Pharmacy", email: "buy@acme.test", phone: "0244000000", address: "Accra" }], pageIndex: 1, pageCount: 1, totalRecordCount: 1 });
    if (path === "/api/v1/customers/c-1" && input.method === "GET") return Response.json({ id: "c-1", name: "Acme Pharmacy", email: "buy@acme.test", phone: "0244000000", address: "Accra", type: 1, currency: { id: "cur", name: "Ghana cedi", symbol: "GHS" } });
    if (path === "/api/v1/customers/c-1" && input.method === "DELETE") return new Response(null, { status: 204 });
    if (path === "/api/v1/customers/c-1/order-history") return Response.json({ data: [{ id: "o-1", code: "PO-9", status: 2, totalValue: 900, promisedDeliveryDate: "2026-09-01T00:00:00Z", deliveredAt: "2026-09-05T00:00:00Z" }] });
    if (path === "/api/v1/customers/c-1/credit-status") return Response.json({ creditLimit: 1000, preferredCurrencyName: "GHS", outstandingInPreferredCurrency: 1200, availableCredit: -200, isWithinCreditLimit: false, outstandingByCurrency: [{ currencyId: "cur", currencyName: "Ghana cedi", currencySymbol: "GHS", documentTotal: 2000, amountPaid: 800, outstandingBalance: 1200 }] });
    if (path === "/api/v1/customers/c-1/summary") return Response.json({ lifetimeOrderCount: 4, totalOrderValue: 3600, averageOrderValue: 900, onTimeDeliveryRate: 75 });
    if (path === "/api/v1/production-orders") return Response.json({ data: [], pageIndex: 1, pageCount: 1, totalRecordCount: 0 });
    return new Response(null, { status: 404 });
  });
  const router = createMemoryRouter([{ path: "/crm/customers", element: <CustomersRoute /> }, { path: "/crm/customers/:id", element: <CustomerRoute /> },  { path: "/finance/costing/agreements", element: <p>Costing agreements</p> }], { initialEntries: [address] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return { calls, router };
}
const writes = (calls: readonly Call[]) => calls.filter((call) => call.method !== "GET");

it("lists customers and deletes one only after confirming, with the delete permission", async () => {
  const user = userEvent.setup();
  open("/crm/customers", ["CanViewCustomers"]);
  expect(await screen.findByText("Acme Pharmacy")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "New customer" })).toBeNull();
  cleanup();
  const { calls } = open("/crm/customers", ["CanViewCustomers", "CanDeleteCustomer"]);
  await screen.findByText("Acme Pharmacy");
  await openMenu("Actions for Acme Pharmacy");
  await user.click(await screen.findByRole("menuitem", { name: "Delete" }));
  expect(writes(calls)).toEqual([]);
  await user.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Delete customer" }));
  await waitFor(() => expect(writes(calls)).toEqual([{ method: "DELETE", path: "/api/v1/customers/c-1" }]));
}, 20_000);

it("shows only the workspace tabs the user may use", async () => {
  open("/crm/customers/c-1", ["CanViewCustomers"]);
  expect(await screen.findByText("PO-9")).toBeTruthy();
  expect(screen.getByText(/late/)).toBeTruthy();
  expect(screen.queryByRole("tab", { name: "Credit overview" })).toBeNull();
  expect(screen.queryByRole("tab", { name: "Pricing" })).toBeNull();
  cleanup();
  open("/crm/customers/c-1", ["CanViewCustomers", "ViewCustomerCreditStatus"]);
  expect(await screen.findByText("Limit exceeded")).toBeTruthy();
  expect(screen.getByText("75.0%")).toBeTruthy();
});

it("sends pricing to Costing → Customer Agreements, including saved links to the old pricing tab", async () => {
  const user = userEvent.setup();
  const { router } = open("/crm/customers/c-1", ["CanViewCustomers", "ManageCustomerContracts", "ManageCosting"]);
  expect(await screen.findByRole("tab", { name: "Contacts" })).toBeTruthy();
  expect(screen.queryByRole("tab", { name: "Pricing" })).toBeNull();
  await user.click(screen.getByRole("link", { name: "Pricing agreements" }));
  await waitFor(() => expect(`${router.state.location.pathname}${router.state.location.search}`).toBe("/finance/costing/agreements?customer=c-1"));
  cleanup();
  const moved = open("/crm/customers/c-1?tab=pricing", ["CanViewCustomers", "ManageCustomerContracts", "ManageCosting"]);
  await waitFor(() => expect(`${moved.router.state.location.pathname}${moved.router.state.location.search}`).toBe("/finance/costing/agreements?customer=c-1"));
});

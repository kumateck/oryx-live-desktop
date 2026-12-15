// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import CreateSchedulePage from "../../../pages/(workspace)/production/schedules/create/page";
import { ApiProvider } from "../../../shared/api/api-provider";
import { SessionProvider } from "../../../shared/auth/session-provider";
import { forgetSession, rememberSession, stubBackend } from "../../../test/backend";

afterEach(() => { cleanup(); forgetSession(); });

const order = { id: "o1", code: "PO-Q-7", approved: true, status: 0, customer: { id: "c1", name: "Hospital" }, promisedDeliveryDate: "2027-02-01T00:00:00Z",
  products: [{ product: { id: "p1", name: "Wormee", code: "WOR" }, productPacking: { id: "k1", name: "150 X 20ml" }, totalOrderQuantity: 1200 },
    { product: { id: "p2", name: "Dicnac", code: "DIC" }, productPacking: { id: "k2", name: "10 x 10" }, totalOrderQuantity: 50 }] };
const packed = { ...order, id: "o2", code: "PO-Q-8", status: 2 };
const unapproved = { ...order, id: "o3", code: "PO-Q-9", approved: false };

function open(permissions: string[]) {
  const backend = stubBackend({ permissions });
  rememberSession();
  const calls: { method: string; path: string; body: string }[] = [];
  const session = backend.fetcher.getMockImplementation();
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const path = new URL(input.url).pathname;
    if (input.method !== "GET") calls.push({ method: input.method, path, body: await input.clone().text() });
    if (path === "/api/v1/production-orders") return Response.json({ data: [order, packed, unapproved], pageIndex: 1, pageCount: 1, totalRecordCount: 3 });
    if (path === "/api/v1/production-schedule/batch-plan") return Response.json([
      { productId: "p1", productPackingId: "k1", packs: 1200, unitsPerPack: 100, expectedYieldPerBatch: 50_000, fullBatches: 3, expectedPacks: 1500 },
      { productId: "p2", productPackingId: "k2", packs: 50, problem: "Set the expected yield per batch on the packing style 10 x 10." }]);
    if (path === "/api/v1/customers") return Response.json({ data: [{ id: "c1", name: "Hospital" }], pageIndex: 1, pageCount: 1 });
    return new Response(null, { status: 404 });
  });
  const router = createMemoryRouter([{ path: "/production/schedules/create", element: <CreateSchedulePage /> }], { initialEntries: ["/production/schedules/create"] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return calls;
}

it("plans lines from approved, unpacked production orders with the server's batches and the customer as market", async () => {
  const calls = open(["CanViewProductSchedules", "CanCreateProductSchedule", "CanViewOrder"]);
  fireEvent.click(await screen.findByRole("button", { name: "Add from production orders" }));
  const dialog = await screen.findByRole("dialog");
  expect(await within(dialog).findByText(/PO-Q-7 · Hospital/)).toBeTruthy();
  expect(within(dialog).queryByText(/PO-Q-8/)).toBeNull();
  expect(within(dialog).queryByText(/PO-Q-9/)).toBeNull();
  fireEvent.click(within(dialog).getByRole("checkbox", { name: "Plan PO-Q-7" }));
  fireEvent.click(within(dialog).getByRole("button", { name: "Add to schedule" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(JSON.parse(calls.find((call) => call.path === "/api/v1/production-schedule/batch-plan")?.body ?? "null"))
    .toEqual({ lines: [{ productId: "p1", productPackingId: "k1", packs: 1200 }, { productId: "p2", productPackingId: "k2", packs: 50 }] });
  const batches = screen.getAllByRole("spinbutton", { name: /Batches/ }).map((input) => (input as HTMLInputElement).value);
  expect(batches).toEqual(["3", "1"]);
  expect(screen.getAllByRole("spinbutton", { name: /Packs needed/ }).map((input) => (input as HTMLInputElement).value)).toEqual(["1200", "50"]);
  expect(screen.getAllByText("Hospital").length).toBeGreaterThan(1);
  expect(screen.getByRole("alert").textContent).toContain("PO-Q-7, DIC - Dicnac: Set the expected yield per batch");
  expect(calls.filter((call) => call.path === "/api/v1/production-schedule")).toEqual([]);
});

it("offers planning only to users who may create schedules and read production orders", async () => {
  open(["CanViewProductSchedules", "CanCreateProductSchedule"]);
  expect(await screen.findByRole("spinbutton", { name: /Packs needed/ })).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Add from production orders" })).toBeNull();
});

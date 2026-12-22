// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import CreateSchedulePage from "../../../pages/(workspace)/production/schedules/create/page";
import { ApiProvider } from "../../../shared/api/api-provider";
import { SessionProvider } from "../../../shared/auth/session-provider";
import { forgetSession, rememberSession, stubBackend } from "../../../test/backend";

afterEach(() => { cleanup(); forgetSession(); });

const demand = (id: string, code: string, ordered: number, remaining: number, approved = true, rejected = false) =>
  ({ customer: { id: "c1", name: "Hospital" }, customerOrderId: id, customerOrderCode: code, ordered, remaining, fulfilled: ordered - remaining, approved, rejected });
const order = { id: "d1", code: "PRD-261215-001-LIQ", department: { id: "dep", name: "Liquids" }, products: 2, customers: 1, ordered: 1250, remaining: 1250, fulfilled: false,
  lines: [
    { product: { id: "p1", name: "Wormee", code: "WOR", packingId: "k1", packingName: "150 X 20ml" }, ordered: 1600, remaining: 1200,
      customers: [demand("o1", "PO-Q-7", 1200, 1200), demand("o2", "PO-Q-8", 400, 0), demand("o3", "PO-Q-9", 300, 300, false), demand("o4", "PO-Q-10", 100, 100, true, true)] },
    { product: { id: "p2", name: "Dicnac", code: "DIC", packingId: "k2", packingName: "10 x 10" }, ordered: 50, remaining: 50, customers: [demand("o1", "PO-Q-7", 50, 50)] },
  ] };
const done = { ...order, id: "d2", code: "PRD-261201-001-LIQ", remaining: 0, lines: [] };

function open(permissions: string[]) {
  const backend = stubBackend({ permissions });
  rememberSession();
  const calls: { method: string; path: string; body: string }[] = [];
  const session = backend.fetcher.getMockImplementation();
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const path = new URL(input.url).pathname;
    if (input.method !== "GET") calls.push({ method: input.method, path, body: await input.clone().text() });
    if (path === "/api/v1/department-production-orders") return Response.json({ data: [order, done], pageIndex: 1, pageCount: 1, totalRecordCount: 2 });
    if (path === "/api/v1/department-production-orders/d1") return Response.json(order);
    if (path === "/api/v1/production-schedule/batch-plan") return Response.json([
      { productId: "p1", productPackingId: "k1", packs: 1200, unitsPerPack: 100, expectedYieldPerBatch: 50_000, fullBatches: 3, expectedPacks: 1500 },
      { productId: "p2", productPackingId: "k2", packs: 50, problem: "Set the expected yield per batch on the packing style 10 x 10." }]);
    if (path === "/api/v1/product") return Response.json({ data: [{ id: "p1", name: "Wormee", code: "WOR", fullBatchSize: 1500, baseUoM: { symbol: "L" } }, { id: "p2", name: "Dicnac", code: "DIC", fullBatchSize: null }], pageIndex: 1, pageCount: 1 });
    if (path === "/api/v1/customers") return Response.json({ data: [{ id: "c1", name: "Hospital" }], pageIndex: 1, pageCount: 1 });
    return new Response(null, { status: 404 });
  });
  const router = createMemoryRouter([{ path: "/production/schedules/create", element: <CreateSchedulePage /> }], { initialEntries: ["/production/schedules/create"] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return calls;
}

it("plans lines from the department's production orders: each approved customer part still to make, with the server's batches and the customer as market", async () => {
  const calls = open(["CanViewProductSchedules", "CanCreateProductSchedule", "CanViewOrder"]);
  fireEvent.click(await screen.findByRole("button", { name: "Add from production orders" }));
  const dialog = await screen.findByRole("dialog");
  expect(await within(dialog).findByText("PRD-261215-001-LIQ")).toBeTruthy();
  // Nothing is left to make on a fulfilled order.
  expect(within(dialog).queryByText(/PRD-261201-001-LIQ/)).toBeNull();
  fireEvent.click(within(dialog).getByRole("checkbox", { name: "Plan PRD-261215-001-LIQ" }));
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
  // A product that came from an order still shows its own batch size; only one really without a size is refused.
  expect(await screen.findByText(/Each batch: 1,500 L/)).toBeTruthy();
  expect(screen.getAllByText(/has no full batch size/)).toHaveLength(1);
  // Adding the order again would count its packs twice, so the dialog says it is already there.
  fireEvent.click(screen.getByRole("button", { name: "Add from production orders" }));
  expect(await within(await screen.findByRole("dialog")).findByText(/Already added to this schedule/)).toBeTruthy();
});

it("offers planning only to users who may create schedules and read production orders", async () => {
  open(["CanViewProductSchedules", "CanCreateProductSchedule"]);
  expect(await screen.findByRole("spinbutton", { name: /Packs needed/ })).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Add from production orders" })).toBeNull();
});

// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import AboutToExpireMaterialsPage from "../../pages/(workspace)/warehouse/about-to-expire-materials/page";
import ExpiredMaterialsPage from "../../pages/(workspace)/warehouse/expired-materials/page";
import RejectedAreaRoute from "../../pages/(workspace)/warehouse/rejected-area/page";
import { ApiProvider } from "../../shared/api/api-provider";
import { SessionProvider } from "../../shared/auth/session-provider";
import { forgetSession, rememberSession, stubBackend } from "../../test/backend";
import { monthRangeDays } from "../../shared/date-pickers/date-utils";
import { apiDay, daysToExpiry, monthOf } from "./expiry";
import { ExpiryDetailPage } from "./components/expiry-detail-page";

afterEach(() => { cleanup(); forgetSession(); });

it("works out the month, the server's day format and the days left", () => {
  const month = monthRangeDays(monthOf(new Date(2026, 1, 10)))!;
  expect([apiDay(month.from), apiDay(month.to)]).toEqual(["2026-02-01", "2026-02-28"]);
  // A period of several months runs from the first day of the first to the last day of the last.
  const period = monthRangeDays({ from: "2026-11", to: "2027-02" })!;
  expect([apiDay(period.from), apiDay(period.to)]).toEqual(["2026-11-01", "2027-02-28"]);
  expect(monthRangeDays({ from: "2027-02", to: "2026-11" })).toBeNull();
  const today = new Date(2026, 9, 2);
  expect([daysToExpiry("2026-10-12T00:00:00", today), daysToExpiry("2026-10-02T00:00:00", today), daysToExpiry("2026-09-30T00:00:00", today), daysToExpiry(null, today)]).toEqual([10, 0, -2, null]);
});

function open(address: string, permissions: string[], stockDepartments: { id?: string; name?: string | null; code?: string | null }[] | null = [{ id: "d1", name: "Oral solids" }]) {
  const backend = stubBackend({ permissions });
  rememberSession();
  const calls: string[] = [];
  const session = backend.fetcher.getMockImplementation();
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const url = new URL(input.url);
    calls.push(`${url.pathname}${url.search}`);
    if (["/api/v1/material/batches/about-to-expire", "/api/v1/material/batches/expired"].includes(url.pathname)) return Response.json({ data: [{ id: "b1", batchNumber: "B-1", material: { name: "Lactose", code: "RM-2" }, expiryDate: "2099-01-01T00:00:00Z", totalQuantity: 10, remainingQuantity: 4, uoM: { symbol: "kg" }, stockDepartments,
      shelves: [{ warehouseLocationShelf: { name: "S1", warehouseLocationRack: { name: "R1" } } }] }], pageIndex: 1, pageCount: 1, totalRecordCount: 1 });
    if (url.pathname === "/api/v1/material/rejects") return Response.json({ data: [{ id: "r1", createdAt: "2026-09-20T00:00:00Z", reason: "<p>Failed assay</p>", materialBatch: { batchNumber: "B-9", totalQuantity: 25, uoM: { symbol: "kg" }, material: { name: "Maize starch", code: "RM-1" }, supplierName: "Acme" } }], pageIndex: 1, pageCount: 1, totalRecordCount: 1 });
    return new Response(null, { status: 404 });
  });
  const router = createMemoryRouter([{ path: "/warehouse/expired-materials", element: <ExpiredMaterialsPage /> }, { path: "/warehouse/about-to-expire-materials", element: <AboutToExpireMaterialsPage /> }, { path: "/warehouse/rejected-area", element: <RejectedAreaRoute /> }], { initialEntries: [address] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return calls;
}

it("lists batches of every date by default with where they sit and what is left", async () => {
  const calls = open("/warehouse/about-to-expire-materials", ["CanViewAboutToExpireMaterials"]);
  expect(await screen.findByText("Lactose")).toBeTruthy();
  expect(screen.getByText("R1 (S1)")).toBeTruthy();
  expect(screen.getByText("4 kg")).toBeTruthy();
  expect(calls.some((call) => call.includes("materialKind=0") && !call.includes("startDate=") && !call.includes("endDate="))).toBe(true);
  expect(screen.queryByRole("button", { name: "Clear dates" })).toBeNull();
  expect(screen.getByText(/Stock in your department's stores/)).toBeTruthy();
});

it("says when the reader sees every department's stock", async () => {
  open("/warehouse/expired-materials", ["CanViewExpiredMaterials", "CanViewExpiryAcrossDepartments"]);
  expect(await screen.findByText("Lactose")).toBeTruthy();
  expect(screen.getByText(/Stock in every department's stores/)).toBeTruthy();
});

it("combines material code search with dates", async () => {
  const calls = open("/warehouse/about-to-expire-materials?q=RM-2", ["CanViewAboutToExpireMaterials"]);
  await screen.findByText("Lactose");
  expect(calls.some((call) => call.includes("searchQuery=RM-2") && !call.includes("startDate="))).toBe(true);
});

it.each(["expired", "about-to-expire"])("shows every stock-holding department for searched %s raw and packaging batches", async (mode) => {
  const user = userEvent.setup();
  const calls = open(`/warehouse/${mode}-materials?q=RM-2`, ["CanViewExpiredMaterials", "CanViewAboutToExpireMaterials"], [
    { id: "d1", name: "Oral solids" }, { id: "d2", name: "Liquids" },
  ]);
  expect(await screen.findByRole("columnheader", { name: "Department" })).toBeTruthy();
  expect(await screen.findByText("Oral solids")).toBeTruthy();
  expect(screen.getByText("Liquids")).toBeTruthy();
  expect(screen.queryByText("Warehouse")).toBeNull(); // Never substitute the signed-in user's department.
  await user.click(screen.getByRole("button", { name: "Packaging" }));
  await waitFor(() => expect(calls.some((call) => call.includes("searchQuery=RM-2") && call.includes("materialKind=1"))).toBe(true));
  expect(screen.getByText("Oral solids")).toBeTruthy();
  expect(screen.getByText("Liquids")).toBeTruthy();
});

it.each([null, []])("keeps legacy or unlocated stock readable without inventing a department: %j", async (departments) => {
  open("/warehouse/expired-materials?q=RM-2", ["CanViewExpiredMaterials"], departments);
  expect(await screen.findByText("Lactose")).toBeTruthy();
  expect(screen.getByText("Not recorded")).toBeTruthy();
});

it("shows rejected batches with the reason, asking the server for the kind the user may see", async () => {
  const calls = open("/warehouse/rejected-area", ["CanViewRejectedPackagingMaterials"]);
  expect(await screen.findByText("Maize starch")).toBeTruthy();
  expect(screen.getByText("Failed assay")).toBeTruthy();
  expect(screen.getByText("25 kg")).toBeTruthy();
  expect(calls.some((call) => call.startsWith("/api/v1/material/rejects") && call.includes("materialKind=1"))).toBe(true);
});

it.each([false, true])("requests expired shelf disposal only with raw disposal permission: %s", async (allowed) => {
  const permissions = ["CanViewExpiredMaterials", "CanCreateMaterialStockAdjustment",
    allowed ? "CanRequestRawMaterialDisposal" : "CanRequestPackagingMaterialDisposal"];
  const backend = stubBackend({ permissions });
  rememberSession();
  const posts: string[] = [];
  const session = backend.fetcher.getMockImplementation();
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const path = new URL(input.url).pathname;
    if (path === "/api/v1/material/batch/b1") return Response.json({
      id: "b1", batchNumber: "B-1", effectiveExpiryDate: "2020-01-01T00:00:00Z",
      shelves: [{ id: "stock-1", quantity: 4, uoM: { symbol: "kg" }, materialBatch: { material: { kind: 0 } },
        warehouseLocationShelf: { id: "shelf-1", name: "S1" } }],
    });
    if (path === "/api/v1/material-disposals/raw" && input.method === "POST") {
      posts.push(await input.text());
      return Response.json("disposal-1");
    }
    return new Response(null, { status: 404 });
  });
  const router = createMemoryRouter([{ path: "/warehouse/expired-materials/:id", element: <ExpiryDetailPage /> }],
    { initialEntries: ["/warehouse/expired-materials/b1"] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  await screen.findByText("B-1");
  if (allowed) {
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Request disposal" }));
    await user.type(await screen.findByRole("textbox", { name: "Disposal reason" }), "Recorded destruction witness");
    await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Request disposal" }));
    await waitFor(() => expect(posts).toHaveLength(1));
    expect(JSON.parse(posts[0] ?? "{}")).toEqual({ shelfStockId: "stock-1", expectedQuantity: 4, reason: "Recorded destruction witness" });
    expect(screen.getByText("4 kg")).toBeTruthy();
  } else {
    expect(screen.queryByRole("button", { name: "Request disposal" })).toBeNull();
    expect(posts).toHaveLength(0);
  }
});

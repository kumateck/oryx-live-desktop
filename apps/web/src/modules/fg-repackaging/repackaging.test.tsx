// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import { ApiProvider } from "@/shared/api/api-provider";
import { SessionProvider } from "@/shared/auth/session-provider";
import { forgetSession, rememberSession, stubBackend } from "@/test/backend";
import { openMenu } from "@/test/menu";
import { transferTotals } from "../activities/lib/finished-goods";
import { modules } from "../registry";
import { canAccess, routeAccessRule } from "../registry-model";
import { RepackagingPage } from "./components/repackaging-page";
import { repackagingKeys, repackagingPath } from "./lib/repackaging";

HTMLElement.prototype.hasPointerCapture = () => false;
HTMLElement.prototype.setPointerCapture = () => {};
HTMLElement.prototype.releasePointerCapture = () => {};
HTMLElement.prototype.scrollIntoView = () => {};
afterEach(() => { cleanup(); forgetSession(); });

// 20 packs a shipper, 100 tablets a pack: 2 damaged shippers and 1 without a label, of which 1 shipper was sent again.
const record = { id: "r1", code: "RPK-261221-001", source: 0, transferNoteNumber: "FGTN-1", batchManufacturingRecordId: "b1", productionScheduleProductId: "s1", productionActivityId: "a1", productionActivityStepId: "step1",
  batchNumber: "B-1", productName: "Paracetamol", departmentName: "Tablet", productPackingId: "k1", uoMId: "u1", packingStyle: "10 x 10", unitsPerPack: 100, packsPerShipper: 20,
  damagedQuantity: 4000, noLabelQuantity: 2000, resentQuantity: 2000, remainingQuantity: 4000, notes: "Crushed", createdAt: "2026-12-21T10:00:00Z", createdByName: "Ama Store",
  resentNotes: [{ id: "n2", transferNoteNumber: "FGTN-2", quantity: 2000, createdAt: "2026-12-21T12:00:00Z", received: false, returned: false }],
  extraMaterials: [{ id: "m1", materialName: "Shipper carton", quantity: 3, unit: "pcs", status: "Awaiting approval" }] };
/** The same record as a customer's goods sent for rework. */
let returned = false;
const customerRecord = { ...record, source: 2, noLabelQuantity: 0, resentQuantity: 0, exceptionCode: "EX-1", customerName: "Alpha Pharmacy", rework: true, resentNotes: [] };
interface Call { method: string; path: string; search: URLSearchParams; body: object | null }
function open(permissions: string[], departmentType: 0 | 1 = 0) {
  const backend = stubBackend({ permissions, departmentType }); const session = backend.fetcher.getMockImplementation();
  rememberSession(); const calls: Call[] = [];
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const url = new URL(input.url);
    calls.push({ method: input.method, path: url.pathname, search: url.searchParams, body: input.method === "GET" ? null : await input.clone().json() as object });
    if (url.pathname === "/api/v1/finished-goods-repackaging") return Response.json({ data: [returned ? customerRecord : record], pageIndex: 1, pageCount: 1, totalRecordCount: 1 });
    if (input.method !== "GET") return new Response(null, { status: 204 });
    return new Response(null, { status: 404 });
  });
  const router = createMemoryRouter([{ path: repackagingPath, element: <RepackagingPage /> }], { initialEntries: [repackagingPath] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return calls;
}
const writes = (calls: readonly Call[]) => calls.filter((call) => call.method !== "GET");

it("opens only with the repackaging view key", () => {
  const rule = routeAccessRule(modules, repackagingPath) ?? { kind: "all" as const, permissions: ["never"] };
  expect(canAccess(rule, { state: "authenticated", permissions: new Set([repackagingKeys.view]) })).toBe(true);
  expect(canAccess(rule, { state: "authenticated", permissions: new Set(["CanViewFgtn", repackagingKeys.resend]) })).toBe(false);
});

it("resends only what is left, on a transfer note linked to the record", async () => {
  const calls = open(["CanViewPlannedProducts", repackagingKeys.view, repackagingKeys.resend]);
  await screen.findByText("Paracetamol");
  // Production sees its own department's records, so there are no division tabs.
  expect(screen.queryByRole("tab", { name: "Non-Beta" })).toBeNull();
  await openMenu("Actions for RPK-261221-001");
  await userEvent.click(await screen.findByRole("menuitem", { name: "Resend FGTN" }));
  const dialog = within(await screen.findByRole("dialog"));
  const shippers = await dialog.findByRole("spinbutton", { name: /Shippers to send/ });
  expect(shippers).toHaveProperty("value", "2");
  await userEvent.clear(shippers); await userEvent.type(shippers, "3");
  await userEvent.click(dialog.getByRole("button", { name: "Send to store" }));
  expect(await dialog.findByText(/Send only the repackaged items/)).toBeTruthy();
  expect(writes(calls)).toEqual([]);
  await userEvent.clear(shippers); await userEvent.type(shippers, "2");
  await userEvent.click(dialog.getByRole("button", { name: "Send to store" }));
  await waitFor(() => expect(writes(calls)).toHaveLength(1));
  expect(writes(calls)[0]).toMatchObject({ path: "/api/v1/production-schedule/finished-goods-transfer-note",
    body: { repackagingId: "r1", batchManufacturingRecordId: "b1", productPackingId: "k1", totalQuantity: 4000, isPartial: false } });
}, 20_000);

it("links extra material to the record, and offers neither task without its key", async () => {
  open(["CanViewPlannedProducts", repackagingKeys.view, repackagingKeys.extraMaterial]);
  await screen.findByText("Paracetamol");
  await openMenu("Actions for RPK-261221-001");
  expect((await screen.findByRole("menuitem", { name: "Request extra material" })).getAttribute("href")).toBe("/production/activities/a1/extra-material?repackaging=r1");
  expect(screen.queryByRole("menuitem", { name: "Resend FGTN" })).toBeNull();
  await userEvent.click(screen.getByRole("menuitem", { name: "View Details" }));
  const dialog = within(await screen.findByRole("dialog"));
  for (const text of ["FGTN-2", "Waiting to be received", "Shipper carton", "Awaiting approval"]) expect(dialog.getByText(text)).toBeTruthy();
});

it("shows the store both divisions and none of production's tasks", async () => {
  open([repackagingKeys.view, repackagingKeys.resend, repackagingKeys.extraMaterial, "CanViewPlannedProducts"], 1);
  expect(await screen.findByRole("tab", { name: "Non-Beta" })).toBeTruthy();
  await screen.findByText("Paracetamol");
  await openMenu("Actions for RPK-261221-001");
  expect((await screen.findAllByRole("menuitem")).map((item) => item.textContent)).toEqual(["View Details"]);
});

it("leaves returned and repackaged transfers out of what a batch has already sent", () => {
  expect(transferTotals(100, [{ quantity: 60 }, { quantity: 40, counted: false }])).toEqual({ packed: 100, transferred: 60, remaining: 40 });
});

it("finishes a customer's returned goods instead of sending them on a transfer note", async () => {
  returned = true;
  try {
    const calls = open([repackagingKeys.view, repackagingKeys.finish, repackagingKeys.resend]);
    expect(await screen.findByText(/Returned by Alpha Pharmacy · EX-1 · Rework/)).toBeTruthy();
    await openMenu("Actions for RPK-261221-001");
    expect(screen.queryByRole("menuitem", { name: "Resend FGTN" })).toBeNull();
    await userEvent.click(await screen.findByRole("menuitem", { name: "Finish rework" }));
    const dialog = within(await screen.findByRole("dialog"));
    const packs = await dialog.findByRole("spinbutton", { name: /Packs ready to go back/ });
    expect(packs).toHaveProperty("value", "40");
    await userEvent.clear(packs); await userEvent.type(packs, "38");
    await userEvent.click(dialog.getByRole("button", { name: "Finish" }));
    expect(await dialog.findByText("Say why some packs could not be recovered")).toBeTruthy();
    expect(writes(calls)).toEqual([]);
    await userEvent.type(dialog.getByRole("textbox", { name: /Why the rest/ }), "2 packs torn");
    await userEvent.click(dialog.getByRole("button", { name: "Finish" }));
    await waitFor(() => expect(writes(calls)).toHaveLength(1));
    expect(writes(calls)[0]).toMatchObject({ method: "PUT", path: "/api/v1/finished-goods-repackaging/r1/complete", body: { repackedPacks: 38, notes: "2 packs torn" } });
    cleanup();
    open([repackagingKeys.view, repackagingKeys.resend]);
    await screen.findByText("Paracetamol");
    await openMenu("Actions for RPK-261221-001");
    expect((await screen.findAllByRole("menuitem")).map((item) => item.textContent)).toEqual(["View Details"]);
  } finally { returned = false; }
}, 20_000);

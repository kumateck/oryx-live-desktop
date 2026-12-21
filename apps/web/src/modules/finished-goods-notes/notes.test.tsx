// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import TransferNotesRoute from "../../pages/(workspace)/warehouse/finished-goods-transfer-notes/page";
import TransferNoteRoute from "../../pages/(workspace)/warehouse/finished-goods-transfer-notes/[id]/page";
import { ApiProvider } from "../../shared/api/api-provider";
import { SessionProvider } from "../../shared/auth/session-provider";
import { fgLayout } from "../../shared/packing/fg-quantity";
import { forgetSession, rememberSession, stubBackend } from "../../test/backend";
import { openMenu } from "../../test/menu";
import { receiptBody, receiptSchema } from "./lib/receipt";

HTMLElement.prototype.hasPointerCapture = () => false;
HTMLElement.prototype.setPointerCapture = () => {};
HTMLElement.prototype.releasePointerCapture = () => {};
HTMLElement.prototype.scrollIntoView = () => {};
afterEach(() => { cleanup(); forgetSession(); });

// Dicnac: 80 boxes per shipper, a box holds 20 strips of 10 tablets, so one box is 200 tablets.
const dicnac = fgLayout({ packPerShipper: 80, basePackingUoM: { name: "Tablet" }, packingLists: [{ uom: { name: "Shipper" }, quantity: 80, order: 1 }, { uom: { name: "Box" }, quantity: 20, order: 2 }, { uom: { name: "Strip" }, quantity: 10, order: 3 }] });
const sent = { total: 50_000, layout: dicnac }; // 250 boxes

it("checks the receipt in packs: no more than was sent, set-aside within the count, notes for any discrepancy", () => {
  const approve = receiptSchema(sent, "approve");
  expect(approve.safeParse({ physical: 250, quarantined: 0, damaged: 0, rejected: 0, notes: "" }).success).toBe(true);
  expect(approve.safeParse({ physical: 251, quarantined: 0, damaged: 0, rejected: 0, notes: "x" }).error?.issues[0]?.message).toBe("That is more than was sent (250 packs)");
  expect(approve.safeParse({ physical: 10, quarantined: 5, damaged: 5, rejected: 1, notes: "x" }).error?.issues[0]?.message).toContain("cannot be more than the physical count");
  expect(approve.safeParse({ physical: 240, quarantined: 0, damaged: 0, rejected: 0, notes: " " }).error?.issues[0]?.message).toBe("Explain the shortage, quarantine, damage or rejection");
  expect(approve.safeParse({ physical: 1.5, quarantined: 0, damaged: 0, rejected: 0, notes: "x" }).error?.issues[0]?.message).toContain("whole packs");
  expect(receiptSchema(sent, "adjust").safeParse({ physical: 250, quarantined: 0, damaged: 0, rejected: 0, notes: "" }).error?.issues[0]?.message).toBe("Explain the adjustment");
  const incomplete = fgLayout({ packPerShipper: 80, packingLists: [{ uom: { name: "Shipper" }, quantity: 7, order: 1 }] });
  expect(receiptSchema({ total: 100, layout: incomplete }, "approve").safeParse({ physical: 1, quarantined: 0, damaged: 0, rejected: 0, notes: "" }).error?.issues[0]?.message).toContain("does not say how many units fill a pack");
});

it("sends the receipt in base units, with saleable stock as the count less what was set aside", () => {
  expect(receiptBody(sent, { physical: 240, quarantined: 5, damaged: 2, rejected: 1, notes: " DR-1 " }))
    .toEqual({ physicalCount: 48_000, quarantined: 1_000, damaged: 400, rejected: 200, quantityReceived: 46_400, notes: "DR-1" });
  // Counting every pack sent records exactly what was sent, including a part pack.
  expect(receiptBody({ total: 50_010, layout: dicnac }, { physical: 251, quarantined: 0, damaged: 0, rejected: 0, notes: "" })?.physicalCount).toBe(50_010);
});

const pending = { id: "n1", isApproved: false, totalQuantity: 250, quantityPerPack: 1, departmentName: "Tablet", productPacking: { id: "k1", name: "10 x 10", packPerShipper: 100 },
  batchManufacturingRecord: { batchNumber: "B-1", manufacturingDate: "2026-01-15T00:00:00Z", expiryDate: "2028-01-31T00:00:00Z", productionScheduleProduct: { product: { id: "p1", name: "Dicnac 100", code: "FP-1" } } } };
const received = { ...pending, isApproved: true, physicalCount: 240, quantityReceived: 235, quarantinedAtReceipt: 5, receivedByName: "Ama Store", notes: "Short by 10, DR-1" };
interface Call { method: string; path: string; search: URLSearchParams; body?: unknown }

function open(address: string, permissions: string[], shown: object = pending) {
  const backend = stubBackend({ permissions });
  rememberSession();
  const calls: Call[] = [];
  const session = backend.fetcher.getMockImplementation();
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const url = new URL(input.url);
    calls.push({ method: input.method, path: url.pathname, search: url.searchParams, ...(input.method !== "GET" ? { body: await input.clone().json().catch(() => null) } : {}) });
    if (url.pathname === "/api/v1/production-schedule/finished-goods-transfer-note") return Response.json({ data: [shown], pageIndex: 1, pageCount: 1, totalRecordCount: 1 });
    if (url.pathname === "/api/v1/production-schedule/finished-goods-transfer-note/n1") return Response.json(shown);
    if (input.method === "PUT") return new Response(null, { status: 204 });
    return new Response(null, { status: 404 });
  });
  const router = createMemoryRouter([{ path: "/warehouse/finished-goods-transfer-notes", element: <TransferNotesRoute /> },
    { path: "/warehouse/finished-goods-transfer-notes/:id", element: <TransferNoteRoute /> }], { initialEntries: [address] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return calls;
}
const lists = (calls: Call[]) => calls.filter((call) => call.path === "/api/v1/production-schedule/finished-goods-transfer-note");
const writes = (calls: Call[]) => calls.filter((call) => call.method !== "GET");

it("lists transfers by division and status with the founder's columns", async () => {
  const calls = open("/warehouse/finished-goods-transfer-notes", ["CanViewFgtn"]);
  expect(await screen.findByText("Dicnac 100")).toBeTruthy();
  for (const header of ["Department", "Product", "Mfg & Exp Date", "Pack Size", "Transferred", "Received", "Quar / Dmg / Rej", "Rec. By"])
    expect(screen.getByRole("columnheader", { name: new RegExp(header.replace(/[&/]/g, ".")) })).toBeTruthy();
  for (const header of ["Batch Number", "Pack per Shipper"]) expect(screen.queryByRole("columnheader", { name: header })).toBeNull();
  for (const line of ["Batch B-1", "10 x 10", "100 per shipper", "250 packs", "2 shippers", "50 loose"]) expect(screen.getByText(line)).toBeTruthy();
  expect(screen.getByText("Batch B-1").parentElement?.textContent).toBe("FP-1 · Batch B-1");
  expect(lists(calls).at(-1)?.search.get("division")).toBe("0");
  expect(lists(calls).at(-1)?.search.get("onlyApproved")).toBe("false");
  fireEvent.click(screen.getByRole("button", { name: "Approved" }));
  await waitFor(() => expect(lists(calls).at(-1)?.search.get("onlyApproved")).toBe("true"));
  fireEvent.click(screen.getByRole("tab", { name: "Non-Beta" }));
  await waitFor(() => expect(lists(calls).at(-1)?.search.get("division")).toBe("1"));
});

it("shows what was received and set aside on an approved transfer, and a dash while it is pending", async () => {
  open("/warehouse/finished-goods-transfer-notes?status=approved", ["CanViewFgtn"], { ...received, damagedAtReceipt: 2, rejectedAtReceipt: 1 });
  for (const text of ["5/2/1", "235 packs", "35 loose", "Ama Store"]) expect(await screen.findByText(text)).toBeTruthy();
  cleanup();
  open("/warehouse/finished-goods-transfer-notes", ["CanViewFgtn"]);
  expect(await screen.findByText("Pending", { selector: "span" })).toBeTruthy();
  expect(screen.queryByText("0/0/0")).toBeNull();
});

it("does not offer Approve without CanApproveFgtn, nor Adjust without CanAdjustFgtnReceipt", async () => {
  const calls = open("/warehouse/finished-goods-transfer-notes", ["CanViewFgtn", "CanAdjustFgtnReceipt"]);
  await openMenu("Actions for batch B-1");
  expect(screen.queryByRole("menuitem", { name: "Approve" })).toBeNull();
  expect(screen.getByRole("menuitem", { name: "Print" })).toBeTruthy();
  cleanup();
  open("/warehouse/finished-goods-transfer-notes/n1", ["CanViewFgtn", "CanApproveFgtn"], received);
  expect(await screen.findByText("Short by 10, DR-1")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Adjust" })).toBeNull();
  expect(screen.queryByRole("button", { name: "Approve" })).toBeNull();
  expect(writes(calls)).toEqual([]);
});

it("confirms receipt with the count and what was set aside, as the approval", async () => {
  const user = userEvent.setup();
  const calls = open("/warehouse/finished-goods-transfer-notes", ["CanViewFgtn", "CanApproveFgtn"]);
  await openMenu("Actions for batch B-1");
  await user.click(await screen.findByRole("menuitem", { name: "Approve" }));
  const dialog = await screen.findByRole("dialog");
  expect(within(dialog).getAllByText("250 packs").length).toBeGreaterThan(0);
  expect(within(dialog).getByText("Tablet")).toBeTruthy();
  const physical = await within(dialog).findByRole("spinbutton", { name: /Physical Count/ });
  await user.clear(physical);
  await user.type(physical, "240");
  const quarantine = within(dialog).getByRole("spinbutton", { name: /Quarantine/ });
  await user.clear(quarantine);
  await user.type(quarantine, "5");
  await user.click(within(dialog).getByRole("button", { name: "Confirm Receipt" }));
  expect(await within(dialog).findByText("Explain the shortage, quarantine, damage or rejection")).toBeTruthy();
  expect(writes(calls)).toEqual([]);
  await user.type(within(dialog).getByRole("textbox", { name: /Receipt \/ Discrepancy Notes/ }), "Short by 10, DR-1");
  await user.click(within(dialog).getByRole("button", { name: "Confirm Receipt" }));
  await waitFor(() => expect(writes(calls)).toEqual([{ method: "PUT", path: "/api/v1/production-schedule/finished-goods-transfer-note/n1/approve", search: expect.anything(),
    body: { physicalCount: 240, quarantined: 5, damaged: 0, rejected: 0, quantityReceived: 235, notes: "Short by 10, DR-1" } }]));
}, 20_000);

it("adjusts a received transfer against the figures the user saw", async () => {
  const user = userEvent.setup();
  const calls = open("/warehouse/finished-goods-transfer-notes/n1", ["CanViewFgtn", "CanAdjustFgtnReceipt"], received);
  await user.click(await screen.findByRole("button", { name: "Adjust" }));
  const dialog = await screen.findByRole("dialog");
  expect(await within(dialog).findByRole("spinbutton", { name: /Physical Count/ })).toHaveProperty("value", "240");
  const damaged = within(dialog).getByRole("spinbutton", { name: /Damaged/ });
  await user.clear(damaged);
  await user.type(damaged, "2");
  await user.type(within(dialog).getByRole("textbox", { name: /Receipt \/ Discrepancy Notes/ }), "Two crushed boxes found");
  await user.click(within(dialog).getByRole("button", { name: "Confirm Receipt" }));
  await waitFor(() => expect(writes(calls)).toEqual([{ method: "PUT", path: "/api/v1/production-schedule/finished-goods-transfer-note/n1/receipt", search: expect.anything(),
    body: { physicalCount: 240, quarantined: 5, damaged: 2, rejected: 0, quantityReceived: 233, notes: "Two crushed boxes found", seenQuantityReceived: 235, seenQuarantined: 5 } }]));
}, 20_000);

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
import { receiptBody, receiptLines, receiptSchema } from "./lib/receipt";

HTMLElement.prototype.hasPointerCapture = () => false;
HTMLElement.prototype.setPointerCapture = () => {};
HTMLElement.prototype.releasePointerCapture = () => {};
HTMLElement.prototype.scrollIntoView = () => {};
afterEach(() => { cleanup(); forgetSession(); });

// Dicnac: 80 boxes per shipper, a box holds 20 strips of 10 tablets, so one box is 200 tablets.
const dicnac = fgLayout({ packPerShipper: 80, basePackingUoM: { name: "Tablet" }, packingLists: [{ uom: { name: "Shipper" }, quantity: 80, order: 1 }, { uom: { name: "Box" }, quantity: 20, order: 2 }, { uom: { name: "Strip" }, quantity: 10, order: 3 }] });
const sent = { total: 50_000, layout: dicnac }; // 250 boxes

const none = { physical: 250, damaged: 0, noLabel: 0, quarantined: 0, rejected: 0, notes: "" };

it("checks the receipt: no more than was sent, what goes back within the count, notes for any discrepancy", () => {
  const approve = receiptSchema(sent, "approve");
  const problem = (values: Partial<typeof none>, mode: "approve" | "adjust" = "approve") => receiptSchema(sent, mode).safeParse({ ...none, ...values }).error?.issues[0]?.message;
  expect(approve.safeParse(none).success).toBe(true);
  expect(problem({ physical: 251, notes: "x" })).toBe("That is more than was sent (250 packs)");
  // Two shippers of 80 boxes are 160 packs, more than the 100 counted.
  expect(problem({ physical: 100, damaged: 1, noLabel: 1, notes: "x" })).toContain("cannot be more than the physical count");
  expect(problem({ physical: 240, notes: " " })).toBe("Explain the shortage, damage or missing labels");
  expect(problem({ noLabel: 1 })).toBe("Explain the shortage, damage or missing labels");
  expect(problem({ physical: 1.5, notes: "x" })).toContain("whole packs");
  expect(problem({ damaged: 0.51, notes: "x" })).toContain("shippers that make whole packs");
  expect(problem({}, "adjust")).toBe("Explain the adjustment");
  const incomplete = fgLayout({ packPerShipper: 80, packingLists: [{ uom: { name: "Shipper" }, quantity: 7, order: 1 }] });
  expect(receiptSchema({ total: 100, layout: incomplete }, "approve").safeParse({ ...none, physical: 1 }).error?.issues[0]?.message).toContain("does not say how many units fill a pack");
});

it("sends the receipt in base units, with saleable stock as the count less the damaged and unlabelled shippers", () => {
  // One damaged shipper is 80 boxes of 200 tablets; half an unlabelled one is 40 boxes.
  expect(receiptBody(sent, { ...none, physical: 240, damaged: 1, noLabel: 0.5, notes: " DR-1 " }))
    .toEqual({ physicalCount: 48_000, damaged: 16_000, noLabel: 8_000, quarantined: 0, rejected: 0, quantityReceived: 24_000, notes: "DR-1" });
  // Counting every pack sent records exactly what was sent, including a part pack.
  expect(receiptBody({ total: 50_010, layout: dicnac }, { ...none, physical: 251 })?.physicalCount).toBe(50_010);
});

it("breaks the receipt down into shippers and loose packs, with damaged and unlabelled shippers taken off the count", () => {
  const { notes: _notes, ...counts } = none;
  const rows = receiptLines(sent, { ...counts, physical: 240, damaged: 1, noLabel: 0.5 }).map((line) => [line.label, line.split?.shippers, line.split?.loose, line.packs]);
  expect(rows).toEqual([["Not received", 0, 10, 10], ["Physical count", 3, 0, 240], ["Damaged", 1, 0, 80], ["No label", 0, 40, 40], ["Quarantine", 0, 0, 0], ["Rejected", 0, 0, 0], ["Goes into stock", 1, 40, 120]]);
  // An empty field counts as none, and taking off more than was counted is shown as it is.
  expect(receiptLines(sent, { ...counts, damaged: Number.NaN }).at(-1)).toMatchObject({ packs: 250 });
  expect(receiptLines(sent, { ...counts, physical: 40, damaged: 1 }).at(-1)).toMatchObject({ packs: -40, split: null });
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
    if (url.pathname === "/api/v1/department") return Response.json({ data: [{ id: "d-tablet", name: "Tablet", division: 1 }, { id: "d-beta", name: "Beta", division: 0 }, { id: "d-syrup", name: "Syrup", division: 1 }] });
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
  for (const header of ["Department", "Product", "Mfg & Exp Date", "Pack Size", "Transferred", "Received", "Dmg / No Label", "Rec. By"])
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

it("shows the damaged and unlabelled shippers of an approved transfer, and neither while it is pending", async () => {
  open("/warehouse/finished-goods-transfer-notes?status=approved", ["CanViewFgtn"], { ...received, damagedAtReceipt: 100, noLabelAtReceipt: 50 });
  for (const text of ["1 / 0.5", "235 packs", "35 loose", "Ama Store"]) expect(await screen.findByText(text)).toBeTruthy();
  cleanup();
  open("/warehouse/finished-goods-transfer-notes", ["CanViewFgtn"]);
  expect(await screen.findByText("Pending", { selector: "span" })).toBeTruthy();
  expect(screen.queryByText("0 / 0")).toBeNull();
});

it("filters the Non-Beta tab by one of its departments, and offers no department filter on Beta", async () => {
  const calls = open("/warehouse/finished-goods-transfer-notes?division=non-beta", ["CanViewFgtn"]);
  await screen.findByText("Dicnac 100");
  await userEvent.click(await screen.findByRole("combobox", { name: "Department" }));
  expect((await screen.findAllByRole("option")).map((item) => item.textContent)).toEqual(["All departments", "Syrup", "Tablet"]);
  await userEvent.click(screen.getByRole("option", { name: "Syrup" }));
  await waitFor(() => expect(lists(calls).at(-1)?.search.get("productDepartmentId")).toBe("d-syrup"));
  fireEvent.click(screen.getByRole("tab", { name: "Beta" }));
  await waitFor(() => expect(lists(calls).at(-1)?.search.get("division")).toBe("0"));
  expect(lists(calls).at(-1)?.search.get("productDepartmentId")).toBeNull();
  expect(screen.queryByRole("combobox", { name: "Department" })).toBeNull();
}, 20_000);

it("returns a whole transfer sent by mistake with a reason, only before receipt and with CanReturnFgtn", async () => {
  const user = userEvent.setup();
  const calls = open("/warehouse/finished-goods-transfer-notes", ["CanViewFgtn", "CanReturnFgtn"]);
  await openMenu("Actions for batch B-1");
  await user.click(await screen.findByRole("menuitem", { name: "Return to department" }));
  const dialog = await screen.findByRole("dialog");
  expect(within(dialog).getByRole("button", { name: "Return to department" })).toHaveProperty("disabled", true);
  await user.type(within(dialog).getByRole("textbox", { name: /Reason/ }), "Wrong batch sent");
  await user.click(within(dialog).getByRole("button", { name: "Return to department" }));
  await waitFor(() => expect(writes(calls)).toEqual([{ method: "PUT", path: "/api/v1/production-schedule/finished-goods-transfer-note/n1/return", search: expect.anything(), body: { reason: "Wrong batch sent" } }]));
  cleanup();
  open("/warehouse/finished-goods-transfer-notes", ["CanViewFgtn", "CanApproveFgtn"]);
  await openMenu("Actions for batch B-1");
  expect(screen.queryByRole("menuitem", { name: "Return to department" })).toBeNull();
  cleanup();
  open("/warehouse/finished-goods-transfer-notes?status=approved", ["CanViewFgtn", "CanReturnFgtn"], received);
  await openMenu("Actions for batch B-1");
  expect(screen.queryByRole("menuitem", { name: "Return to department" })).toBeNull();
}, 20_000);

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
  // The store no longer quarantines or rejects; damaged and unlabelled shippers go back to the department.
  expect(within(dialog).queryByRole("spinbutton", { name: /Quarantine|Rejected/ })).toBeNull();
  const damaged = within(dialog).getByRole("spinbutton", { name: /Damaged/ });
  await user.clear(damaged);
  await user.type(damaged, "1");
  // The transfer and each input show their own shippers, loose packs and total packs, and the sum shows what is taken off.
  expect(within(dialog).getByText("2 shippers · 50 loose")).toBeTruthy();
  expect(within(dialog).getByText("2 shippers · 40 loose · 240 packs")).toBeTruthy();
  expect(within(dialog).getByText("1 shipper · 0 loose · 100 packs")).toBeTruthy();
  expect(within(dialog).getByText("0 shippers · 0 loose · 0 packs")).toBeTruthy();
  const stock = within(dialog).getByRole("region", { name: "Goes into stock" });
  expect(stock.textContent).toContain("1 shipper · 40 loose · 140 packs");
  expect(stock.textContent).toContain("240 counted − 100 damaged = 140 packs");
  await user.click(within(dialog).getByRole("button", { name: "Confirm Receipt" }));
  expect(await within(dialog).findByText("Explain the shortage, damage or missing labels")).toBeTruthy();
  expect(writes(calls)).toEqual([]);
  await user.type(within(dialog).getByRole("textbox", { name: /Receipt \/ Discrepancy Notes/ }), "Short by 10, DR-1");
  await user.click(within(dialog).getByRole("button", { name: "Confirm Receipt" }));
  await waitFor(() => expect(writes(calls)).toEqual([{ method: "PUT", path: "/api/v1/production-schedule/finished-goods-transfer-note/n1/approve", search: expect.anything(),
    body: { physicalCount: 240, damaged: 100, noLabel: 0, quantityReceived: 140, notes: "Short by 10, DR-1" } }]));
}, 20_000);

it("adjusts a received transfer against the figures the user saw", async () => {
  const user = userEvent.setup();
  const calls = open("/warehouse/finished-goods-transfer-notes/n1", ["CanViewFgtn", "CanAdjustFgtnReceipt"], received);
  await user.click(await screen.findByRole("button", { name: "Adjust" }));
  const dialog = await screen.findByRole("dialog");
  expect(await within(dialog).findByRole("spinbutton", { name: /Physical Count/ })).toHaveProperty("value", "240");
  const damaged = within(dialog).getByRole("spinbutton", { name: /Damaged/ });
  await user.clear(damaged);
  await user.type(damaged, "0.02");
  expect(within(dialog).getByRole("region", { name: "Goes into stock" }).textContent).toContain("240 counted − 2 damaged − 5 quarantine = 233 packs");
  await user.type(within(dialog).getByRole("textbox", { name: /Receipt \/ Discrepancy Notes/ }), "Two crushed boxes found");
  await user.click(within(dialog).getByRole("button", { name: "Confirm Receipt" }));
  await waitFor(() => expect(writes(calls)).toEqual([{ method: "PUT", path: "/api/v1/production-schedule/finished-goods-transfer-note/n1/receipt", search: expect.anything(),
    body: { physicalCount: 240, damaged: 2, noLabel: 0, quarantined: 5, rejected: 0, quantityReceived: 233, notes: "Two crushed boxes found", seenQuantityReceived: 235, seenQuarantined: 5 } }]));
}, 20_000);

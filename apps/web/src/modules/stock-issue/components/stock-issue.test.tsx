// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import IssueStockRequisitionPage from "../../../pages/(workspace)/warehouse/stock-requisition/[id]/page";
import StockRequisitionsPage from "../../../pages/(workspace)/warehouse/stock-requisition/page";
import { BatchBreakdown } from "./batch-breakdown";
import { ApiProvider } from "../../../shared/api/api-provider";
import { SessionProvider } from "../../../shared/auth/session-provider";
import { forgetSession, rememberSession, stubBackend } from "../../../test/backend";
import { alternativesSchema, expiresEarlier, shelfRecordsSchema, swapRequestFor, swapSuggestions } from "../lib/alternative-batches";
import { batchNumber, expiredOrDue, issueBlock, shortfall } from "../lib/stock-issue";

afterEach(() => { cleanup(); forgetSession(); });

it("reads batch numbers, expiry and what stops an issue", () => {
  expect([batchNumber("B-12"), batchNumber("1.2345E+5"), batchNumber("12E-2"), batchNumber("N/A"), batchNumber(null)]).toEqual(["B-12", "123450", "0.12", "–", "–"]);
  const today = new Date(2026, 9, 2);
  expect([expiredOrDue("2026-10-02T00:00:00", today), expiredOrDue("2026-10-01T00:00:00", today), expiredOrDue("2026-10-03T00:00:00", today), expiredOrDue(null, today), expiredOrDue("0001-01-01T00:00:00", today)]).toEqual([true, true, false, false, false]);
  const line = (quantity: number, batches: { quantity: number; expires: string | null }[]) => ({ quantity, batches });
  expect([shortfall(line(100, [{ quantity: 60, expires: null }, { quantity: 40, expires: null }])), shortfall(line(100, [{ quantity: 60, expires: null }]))]).toEqual([0, 40]);
  const good = line(100, [{ quantity: 100, expires: "2027-01-01T00:00:00" }]);
  expect(issueBlock({ approved: false, status: 0, items: [good] }, today)).toContain("waiting for approval");
  expect(issueBlock({ approved: true, status: 3, items: [good] }, today)).toContain("already been issued");
  expect(issueBlock({ approved: true, status: 1, items: [] }, today)).toContain("no materials");
  expect(issueBlock({ approved: true, status: 1, items: [line(5, [{ quantity: 5, expires: "2026-10-02T00:00:00" }])] }, today)).toContain("expired or expires today");
  expect(issueBlock({ approved: true, status: 1, items: [good, line(5, [])] }, today)).toContain("No stock is set aside");
  expect(issueBlock({ approved: true, status: 1, items: [good] }, today)).toBeNull();
});

it("labels an issued batch with no batch number", () => {
  render(<BatchBreakdown line={{ unit: "kg", batches: [{ key: "missing-number", number: null, quantity: 5, expires: null, returned: false }] }} />);
  expect(screen.getByText("No batch")).toBeTruthy();
});

it("shows each batch in its own unit and how the requested liquid became that unit", () => {
  // Vanilla Liquid: 652.1739 ml asked, set aside in mg. Labelled in ml, 744,684 mg read as 744.684 L.
  const lot = (key: string, quantity: number) => ({ key, number: key, quantity, unit: "mg", expires: "2028-02-28T00:00:00Z", returned: false });
  render(<BatchBreakdown line={{ quantity: 750_000 / 1_150, unit: "ml", density: 1.15, batches: [lot("0701202208", 750), lot("R-03503308", 744_684), lot("R-03510077", 4_566)] }} />);
  expect(screen.getByText("744.684 g")).toBeTruthy();
  expect(screen.getByText("750 mg")).toBeTruthy();
  expect(screen.getByText("750 g")).toBeTruthy();
  expect(screen.getByText("Requested 652.1739 ml at a density of 1.15 g/mL = 750 g")).toBeTruthy();
  expect(screen.queryByText(/ L$/)).toBeNull();
});

const requisition = (id: string, extra: object = {}) => ({ id, code: id.toUpperCase(), status: 1, approved: true, createdAt: "2026-10-01T09:00:00Z", requestedBy: { firstName: "Ama", lastName: "Owusu" }, department: { name: "Production" },
  productionScheduleProduct: { batchNumber: "T081K004", product: { name: "Paracetamol syrup", code: "FP-1" }, productionSchedule: { code: "PS026" } },
  items: [{ id: "l1", quantity: 50_000_000, material: { name: "Maize starch", code: "RM-1", kind: 0 }, uoM: { symbol: "mg" },
    batches: [{ quantityToTake: 30_000_000, batch: { id: "b1", batchNumber: "B-1", arNumber: "QCD/RM/26/314", expiryDate: "2099-01-01T00:00:00Z" } }, { quantityToTake: 20_000_000, batch: { id: "b2", batchNumber: "B-2", expiryDate: "2099-06-01T00:00:00Z", isReturn: true } }] }], ...extra });
interface Call { method: string; path: string; body?: unknown; search?: string }
function open(address: string, permissions: string[], record: object = requisition("sr-1"), extra: (path: string, method: string) => Response | null = () => null) {
  const backend = stubBackend({ permissions });
  rememberSession();
  const calls: Call[] = [];
  const session = backend.fetcher.getMockImplementation();
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const path = new URL(input.url).pathname;
    calls.push({ method: input.method, path, ...(input.method === "POST" && path.endsWith("/swap") || input.method === "PUT" ? { body: await input.clone().json() } : {}),
      ...(path.startsWith("/api/v1/stock-issue/") ? { search: new URL(input.url).search } : {}) });
    const other = extra(path, input.method);
    if (other) return other;
    if (path.startsWith("/api/v1/stock-issue/")) return Response.json({ requisitions: { data: [requisition("sr-1"), requisition("sr-2", { approved: false, status: 0 })], pageIndex: 1, pageCount: 1, totalRecordCount: 2 }, products: [{ id: "p-1", code: "NL-001", name: "Paracetamol syrup" }, { id: "p-2", code: "NL-021", name: "X’feron" }] });
    if (path === "/api/v1/requisition/sr-1") return Response.json(record);
    if (path === "/api/v1/requisition/issue-stock-requisition/sr-1") return new Response(null, { status: 204 });
    return new Response(null, { status: 404 });
  });
  const router = createMemoryRouter([{ path: "/warehouse/stock-requisition", element: <StockRequisitionsPage /> }, { path: "/warehouse/stock-requisition/:id", element: <IssueStockRequisitionPage /> }], { initialEntries: [address] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return { calls, router };
}
const writes = (calls: readonly Call[]) => calls.filter((call) => call.method !== "GET").map(({ method, path }) => ({ method, path }));

it("lists the store's requisitions with where each stands", async () => {
  open("/warehouse/stock-requisition", ["CanViewRawMaterialRequisitions"]);
  expect(await screen.findByText("SR-1")).toBeTruthy();
  expect(screen.getByText("Ready to issue")).toBeTruthy();
  expect(screen.getByText("Awaiting approval")).toBeTruthy();
});

it("separates requisitions awaiting issue from issued ones, awaiting first", async () => {
  const user = userEvent.setup();
  const { calls } = open("/warehouse/stock-requisition", ["CanViewRawMaterialRequisitions"]);
  expect(await screen.findByText("SR-1")).toBeTruthy();
  const listed = () => calls.filter((call) => call.path.startsWith("/api/v1/stock-issue/")).map((call) => new URLSearchParams(call.search).get("issued"));
  const status = within(screen.getByRole("group", { name: "Requisition status" }));
  expect(status.getByRole("button", { name: "Awaiting issue" }).getAttribute("aria-pressed")).toBe("true");
  expect(listed().at(-1)).toBe("false");
  await user.click(status.getByRole("button", { name: "Issued" }));
  await waitFor(() => expect(listed().at(-1)).toBe("true"));
  await user.click(status.getByRole("button", { name: "All" }));
  await waitFor(() => expect(listed().at(-1)).toBeNull());
});

it("issues only after a confirmation, and only to someone who may issue that kind", async () => {
  const user = userEvent.setup();
  open("/warehouse/stock-requisition/sr-1", ["CanViewRawMaterialRequisitions"]);
  expect(await screen.findByText("B-1")).toBeTruthy();
  expect(screen.getByText("Returned stock")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Issue stock" })).toBeNull();
  cleanup();
  open("/warehouse/stock-requisition/sr-1", ["CanIssuePackagingMaterialRequisitions"]);
  // A raw material requisition is not opened with the packaging permission.
  await waitFor(() => expect(screen.queryByText("B-1")).toBeNull());
  expect(screen.queryByRole("button", { name: "Issue stock" })).toBeNull();
  cleanup();
  const { calls, router } = open("/warehouse/stock-requisition/sr-1", ["CanViewRawMaterialRequisitions", "CanIssueRawMaterialRequisitions"]);
  await user.click(await screen.findByRole("button", { name: "Issue stock" }));
  expect(writes(calls)).toEqual([]);
  await user.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Issue stock" }));
  await waitFor(() => expect(writes(calls)).toEqual([{ method: "POST", path: "/api/v1/requisition/issue-stock-requisition/sr-1" }]));
  await waitFor(() => expect(router.state.location.pathname).toBe("/warehouse/stock-requisition"));
}, 20_000);

it("allows an expired original date when the server confirms an active retest extension", async () => {
  open("/warehouse/stock-requisition/sr-1", ["CanViewRawMaterialRequisitions", "CanIssueRawMaterialRequisitions"], requisition("sr-1", {
    items: [{ id: "l1", quantity: 5, material: { name: "Lactose", kind: 0 }, uoM: { symbol: "kg" },
      batches: [{ quantityToTake: 5, batch: { id: "b1", batchNumber: "EXT-1", expiryDate: "2020-01-01T00:00:00Z", effectiveExpiryDate: "2099-01-01T00:00:00Z" } }] }],
  }));
  expect(await screen.findByRole("button", { name: "Issue stock" })).toBeTruthy();
  expect(screen.queryByText(/has expired or expires today/)).toBeNull();
});

it("will not issue from an expired batch, or before approval", async () => {
  const expired = requisition("sr-1", { items: [{ id: "l1", quantity: 5, material: { name: "Lactose", kind: 0 }, uoM: { symbol: "kg" }, batches: [{ quantityToTake: 5, batch: { id: "b1", batchNumber: "OLD-1", expiryDate: "2020-01-01T00:00:00Z" } }] }] });
  open("/warehouse/stock-requisition/sr-1", ["CanIssueRawMaterialRequisitions"], expired);
  expect(await screen.findByText(/has expired or expires today/)).toBeTruthy();
  expect((screen.getByRole("button", { name: "Issue stock" }) as HTMLButtonElement).disabled).toBe(true);
  cleanup();
  open("/warehouse/stock-requisition/sr-1", ["CanIssueRawMaterialRequisitions"], requisition("sr-1", { approved: false, status: 0 }));
  expect(await screen.findByText(/waiting for approval. Stock is issued once/)).toBeTruthy();
  expect((screen.getByRole("button", { name: "Issue stock" }) as HTMLButtonElement).disabled).toBe(true);
});

const lot = (id: string, expiryDate: string) => ({ id, batchNumber: id.toUpperCase(), arNumber: `AR-${id.toUpperCase()}`, expiryDate, uoM: { id: "u-mg", symbol: "mg" } });
const alternatives = [{ material: { id: "m1", name: "Maize starch", code: "RM-1" },
  currentReservedBatches: [{ batch: lot("b1", "2099-01-01T00:00:00Z"), quantityToTake: 30_000_000, warehouseLocationShelfId: "s1" }, { batch: lot("b2", "2099-06-01T00:00:00Z"), quantityToTake: 20_000_000, warehouseLocationShelfId: "s1" }],
  alternativeBatches: [{ batch: lot("a2", "2098-09-01T00:00:00Z"), quantityAvailable: 100_000_000, warehouse: { id: "w2", name: "Beta raw store" }, warehouseLocationShelfId: "s8" },
    { batch: lot("a1", "2098-03-01T00:00:00Z"), quantityAvailable: 10_000_000, warehouse: { id: "w2", name: "Beta raw store" }, warehouseLocationShelfId: "s9" },
    { batch: lot("a3", "2099-03-01T00:00:00Z"), quantityAvailable: 5_000_000, warehouse: { id: "w3", name: "Gamma raw store" }, warehouseLocationShelfId: "s7" }] }];
const shelf = (id: string, batchId: string, shelfId: string, quantity: number, warehouse: string) => ({ id, quantity, uoM: { id: "u-mg" }, materialBatch: { id: batchId }, warehouseLocationShelf: { id: shelfId, warehouseLocationRack: { warehouseLocation: { warehouse: { id: warehouse } } } } });
const shelves = [shelf("r1", "b1", "s1", 30_000_000, "w1"), shelf("r2", "b2", "s1", 20_000_000, "w1"), shelf("r8", "a2", "s8", 100_000_000, "w2"), shelf("r9", "a1", "s9", 4_000_000, "w2"), shelf("r7", "a3", "s7", 5_000_000, "w3")];

it("pairs each batch set aside with earlier batches, soonest first, and never offers stock twice", () => {
  expect([expiresEarlier("2026-01-01", "2026-01-02"), expiresEarlier("2026-01-02T08:00:00", "2026-01-02T20:00:00"), expiresEarlier(null, "2026-01-02"), expiresEarlier("2026-01-01", null)]).toEqual([true, false, false, false]);
  const rows = swapSuggestions(alternativesSchema.parse(alternatives));
  expect(rows[0]?.current.arNumber).toBe("AR-B1");
  expect(rows[0]?.alternative.arNumber).toBe("AR-A1");
  // b1 takes all of the soonest batch (a1) and the rest from a2; b2 is covered by what a2 has left, so a3 is not needed.
  expect(rows.map((row) => [row.current.number, row.alternative.number, row.quantity, row.partial])).toEqual([["B1", "A1", 10_000_000, true], ["B1", "A2", 20_000_000, true], ["B2", "A2", 20_000_000, false]]);
  // 25 of b1 already waits in another swap: only the remaining 5 is offered.
  expect(swapSuggestions(alternativesSchema.parse(alternatives), new Map([["b1", 25_000_000]])).filter((row) => row.current.number === "B1").map((row) => row.quantity)).toEqual([5_000_000]);
  const records = shelfRecordsSchema.parse(shelves);
  expect(swapRequestFor(rows[1]!, records, { requisitionId: "sr-1" })).toEqual({ body: { firstWarehouseId: "w1", secondWarehouseId: "w2", stockRequisitionId: "sr-1",
    firstSwapShelfMaterialBatches: [{ shelfMaterialBatchId: "r1", materialBatchId: "b1", uoMId: "u-mg", quantity: 20_000_000 }], secondSwapShelfMaterialBatches: [{ shelfMaterialBatchId: "r8", materialBatchId: "a2", uoMId: "u-mg", quantity: 20_000_000 }] } });
  // A started batch whose stock is not requested yet is named instead of a requisition.
  expect(swapRequestFor(rows[1]!, records, { batchId: "batch-1" })).toMatchObject({ body: { productionScheduleProductId: "batch-1" } });
  // The other store has since used some of a1.
  expect(swapRequestFor(rows[0]!, records, { requisitionId: "sr-1" })).toEqual({ reason: "Beta raw store now holds less of the batch than the swap needs." });
  expect(swapRequestFor(rows[0]!, records.filter((record) => record.id !== "r1"), { requisitionId: "sr-1" })).toEqual({ reason: "The batch set aside is no longer on its shelf." });
});

it("requests the Ethanol replacement in milliliters using the verified density", () => {
  const volume = { id: "u-ml", symbol: "ml" };
  const entry = {
    material: { id: "ethanol", name: "Ethanol 96%", densityGramsPerMilliliter: 0.81 },
    currentReservedBatches: [{ batch: lot("b1", "2099-01-01"), quantityToTake: 90_000, warehouseLocationShelfId: "s1" }],
    alternativeBatches: [{ batch: { ...lot("a2", "2098-09-01"), uoM: volume },
      quantityAvailable: 90_000, warehouse: { id: "w2", name: "Beta raw store" }, warehouseLocationShelfId: "s8" }],
  };
  const [swap] = swapSuggestions(alternativesSchema.parse([entry]));
  expect(swap?.quantity).toBe(90_000);
  expect(swap?.replacementQuantity).toBeCloseTo(111.11111111, 7);
  const records = shelfRecordsSchema.parse([shelves[0], { ...shelves[2], quantity: 90_000, uoM: volume }]);
  if (!swap) throw new Error("Expected an Ethanol swap");
  expect(swapRequestFor(swap, records, { requisitionId: "sr-1" })).toMatchObject({
    body: {
      firstSwapShelfMaterialBatches: [{ uoMId: "u-mg", quantity: 90_000 }],
      secondSwapShelfMaterialBatches: [{ uoMId: "u-ml", quantity: swap.replacementQuantity }],
    },
  });
  const limited = { ...entry, alternativeBatches: entry.alternativeBatches.map((item) => ({ ...item, quantityAvailable: 100 })) };
  expect(swapSuggestions(alternativesSchema.parse([limited]))).toMatchObject([{ quantity: 81_000, replacementQuantity: 100, partial: true }]);
  expect(swapSuggestions(alternativesSchema.parse([{ ...entry, material: { ...entry.material, densityGramsPerMilliliter: null } }]))).toEqual([]);
});

const swapBackend = (path: string, method: string) => {
  if (path === "/api/v1/requisition/sr-1/alternative-batches") return Response.json(alternatives);
  if (path === "/api/v1/material/m1/shelf") return Response.json(shelves);
  if (path === "/api/v1/warehouse/swap") return method === "POST" ? new Response(null, { status: 204 }) : Response.json({ data: [], pageIndex: 1, pageCount: 1, totalRecordCount: 0 });
  return null;
};
it("asks for the chosen swaps one at a time after a review, and says which could not be asked for", async () => {
  const user = userEvent.setup();
  open("/warehouse/stock-requisition/sr-1", ["CanViewRawMaterialRequisitions"], requisition("sr-1"), swapBackend);
  const viewing = await screen.findByRole("region", { name: "Earlier batches in other stores" });
  expect(await within(viewing).findByText("A1")).toBeTruthy();
  // Someone who may only look cannot choose swaps.
  expect(within(viewing).queryByRole("checkbox", { name: "Select row" })).toBeNull();
  expect(within(viewing).queryByRole("button", { name: /Review swaps/ })).toBeNull();
  cleanup();
  const { calls } = open("/warehouse/stock-requisition/sr-1", ["CanViewRawMaterialRequisitions", "CanIssueRawMaterialRequisitions"], requisition("sr-1"), swapBackend);
  const panel = await screen.findByRole("region", { name: "Earlier batches in other stores" });
  const boxes = await within(panel).findAllByRole("checkbox", { name: "Select row" });
  expect(boxes).toHaveLength(3);
  expect((within(panel).getByRole("button", { name: "Review swaps (0)" }) as HTMLButtonElement).disabled).toBe(true);
  await user.click(boxes[0]!);
  await user.click(boxes[1]!);
  await user.click(within(panel).getByRole("button", { name: "Review swaps (2)" }));
  expect(writes(calls)).toEqual([]);
  const dialog = await screen.findByRole("dialog");
  await user.click(within(dialog).getByRole("button", { name: "Ask for 2 swaps" }));
  // The first is refused before sending (the shelf now holds less); the second is sent on its own.
  expect(await within(dialog).findByText(/Not asked for: Beta raw store now holds less/)).toBeTruthy();
  const posts = calls.filter((call) => call.method === "POST");
  expect(posts).toHaveLength(1);
  expect(posts[0]?.body).toMatchObject({ firstWarehouseId: "w1", secondWarehouseId: "w2", stockRequisitionId: "sr-1", firstSwapShelfMaterialBatches: [{ shelfMaterialBatchId: "r1", quantity: 20_000_000 }], secondSwapShelfMaterialBatches: [{ shelfMaterialBatchId: "r8", quantity: 20_000_000 }] });
  // Only the refused swap is still chosen.
  expect(within(dialog).getByRole("button", { name: "Try again" })).toBeTruthy();
  expect(within(dialog).getAllByRole("listitem")).toHaveLength(1);
}, 20_000);

it("offers no swaps once the stock has been issued", async () => {
  const { calls } = open("/warehouse/stock-requisition/sr-1", ["CanViewRawMaterialRequisitions", "CanIssueRawMaterialRequisitions"], requisition("sr-1", { status: 3 }), swapBackend);
  expect(await screen.findByText("B-1")).toBeTruthy();
  expect(screen.queryByRole("region", { name: "Earlier batches in other stores" })).toBeNull();
  expect(calls.some((call) => call.path.endsWith("/alternative-batches"))).toBe(false);
});

it("prints the voucher with each signer's full name and stored signature", async () => {
  const signed = (name: string, at: string | null) => ({ name, signature: `http://legacy-host/api/v1/file/signature/${name.split(" ")[0]?.toLowerCase()}.png`, signedAt: at });
  open("/warehouse/stock-requisition/sr-1", ["CanViewRawMaterialRequisitions"], requisition("sr-1", { status: 3,
    signatories: { issuedBy: signed("Edmund Manu", "2026-11-01T05:20:00Z"), checkedBy: null, receivedBy: signed("Ama Owusu", null), checkStatus: "Pending" } }));
  await userEvent.click(await screen.findByRole("button", { name: "Print" }));
  const preview = await screen.findByRole("dialog");
  const lines = preview.querySelector(".print-signatures") as HTMLElement;
  const [issued, checked, received] = [...lines.children].map((line) => line.textContent ?? "");
  expect(issued).toMatch(/^Issued byEdmund Manu.*2026/);
  expect(checked).toBe("Checked byAwaiting the warehouse check");
  expect(received).toBe("Received byAma Owusu");
  // The stored signature is read from this server, never from the legacy host in the URL.
  expect(within(preview).getByRole("img", { name: "Signature of Edmund Manu" }).getAttribute("src")).toBe("/api/v1/file/signature/edmund.png");
  // The check has not been approved yet, so its line stays blank and says why.
  expect(within(preview).queryByRole("img", { name: /Signature of Checked by/ })).toBeNull();
  expect(within(preview).getByText("Awaiting the warehouse check")).toBeTruthy();
});

it("names the checker once the issue check is approved", async () => {
  open("/warehouse/stock-requisition/sr-1", ["CanViewRawMaterialRequisitions"], requisition("sr-1", { status: 3,
    signatories: { issuedBy: { name: "Edmund Manu" }, checkedBy: { name: "Kofi Mensah", signature: "/api/v1/file/signature/kofi.png", signedAt: "2026-11-01T06:00:00Z" }, receivedBy: { name: "Ama Owusu" }, checkStatus: "Checked" } }));
  expect(await screen.findByText("Kofi Mensah")).toBeTruthy();
  await userEvent.click(screen.getByRole("button", { name: "Print" }));
  const preview = await screen.findByRole("dialog");
  expect(within(preview).getByRole("img", { name: "Signature of Kofi Mensah" })).toBeTruthy();
  expect(within(preview).queryByText("Awaiting the warehouse check")).toBeNull();
});

const options = [{ requisitionItemId: "l1", sourceMaterial: { id: "m-wet", name: "Maize starch", code: "RM-1" }, currentMaterialId: "m-wet", revision: 2, canChange: true,
  options: [
    { material: { id: "m-wet", name: "Maize starch", code: "RM-1" }, isMain: true, isCurrent: true, quantity: 50_000_000, unit: { symbol: "mg" }, available: 80_000_000, covers: true,
      earliestExpiry: "2099-01-01T00:00:00Z", batches: [{ materialBatchId: "b1", batchNumber: "B-1", quantity: 50_000_000, expiry: "2099-01-01T00:00:00Z" }] },
    { material: { id: "m-dry", name: "Maize starch, dried", code: "RM-9" }, isMain: false, isCurrent: false, quantity: 42_000_000, unit: { symbol: "mg" }, available: 60_000_000, covers: true,
      earliestExpiry: "2027-03-01T00:00:00Z", batches: [{ materialBatchId: "b9", batchNumber: "D-9", arNumber: "QCD/RM/26/152", quantity: 42_000_000, expiry: "2027-03-01T00:00:00Z" }] },
  ] }];
const withOptions = (path: string, method: string) => path === "/api/v1/requisition/sr-1/material-options"
  ? method === "POST" ? new Response(null, { status: 204 }) : Response.json(options) : null;

it("shows a substitute's own quantity, stock and expiry, and lets only a permitted store issue it instead", async () => {
  const user = userEvent.setup();
  const denied = open("/warehouse/stock-requisition/sr-1", ["CanViewRawMaterialRequisitions", "CanIssueRawMaterialRequisitions"], requisition("sr-1"), withOptions);
  const panel = await screen.findByRole("region", { name: "Material to issue" });
  expect(await within(panel).findByText("Maize starch, dried")).toBeTruthy();
  expect(within(panel).getByText(/D-9 · AR QCD\/RM\/26\/152/)).toBeTruthy();
  expect(within(panel).getByText("42 kg")).toBeTruthy();
  expect(within(panel).getByText("Expires first")).toBeTruthy();
  expect(within(panel).queryByRole("button", { name: /instead/ })).toBeNull();
  expect(writes(denied.calls)).toEqual([]);
  cleanup();

  const allowed = open("/warehouse/stock-requisition/sr-1", ["CanViewRawMaterialRequisitions", "CanChooseRawMaterialRequisitionSubstitute"], requisition("sr-1"), withOptions);
  await user.click(await screen.findByRole("button", { name: "Issue Maize starch, dried instead" }));
  const dialog = await screen.findByRole("dialog");
  await user.click(within(dialog).getByRole("button", { name: "Issue Maize starch, dried" }));
  expect(within(dialog).getByRole("alert").textContent).toContain("Give the reason");
  expect(writes(allowed.calls)).toEqual([]);
  await user.type(within(dialog).getByLabelText("Reason"), "Dried lot expires first");
  await user.click(within(dialog).getByRole("button", { name: "Issue Maize starch, dried" }));
  await waitFor(() => expect(writes(allowed.calls)).toEqual([{ method: "POST", path: "/api/v1/requisition/sr-1/material-options" }]));
}, 20_000);

it("labels a line issued as a substitute on the requisition", async () => {
  open("/warehouse/stock-requisition/sr-1", ["CanViewRawMaterialRequisitions"], requisition("sr-1", { status: 3,
    items: [{ id: "l1", quantity: 42_000_000, material: { name: "Maize starch, dried", code: "RM-9", kind: 0 }, uoM: { symbol: "mg" }, substituteFor: { name: "Maize starch" }, batches: [] }] }));
  expect(await screen.findByText("Substitute for Maize starch")).toBeTruthy();
});

it("lays out each batch in its own columns on the issue screen and the printed voucher", async () => {
  open("/warehouse/stock-requisition/sr-1", ["CanViewRawMaterialRequisitions"]);
  expect(await screen.findByText("QCD/RM/26/314")).toBeTruthy();
  expect(screen.getByText("Not recorded")).toBeTruthy();
  expect(screen.getAllByRole("columnheader").map((cell) => cell.textContent)).toEqual(expect.arrayContaining(["Batch No.", "AR No.", "Location", "Quantity", "Expiry"]));
  await userEvent.click(screen.getByRole("button", { name: "Print" }));
  const preview = within(await screen.findByRole("dialog"));
  const voucher = preview.getAllByRole("table").find((table) => table.classList.contains("voucher-table"));
  if (!voucher) throw new Error("No voucher table");
  expect([...voucher.querySelectorAll("thead th")].map((cell) => cell.textContent)).toEqual(["#", "Material", "Qty required", "Batch No.", "AR No.", "Location", "Qty from batch", "Expiry", "✓"]);
  // Maize starch is taken from two batches: named once beside both, soonest expiry first, then their total.
  const rows = [...voucher.querySelectorAll("tbody tr")].map((row) => [...row.querySelectorAll("td")].map((cell) => cell.textContent));
  expect(rows[0]?.slice(0, 2)).toEqual(["1", "Maize starchRM-1"]);
  expect(voucher.querySelector("tbody td[rowspan='3']")?.textContent).toBe("1");
  expect(rows[0]?.slice(3, 5)).toEqual(["B-1", "QCD/RM/26/314"]);
  expect(rows[1]?.slice(0, 2)).toEqual(["B-2Returned stock", "Not recorded"]);
  expect(rows[2]?.[0]).toBe("Total");
  expect(voucher.querySelectorAll(".voucher-tick")).toHaveLength(2);
});

// Labels come in sealed packs of 10 kg; 18.75 kg is required.
const labels = (line: object = {}) => requisition("sr-1", { code: "PM/B/26/001", items: [{ id: "p1", quantity: 18_750, material: { name: "Labels", code: "PM-1", kind: 1 }, uoM: { symbol: "g" },
  batches: [{ quantityToTake: 18_750, batch: { id: "b1", batchNumber: "L-1", expiryDate: "2099-01-01T00:00:00Z", quantityPerContainer: 10_000, numberOfContainers: 5 } }], ...line }] });

it("lets a warehouse supervisor issue packaging over its requirement, with a reason", async () => {
  const user = userEvent.setup();
  const { calls } = open("/warehouse/stock-requisition/sr-1?type=1", ["CanViewPackagingMaterialRequisitions", "CanAdjustPackagingMaterialIssueQuantity"], labels(),
    (path, method) => method === "PUT" && path === "/api/v1/requisition/sr-1/items/p1/issued-quantity" ? new Response(null, { status: 204 }) : null);
  await user.click(await screen.findByRole("button", { name: "Actions for Labels" }));
  await user.click(await screen.findByRole("menuitem", { name: "Set quantity to issue" }));
  const dialog = within(await screen.findByRole("dialog"));
  expect(dialog.getByText("20 kg")).toBeTruthy();
  await user.click(dialog.getByRole("button", { name: "Use" }));
  expect(dialog.getByText("1.25 kg over the requirement.")).toBeTruthy();
  await user.click(dialog.getByRole("button", { name: "Save quantity" }));
  expect(await dialog.findByText("Say why more or less than the requirement is issued.")).toBeTruthy();
  expect(calls.filter((call) => call.method === "PUT")).toEqual([]);
  await user.type(dialog.getByRole("textbox", { name: /Reason/ }), "Sealed packs of 10");
  await user.click(dialog.getByRole("button", { name: "Save quantity" }));
  await waitFor(() => expect(calls.some((call) => call.method === "PUT")).toBe(true));
  expect(calls.find((call) => call.method === "PUT")?.body).toEqual({ quantity: 20_000, reason: "Sealed packs of 10" });
}, 30_000);

it("offers the quantity only to holders of the supervisor key, and prints a set quantity with its reason", async () => {
  open("/warehouse/stock-requisition/sr-1?type=1", ["CanViewPackagingMaterialRequisitions"],
    labels({ issuedQuantity: 20_000, issueAdjustmentReason: "Sealed packs of 10", issueAdjustedBy: { name: "Kofi Mensah" } }));
  expect(await screen.findByText("To issue 20 kg · 1.25 kg over")).toBeTruthy();
  expect(screen.getByText("Sealed packs of 10")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Actions for Labels" })).toBeNull();
  await userEvent.click(screen.getByRole("button", { name: "Print" }));
  const preview = within(await screen.findByRole("dialog"));
  expect(preview.getByText("To issue 20 kg: 1.25 kg over")).toBeTruthy();
  expect(preview.getByText("Reason: Sealed packs of 10")).toBeTruthy();
}, 30_000);

const bottles = [{ requisitionItemId: "p1", sourceMaterial: { id: "m-amber", name: "Amber bottle", code: "PM-1" }, currentMaterialId: "m-amber", revision: 1, canChange: true,
  options: [
    { material: { id: "m-amber", name: "Amber bottle", code: "PM-1" }, isMain: true, isCurrent: true, quantity: 1_000, unit: { symbol: "pcs" }, available: 400, covers: false,
      earliestExpiry: "2099-01-01T00:00:00Z", batches: [] },
    { material: { id: "m-clear", name: "Clear bottle", code: "PM-2" }, isMain: false, isCurrent: false, quantity: 1_000, unit: { symbol: "pcs" }, available: 5_000, covers: true,
      earliestExpiry: "2099-01-01T00:00:00Z", batches: [{ materialBatchId: "c1", batchNumber: "C-1", quantity: 1_000, expiry: "2099-01-01T00:00:00Z" }] },
  ] }];
const withBottles = (path: string, method: string) => path === "/api/v1/requisition/sr-1/material-options"
  ? method === "POST" ? new Response(null, { status: 204 }) : Response.json(bottles) : null;

it("lets the packing store issue a packaging substitute, pack for pack, only with the packaging key", async () => {
  const user = userEvent.setup();
  // The raw-material key does not cover packaging.
  const denied = open("/warehouse/stock-requisition/sr-1?type=1", ["CanViewPackagingMaterialRequisitions", "CanChooseRawMaterialRequisitionSubstitute"], labels(), withBottles);
  const panel = await screen.findByRole("region", { name: "Material to issue" });
  expect(await within(panel).findByText("Clear bottle")).toBeTruthy();
  expect(within(panel).queryByRole("button", { name: /instead/ })).toBeNull();
  expect(writes(denied.calls)).toEqual([]);
  cleanup();

  const allowed = open("/warehouse/stock-requisition/sr-1?type=1", ["CanViewPackagingMaterialRequisitions", "CanChoosePackagingMaterialRequisitionSubstitute"], labels(), withBottles);
  await user.click(await screen.findByRole("button", { name: "Issue Clear bottle instead" }));
  const dialog = await screen.findByRole("dialog");
  await user.type(within(dialog).getByLabelText("Reason"), "Amber bottles are short");
  await user.click(within(dialog).getByRole("button", { name: "Issue Clear bottle" }));
  await waitFor(() => expect(writes(allowed.calls)).toEqual([{ method: "POST", path: "/api/v1/requisition/sr-1/material-options" }]));
}, 20_000);

it("filters the full issue queue by a product code and can return to all products", async () => {
  const user = userEvent.setup();
  const { calls } = open("/warehouse/stock-requisition", ["CanViewRawMaterialRequisitions"]);
  expect(await screen.findByText("SR-1")).toBeTruthy();
  expect(screen.getByText("Oldest requests first")).toBeTruthy();
  await user.click(screen.getByRole("combobox", { name: "Product" }));
  await user.click(await screen.findByRole("option", { name: "NL-021 · X’feron" }));
  await waitFor(() => expect(calls.some((call) => call.path === "/api/v1/stock-issue/raw" && new URLSearchParams(call.search).get("productId") === "p-2")).toBe(true));
  expect(calls.some((call) => call.path === "/api/v1/stock-issue/packaging")).toBe(false);
  await user.click(screen.getByRole("combobox", { name: "Product" }));
  await user.click(await screen.findByRole("option", { name: "All products" }));
  await waitFor(() => expect(screen.getByRole("combobox", { name: "Product" }).textContent).toContain("All products"));
  // Returning to all products may reuse the already cached unfiltered queue.
  expect(screen.getByText("SR-1")).toBeTruthy();
}, 20_000);

it("issues an R&D trial's requisition like Production's, without letting the store change it", async () => {
  const user = userEvent.setup();
  const record = requisition("sr-1", { productionScheduleProduct: null, trial: { id: "t", batchCode: "TRB-2026-0001", projectTitle: "Paracetamol 500 mg", productName: null } });
  const { calls } = open("/warehouse/stock-requisition/sr-1", ["CanViewRawMaterialRequisitions", "CanIssueRawMaterialRequisitions"], record);
  expect(await screen.findByText("Batch TRB-2026-0001")).toBeTruthy();
  expect(screen.getByText("R&D trial")).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Issue stock" }));
  const dialog = within(await screen.findByRole("dialog"));
  expect(dialog.getByText(/leave your store for R&D, for batch TRB-2026-0001/)).toBeTruthy();
  await user.click(dialog.getByRole("button", { name: "Issue stock" }));
  await waitFor(() => expect(writes(calls)).toEqual([{ method: "POST", path: "/api/v1/requisition/issue-stock-requisition/sr-1" }]));
  expect(calls.some((call) => /material-options|alternative-batches/.test(call.path))).toBe(false);
}, 20_000);

// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, Outlet, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import { ApiProvider } from "@/shared/api/api-provider";
import { SessionProvider } from "@/shared/auth/session-provider";
import { PageSearchProvider } from "@/shared/search/page-search";
import { forgetSession, rememberSession, stubBackend } from "@/test/backend";
import { modules } from "../registry";
import { canAccess, routeAccessRule } from "../registry-model";
import { ProductSchedulePage } from "./components/product-schedule-page";
import { landedCostKeys } from "./lib/landed-costs";
import { productSchedulePath, type ProductLine } from "./lib/product-schedule";

afterEach(() => { cleanup(); forgetSession(); });

const raw: ProductLine = { materialName: "Material A", materialCode: "RM-A", kind: 0, batchNumber: "A-1", usedQuantity: 30, returnedQuantity: 2.5, quantity: 27.5, unit: "kg", unitCostUsd: 12.5, totalUsd: 343.75, notCosted: null, needsCost: false };
const lines: ProductLine[] = [raw, { ...raw, materialName: "Old stock", materialCode: "RM-O", batchNumber: "OLD-1", returnedQuantity: 0, quantity: 30, unitCostUsd: null, totalUsd: null, notCosted: "Its invoice has not been costed.", needsCost: true },
  { ...raw, materialName: "Carton B", materialCode: "PM-B", kind: 1, batchNumber: "B-1", usedQuantity: 1000, returnedQuantity: 0, quantity: 1000, unit: "pcs", unitCostUsd: 0.0625, totalUsd: 62.5 },
  { ...raw, materialName: "Foil C", materialCode: "PM-C", kind: 1, batchNumber: "C-9", usedQuantity: 5_130, returnedQuantity: 2_850, quantity: 2_280, unit: "g", unitCostUsd: 0.0125, totalUsd: 28.5 }];
const products = [{ productId: "p1", productName: "Tablet", productCode: "FG-1", batchNumbers: ["T001", "T002"], rawUsd: 343.75, packagingUsd: 62.5, totalUsd: 406.25, lines },
  { productId: null, productName: null, productCode: null, batchNumbers: [], rawUsd: 10, packagingUsd: 0, totalUsd: 10, lines: [raw] }];
const topUp = { landedCostId: "c0", invoiceCode: "SUP-0", materialName: "Material C", materialCode: "RM-C", kind: 0, batchNumber: "C-1", usedQuantity: 30, unit: "kg", perUnitUsd: 1, usedUsd: 30 };
const full = { rawUsd: 353.75, packagingUsd: 62.5, totalUsd: 416.25, topUpUsd: 30, linesToCost: 1, products, topUps: [topUp] };
const nothing = { rawUsd: 0, packagingUsd: 0, totalUsd: 0, topUpUsd: 0, linesToCost: 0, products: [], topUps: [] };

function open(month: string) {
  const backend = stubBackend({ permissions: [landedCostKeys.viewProductSchedule] }); const session = backend.fetcher.getMockImplementation();
  rememberSession(); const searches: string[] = [];
  backend.fetcher.mockImplementation(async (input, init) => {
    const url = input instanceof Request ? new URL(input.url) : null;
    if (!url?.pathname.endsWith("/costing/product-costing-schedule")) return session ? session(input, init) : new Response(null, { status: 404 });
    searches.push(url.search);
    return Response.json({ year: Number(url.searchParams.get("year")), month: Number(url.searchParams.get("month")), ...(url.searchParams.get("month") === "12" ? full : nothing) });
  });
  const router = createMemoryRouter([{ element: <PageSearchProvider><Outlet /></PageSearchProvider>, children: [{ path: productSchedulePath, element: <ProductSchedulePage /> }] }], { initialEntries: [`${productSchedulePath}?month=${month}`] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return searches;
}

it("lists each product's cost and opens to the material batches behind it", async () => {
  const searches = open("2026-12");
  const table = await screen.findByRole("table", { name: "Products" });
  expect(searches).toContain("?year=2026&month=12");
  expect(within(table).getByText("Batches T001, T002")).toBeTruthy();
  expect(within(table).getByText("Product not recorded")).toBeTruthy();
  expect(screen.queryByText("A-1")).toBeNull();
  await userEvent.setup().click(within(table).getByRole("button", { name: "Materials for Tablet" }));
  const used = within(screen.getByRole("table", { name: "Materials used for Tablet" }));
  expect(within(used.getByText("A-1").closest("tr") ?? table).getAllByRole("cell").map((cell) => cell.textContent)).toEqual(["Material ARM-A", "A-1", "30 kg", "2.5 kg", "27.5 kg", "12.50 / kg", "343.75"]);
  expect(used.getByText("OLD-1").closest("tr")?.textContent).toContain("Not costedIts invoice has not been costed.");
  expect(used.getByText("0.0625 / pcs")).toBeTruthy();
  // Priced per g: the quantity reads in kg and the price stays per g.
  expect(within(used.getByText("C-9").closest("tr") ?? table).getAllByRole("cell").slice(2).map((cell) => cell.textContent)).toEqual(["5.13 kg", "2.85 kg", "2.28 kg", "0.0125 / g", "28.50"]);
  expect(screen.getByRole("status").textContent).toContain("1 material line has no cost yet and is not in the totals.");
  expect(within(screen.getByRole("region", { name: "Top-ups" })).getByText("C-1").closest("tr")?.textContent).toContain("30 kg1.00 / kg30.00");
});

it("prints every product with its materials and says when costs are missing", async () => {
  open("2026-12");
  await screen.findByRole("table", { name: "Products" });
  await userEvent.setup().click(screen.getByRole("button", { name: "Print" }));
  const dialog = within(await screen.findByRole("dialog", { name: /Product Costing Schedule · December 2026/ }));
  expect(dialog.getByText(/1 material line has no cost yet/)).toBeTruthy();
  expect(dialog.getByText("Tablet · Batches T001, T002")).toBeTruthy();
  expect(dialog.getByText("Not costed")).toBeTruthy();
  expect(dialog.getByText("C-9").closest("tr")?.textContent).toContain("5.13 kg2.85 kg2.28 kg0.0125 / g28.50");
});

it("says when nothing was used and does not offer an empty print", async () => {
  open("2026-11");
  expect(await screen.findByText("No materials were used in production in November 2026.")).toBeTruthy();
  expect(screen.getByRole<HTMLButtonElement>("button", { name: "Print" }).disabled).toBe(true);
});

it("opens only with its own key", () => {
  const rule = routeAccessRule(modules, productSchedulePath) ?? { kind: "all" as const, permissions: ["never"] };
  const holding = (keys: string[]) => ({ state: "authenticated" as const, permissions: new Set(keys) });
  expect(canAccess(rule, holding([landedCostKeys.viewProductSchedule]))).toBe(true);
  expect(canAccess(rule, holding(["CanViewCostingPriceList", ...Object.values(landedCostKeys).filter((key) => key !== landedCostKeys.viewProductSchedule)]))).toBe(false);
});

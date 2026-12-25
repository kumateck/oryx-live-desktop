// @vitest-environment jsdom
import { cleanup, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it } from "vitest";
import { mountSettings, settingsBackend } from "@/modules/settings-support/testing";
import { navigationCatalog } from "@/modules/navigation/catalog.generated";
import { forgetSession } from "@/test/backend";
import { profitBook, signedText, unitText } from "../lib/product-profitability";
import { anyReportKey } from "../lib/report-keys";
import { profitabilitySchema } from "../schemas/product-profitability";
import { ReportPage } from "./report-page";

afterEach(() => { cleanup(); forgetSession(); });
const none = { volume: 0, price: 0, cost: 0, newlySold: 0, noLongerSold: 0 }, nothing = { materials: 0, labour: 0, overhead: 0, lateCosts: 0, notKnown: 0 };
const tablets = { key: "t", name: "Tablets", unit: "pack", quantity: 20, previousQuantity: 10, sales: 120, cost: 60, profit: 60, margin: 50, previousSales: 50, previousCost: 20, previousProfit: 30, previousMargin: 60, lost: 0, shareOfSales: 100, unitPrice: 6, unitCost: 3, unitProfit: 3,
  change: { ...none, volume: 30, price: 20, cost: -20 }, madeOf: { ...nothing, materials: 45, labour: 15 }, customers: [{ name: "Alpha", quantity: 20, sales: 120, cost: 55, profit: 65, margin: 54.2 }], costOutsideDeliveries: 5 };
const syrup = { ...tablets, key: "s", name: "Syrup", unit: "bottle", quantity: 0, previousQuantity: 5, sales: 0, cost: 5, profit: -5, margin: null, previousSales: 150, previousCost: 50, previousProfit: 100, previousMargin: 66.7, shareOfSales: 0, unitPrice: null, unitCost: null, unitProfit: null,
  change: { ...none, noLongerSold: -105 }, madeOf: { ...nothing, lateCosts: 5 }, customers: [], costOutsideDeliveries: 5 };
const report = { from: "2026-02-01", to: "2026-02-28", compareFrom: "2026-01-01", compareTo: "2026-01-31", generatedAt: "2026-03-02T08:00:00Z", company: "Practice Pharma", currency: "$", warnings: ["February is not closed."],
  total: { sales: 120, cost: 65, profit: 55, margin: 45.8, previousSales: 200, previousCost: 70, previousProfit: 130, previousMargin: 65, lost: 12, products: 1, atALoss: 1, change: { ...none, volume: 30, price: 20, cost: -20, noLongerSold: -105 }, madeOf: { ...nothing, materials: 45, labour: 15, lateCosts: 5 } },
  products: [tablets, syrup], checks: [{ role: 9, batches: 120, withoutBatch: -10, ledger: 110 }] };
const base = "/api/v1/report/product-profitability", key = "CanViewProductProfitabilityReport";
const answer = (request: Request) => Response.json(new URL(request.url).pathname.endsWith("/companies") ? [{ id: "c1", name: "Practice Pharma" }] : report);

it("shows what each product earned, why it changed and who bought it", async () => {
  const calls = settingsBackend([key], answer);
  mountSettings(<ReportPage slug="product-profitability" />);
  const totals = within(await screen.findByRole("list", { name: "Totals" }));
  expect(within(totals.getByRole("listitem", { name: "Profit" })).getByText("$ 55.00")).toBeTruthy(); expect(within(totals.getByRole("listitem", { name: "Products that lost money" })).getByText("1")).toBeTruthy();
  const change = within(screen.getByRole("region", { name: "Why the profit changed" }));
  expect(change.getByText("+30.00")).toBeTruthy(); expect(change.getByText("-105.00")).toBeTruthy(); expect(change.getByText("Profit now (-75.00)")).toBeTruthy();
  const row = within(screen.getByRole("row", { name: /Syrup/ })); expect(row.getByText("N/A")).toBeTruthy();
  expect(within(screen.getByRole("region", { name: "Agrees with the ledger" })).getByText("-10.00")).toBeTruthy(); expect(screen.getByText("February is not closed.")).toBeTruthy();
  const call = calls.find((item) => item.path === `${base}/c1`); expect(new URLSearchParams(call?.query).get("months")).toBe("12"); expect(call?.module).toBe("Reports");
  await userEvent.click(screen.getByText("Tablets"));
  const details = within(await screen.findByRole("dialog", { name: "Tablets" }));
  expect(details.getByText("Alpha")).toBeTruthy(); expect(details.getByText("54.2%")).toBeTruthy(); expect(details.getByText(/Bills or rebates of 5.00 came after/)).toBeTruthy();
});

it("prints products, customers and the comparison with the ledger", async () => {
  settingsBackend([key], answer);
  mountSettings(<ReportPage slug="product-profitability" />);
  await userEvent.click(await screen.findByRole("button", { name: "Print" }));
  const print = within(await screen.findByRole("dialog", { name: /Product profitability/ }));
  expect(print.getByText("Units sold: +30.00")).toBeTruthy(); expect(print.getByText("Alpha")).toBeTruthy(); expect(print.getByText("Names no product")).toBeTruthy(); expect(print.getByText(/Selling, office and finance costs/)).toBeTruthy();
});

it("stays closed without its key", async () => {
  const calls = settingsBackend(["CanViewFinancialKpiReport"], answer);
  mountSettings(<ReportPage slug="product-profitability" />);
  await waitFor(() => expect(document.body.textContent).toMatch(/permission|access/i));
  expect(screen.queryByRole("heading", { name: "Product profitability" })).toBeNull(); expect(calls).toEqual([]);
});

it("says why there is no company", async () => {
  settingsBackend([key], () => Response.json([]));
  mountSettings(<ReportPage slug="product-profitability" />);
  expect(await screen.findByText(/There is no finance company to show/)).toBeTruthy();
});

it("exports numbers with a total that is the sum of the products", () => {
  const book = profitBook(profitabilitySchema.parse(report)), products = book.sheets[0];
  expect(book.sheets.map((sheet) => sheet.name)).toEqual(["Products", "Customers", "Agrees with the ledger", "How it is worked out"]);
  for (const row of products?.rows ?? []) expect(row.cells).toHaveLength(products?.columns.length ?? 0);
  const at = (label: string) => products?.columns.indexOf(label) ?? -1;
  expect(products?.rows.map((row) => row.cells[at("Profit")])).toEqual([60, -5, 55]); expect(products?.rows[1]?.cells[at("Margin %")]).toBeNull(); expect(products?.rows[2]?.cells[at("No longer sold")]).toBe(-105);
  expect(unitText(null)).toBe("N/A"); expect(unitText(0.0125)).toBe("0.0125"); expect(signedText(5)).toBe("+5.00");
});

it("shows Reports in the sidebar to anyone who holds the key of one report", () => {
  const entry = navigationCatalog.find((group) => group.id === "reports")?.items.find((item) => item.id === "reports.all-reports");
  expect([...(entry?.permissions ?? [])].sort()).toEqual([...anyReportKey].sort());
});

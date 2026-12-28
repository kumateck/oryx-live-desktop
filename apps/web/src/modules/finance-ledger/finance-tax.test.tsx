// @vitest-environment jsdom
import type { ReactNode } from "react";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, Outlet, RouterProvider } from "react-router";
import { afterEach, expect, it, vi } from "vitest";
import { ApiProvider } from "@/shared/api/api-provider";
import { SessionProvider } from "@/shared/auth/session-provider";
import { PageSearchProvider } from "@/shared/search/page-search";
import { forgetSession, rememberSession, stubBackend } from "@/test/backend";
import { modules } from "../registry";
import { canAccess, routeAccessRule } from "../registry-model";
import { IncomeTaxDetailPage } from "./components/income-tax-detail-page";
import { IncomeTaxFormPage } from "./components/income-tax-form-page";
import { IncomeTaxPage } from "./components/income-tax-page";
import { TaxCodesPage } from "./components/tax-codes-page";
import { TaxDetailsPage } from "./components/tax-details-page";
import { TaxPage } from "./components/tax-page";
import { TaxReturnsPage } from "./components/tax-returns-page";
import { factTypeLabel, factTypeNumber } from "./lib/facts";
import { ledgerKeys as k, roleLabel, roleNumber } from "./lib/ledger";
import { codesOn, leftToPay, monthEnd, taxCodeSchema, taxKind } from "./lib/tax";
import { taxCodeDefaults, taxCodeFormSchema } from "./lib/tax-forms";

HTMLElement.prototype.hasPointerCapture = () => false;
HTMLElement.prototype.setPointerCapture = () => {};
HTMLElement.prototype.releasePointerCapture = () => {};
HTMLElement.prototype.scrollIntoView = () => {};
// Several of these open a page more than once, which takes longer on a busy computer.
vi.setConfig({ testTimeout: 20_000 });
afterEach(() => { cleanup(); forgetSession(); });

const dollar = { id: "usd", name: "US Dollar", symbol: "$" }; const cedi = { id: "ghs", name: "Ghanaian Cedi", symbol: "GH₵" };
const company = { id: "c1", legalName: "Practice Pharma", kind: 0, ledgerCurrency: dollar, taxCurrency: cedi, ledgerDecimals: 2, rateMaxAgeDays: 7, firstDate: "2026-01-01", lastDate: "2026-12-31", version: 1, periods: [], stockCostMethod: 0, stockCostMethodFixed: false };
const waits = { status: 0, createdById: "someone", createdBy: "Ada Mensah", decidedBy: null, decisionReason: null }; const approved = { ...waits, status: 1, decidedBy: "Kofi Boateng" };
const code = { id: "t1", code: "VAT-SALE", version: 1, name: "Standard sales", kind: 0, treatment: 0, recovery: 0, parts: [{ name: "VAT", rate: 15, on: [], neverClaimed: false }], return: "VAT", yearlyThreshold: null, fromDate: "2026-01-01", toDate: null, source: "Invented notice", sourceDate: "2026-01-01", note: null, pack: null, ...approved };
const profitCode = { ...code, id: "t2", code: "CIT", name: "General rate", kind: 5, return: null, parts: [{ name: "Income tax", rate: 25, on: [], neverClaimed: false }] };
const line = { id: "l1", entryId: "e1", entryNumber: 12, date: "2026-02-03", code: "VAT-BUY", codeName: "Standard purchases", kind: 1, part: "VAT", rate: 15, party: "Example Supplier", taxNumber: null, document: "BILL-7", reason: null, base: 1000, amount: 150, currency: "GH₵", taxAmount: 150, evidence: null, evidenceDate: null, inReturn: false, reversed: false, claimBy: "2026-08-31" };
const total = { return: "VAT", code: "VAT-SALE", name: "Standard sales", kind: 0, treatment: 0, part: "VAT", rate: 15, claimable: false, documents: 3, taxBase: 1000, taxAmount: 150, ledgerAmount: 12 };
const report = { notice: "Confirm these rates with a tax adviser.", ledgerCurrency: dollar, taxCurrency: cedi, salesInLedger: 100, salesWithoutCode: 20, totals: [total], accounts: [{ accountId: "a1", number: "2100", name: "Tax on sales", ledger: -12, taxLines: -12, settled: 0, byHand: 0, agrees: true }] };
const figures = { fromDate: "2026-02-01", toDate: "2026-02-28", dueDate: "2026-03-31", due: 90, charged: 150, claimed: 60, withheld: 0, lost: 0, expired: 0, taxableSales: 1000, allSales: 1000 };
const filing = { id: "r1", return: "VAT", name: "VAT and levies", entry: null, payable: 0, paid: 0, filedReference: null, filedOn: null, ...figures, ...waits };
const preview = { return: "VAT", name: "VAT and levies", lineCount: 4, withoutInvoice: 1, withoutInvoiceAmount: 30, totals: [total], ...figures };
const paper = { id: "p1", kind: 1, fromDate: "2026-01-01", toDate: "2026-12-31", entry: null, outOfDate: false, accountsWithoutLabel: [] as string[], ...waits,
  input: { generalCode: "CIT", deferredAssetReason: null, expectedProfit: 0, levyCodes: [], deferredCode: null, adjustments: [{ name: "Capital allowances", amount: -100, permanent: false, reason: "Schedule 3" }], shares: [], losses: [], differences: [] },
  result: { profitBeforeTax: 1000, leftOut: 0, adjustments: -100, lossesUsed: 0, chargeable: 900, taxes: [{ name: "General rate", base: 900, rate: 25, amount: 225 }], levies: [], deferred: [], incomeTax: 225, levy: 0, deferredTax: 0, deferredBefore: 0, alreadyPosted: 0, paidInAdvance: 100, provenCertificates: 0, unprovenCertificates: 0, stillToPay: 125, incomeTaxInTaxCurrency: 2700, whyNotGeneralRate: [] } };
const label = { accountId: "a9", number: "6100", name: "Depreciation", type: 4, label: null as number | null };
const party = { partyId: "s1", name: "Example Supplier", taxNumber: null, exemptionReference: null, exemptUntil: null, version: 0 };

interface Call { method: string; path: string; body: object | null }
const answers: Record<string, object> = { codes: [code, profitCode], report, lines: { data: [line], pageIndex: 1, pageCount: 1, totalRecordCount: 1, numberOfPagesToShow: 5, startPageIndex: 1, stopPageIndex: 1 }, "return-kinds": [{ key: "VAT", name: "VAT and levies" }], returns: [filing], "returns/preview": preview, payments: [], calendar: [], "income-tax": [paper], "account-labels": [label],
  parties: { data: [party], pageIndex: 1, pageCount: 1, totalRecordCount: 1, numberOfPagesToShow: 5, startPageIndex: 1, stopPageIndex: 1 } };
const pages: { path: string; element: ReactNode }[] = [{ path: "tax", element: <TaxPage /> }, { path: "tax-codes", element: <TaxCodesPage /> }, { path: "tax-returns", element: <TaxReturnsPage /> }, { path: "tax-details", element: <TaxDetailsPage /> }, { path: "income-tax", element: <IncomeTaxPage /> }, { path: "income-tax/new", element: <IncomeTaxFormPage /> }, { path: "income-tax/:id", element: <IncomeTaxDetailPage /> }];
function open(address: string, permissions: string[], own: Record<string, object> = {}, refuse?: string) {
  const backend = stubBackend({ permissions: [k.viewCompanies, ...permissions] }); const session = backend.fetcher.getMockImplementation();
  rememberSession(); const calls: Call[] = []; const root = "/api/v1/finance-ledger/";
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const url = new URL(input.url); if (!url.pathname.startsWith(root)) return session ? session(input, init) : new Response(null, { status: 404 });
    const path = url.pathname.slice(root.length).replace("companies/c1/tax/", ""); const sent = input.body ? await input.clone().text() : ""; calls.push({ method: input.method, path, body: sent ? JSON.parse(sent) : null });
    if (input.method !== "GET") return refuse ? Response.json({ errors: [{ code: "FinanceLedger.Changed", description: refuse }] }, { status: 409 }) : Response.json("done");
    if (path === "companies") return Response.json([company]);
    const answer = own[path] ?? answers[path]; return answer ? Response.json(answer) : new Response(null, { status: 404 });
  });
  const router = createMemoryRouter([{ element: <PageSearchProvider><Outlet /></PageSearchProvider>, children: pages.map((item) => ({ path: `/finance-ledger/${item.path}`, element: item.element })) }], { initialEntries: [`/finance-ledger/${address}`] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return { calls, router, writes: () => calls.filter((call) => call.method !== "GET") };
}
const click = async (name: string | RegExp) => { await userEvent.click(await screen.findByRole("button", { name })); };
const act = async (row: string, name: string) => { await click(`Actions for ${row}`); await userEvent.click(await screen.findByRole("menuitem", { name })); };
const pick = async (field: string | RegExp, name: string | RegExp) => { await userEvent.click(await screen.findByRole("combobox", { name: field })); await userEvent.click(await screen.findByRole("option", { name })); };
const month = "VAT and levies, February 2026";

it("opens each page with its own key and never without it", () => {
  const can = (path: string, permissions: string[]) => { const rule = routeAccessRule(modules, `/finance-ledger/${path}`); return rule !== null && canAccess(rule, { state: "authenticated", permissions: new Set(permissions), departmentType: null }); };
  const all: string[] = Object.values(k);
  for (const [path, key] of [["tax", k.viewTax], ["tax-codes", k.viewTaxCodes], ["tax-returns", k.viewTaxReturns], ["tax-details", k.viewTaxParties], ["income-tax", k.viewIncomeTax], ["income-tax/p1", k.viewIncomeTax]] as const) {
    expect(can(path, [k.viewCompanies, key])).toBe(true); expect(can(path, all.filter((item) => item !== key))).toBe(false);
  }
  expect(can("income-tax/new", [k.viewCompanies, k.viewIncomeTax])).toBe(false); expect(can("income-tax/new", all.filter((item) => item !== k.createIncomeTax))).toBe(false);
});

it("names the uses and the fact of tax by the server's number", () => {
  expect([roleLabel(35), roleLabel(44), roleLabel(20), roleNumber("39")]).toEqual(["Tax that can be claimed", "Tax that cannot be claimed", "–", 39]);
  expect([factTypeLabel(50), factTypeLabel(49), factTypeNumber("50")]).toEqual(["Tax charged", "Other", 50]);
});

it("offers the newest approved version of a code that counts on the day", () => {
  const read = (more: object) => taxCodeSchema.parse({ ...code, ...more });
  const codes = [read({}), read({ id: "n", version: 2, fromDate: "2026-07-01", name: "New" }), read({ id: "w", version: 3, fromDate: "2026-08-01", status: 0 })];
  const on = (day: string, list = codes) => codesOn(list, day, [taxKind.sale]).map((item) => item.version);
  expect([on("2026-06-30"), on("2026-07-01"), on("2026-09-01"), on("2025-12-31")]).toEqual([[1], [2], [2], []]);
  expect(on("2026-03-02", [read({ toDate: "2026-03-01" })])).toEqual([]); expect(codesOn(codes, "2026-07-01", [taxKind.purchase])).toEqual([]);
  expect([monthEnd("2026-02"), monthEnd("2028-02")]).toEqual(["2026-02-28", "2028-02-29"]); expect([leftToPay({ status: 1, payable: 90, paid: 40.1 }), leftToPay({ status: 0, payable: 90, paid: 0 })]).toEqual([49.9, 0]);
});

it("asks a rate of every part, except where the tax office assesses an import", () => {
  const start = { ...taxCodeDefaults(taxCodeSchema.parse(code)), fromDate: new Date(2027, 0, 1), source: "Notice", sourceDate: new Date(2026, 0, 1) };
  const wrong = (more: object) => { const result = taxCodeFormSchema.safeParse({ ...start, ...more }); return result.success ? [] : result.error.issues.map((item) => item.path.join(".")); };
  const part = { name: "Duty", rate: null, on: [], neverClaimed: false };
  expect(wrong({})).toEqual([]); expect(wrong({ parts: [part] })).toEqual(["parts.0.rate"]); expect(wrong({ parts: [part], kind: { value: "2", label: "Import" } })).toEqual([]);
  expect(wrong({ treatment: { value: "2", label: "Exempt" } })).toEqual(["parts.0.rate"]); expect(wrong({ parts: [{ ...part, rate: 1 }, { ...part, rate: 2 }] })).toEqual(["parts.1.name"]);
});

it("lets only another person approve a tax code, and shows the reason of a refusal", async () => {
  const page = open("tax-codes?company=c1", Object.values(k), { codes: [{ ...code, ...waits }] }, "The rates of this code changed.");
  await click(/^Actions for .*VAT-SALE/); await userEvent.click(await screen.findByRole("menuitem", { name: "Approve" })); await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Approve" }));
  expect(await screen.findByText("The rates of this code changed.")).toBeTruthy(); expect(page.writes()).toEqual([{ method: "POST", path: "codes/t1/approve", body: null }]);
});

it("shows the report with its notice and the sales without a tax code", async () => {
  open("tax?company=c1", [k.viewTax]);
  expect(await screen.findByText(/Not checked by a tax adviser/)).toBeTruthy(); expect(within(await screen.findByRole("table", { name: "Tax accounts" })).getByText(/Tax on sales/)).toBeTruthy();
  expect(screen.getByText(/20\.00/)).toBeTruthy(); expect(screen.queryByRole("button", { name: "New document" })).toBeNull();
});

it("records a tax invoice only with its own key", async () => {
  open("tax?company=c1&view=documents", [k.viewTax]); expect(await screen.findByText("BILL-7")).toBeTruthy(); expect(screen.queryByRole("button", { name: /^Actions for/ })).toBeNull(); cleanup();
  const page = open("tax?company=c1&view=documents", [k.viewTax, k.editTaxEvidence]); await click(/^Actions for/); await userEvent.click(await screen.findByRole("menuitem", { name: "Tax invoice received" }));
  const dialog = within(await screen.findByRole("dialog")); await userEvent.type(await dialog.findByRole("textbox", { name: /Tax invoice number/ }), "INV-1"); await userEvent.click(dialog.getByRole("button", { name: "Save" }));
  await waitFor(() => expect(page.writes()).toEqual([{ method: "POST", path: "lines/l1/evidence", body: { evidence: "INV-1", date: "2026-02-03" } }]));
});

it("keeps back nothing from a supplier only with both the number and the last day", async () => {
  const page = open("tax-details?company=c1", [k.viewTaxParties, k.editTaxParty]); await act("Example Supplier", "Edit tax details");
  const dialog = within(await screen.findByRole("dialog")); await userEvent.type(await dialog.findByRole("textbox", { name: /Exemption number/ }), "EX-1"); await userEvent.click(dialog.getByRole("button", { name: "Save" }));
  expect(await dialog.findByText("Choose the last day of the exemption")).toBeTruthy(); expect(page.writes()).toEqual([]);
  await userEvent.clear(dialog.getByRole("textbox", { name: /Exemption number/ })); await userEvent.type(dialog.getByRole("textbox", { name: /Tax number/ }), "C000"); await userEvent.click(dialog.getByRole("button", { name: "Save" }));
  await waitFor(() => expect(page.writes()).toMatchObject([{ method: "PUT", path: "parties/s1", body: { taxNumber: "C000" } }]));
});

it("shows the figures of a return before it is sent, and dates its entry on the last day", async () => {
  const page = open("tax-returns?company=c1&view=returns", [k.viewTaxReturns, k.createTaxReturn]); await click("Prepare return");
  const send = await screen.findByRole("button", { name: "Send for approval" }); expect(send.hasAttribute("disabled")).toBe(true); await pick(/^Return/, "VAT and levies");
  const shown = within(await screen.findByLabelText("Figures of the return")); expect(shown.getByText("To pay")).toBeTruthy(); expect(screen.getByText(/1 purchase tax has no invoice number/)).toBeTruthy();
  await waitFor(() => expect(send.hasAttribute("disabled")).toBe(false)); await userEvent.click(send); await waitFor(() => expect(page.writes()).toHaveLength(1)); const body = page.writes()[0]?.body;
  expect(page.writes()[0]?.path).toBe("returns"); expect(body).toMatchObject({ return: "VAT" });
  const parsed = body && "month" in body && "entryDate" in body ? [String(body.month), String(body.entryDate)] : ["", ""]; expect(parsed[1]).toBe(monthEnd(String(parsed[0]).slice(0, 7)));
});

it("moves a return through approval, filing and payment, each with its own key", async () => {
  const page = open("tax-returns?company=c1&view=returns", [k.viewTaxReturns, k.approveTaxReturn]); await click(`Actions for ${month}`); expect(screen.queryByRole("menuitem", { name: "Reject" })).toBeNull();
  await userEvent.click(await screen.findByRole("menuitem", { name: "Approve" })); await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Approve" }));
  await waitFor(() => expect(page.writes()).toEqual([{ method: "POST", path: "returns/r1/approve", body: null }])); cleanup();
  const done = { returns: [{ ...filing, ...approved, payable: 90, paid: 40 }] };
  open("tax-returns?company=c1&view=returns", [k.viewTaxReturns, k.recordTaxFiling], done); await click(`Actions for ${month}`); expect(await screen.findByRole("menuitem", { name: "Record filing" })).toBeTruthy(); expect(screen.queryByRole("menuitem", { name: "Record payment" })).toBeNull(); cleanup();
  open("tax-returns?company=c1&view=returns", [k.viewTaxReturns, k.createTaxPayment], done); await act(month, "Record payment"); expect(await screen.findByDisplayValue(/^50(\.00)?$/)).toBeTruthy();
});

it("shows what is due, late and done", async () => {
  const due = { kind: 0, name: "VAT and levies", dueDate: "2026-03-31", from: "2026-02-01", to: "2026-02-28", amount: null, done: false, late: true };
  open("tax-returns?company=c1", [k.viewTaxReturns], { calendar: [due, { ...due, name: "Withholding tax", amount: 12, done: true, late: false }] });
  const table = within(await screen.findByRole("table", { name: "Due days" })); expect([table.getByText("Late"), table.getByText("Done"), table.getByText("Not known yet")]).toHaveLength(3);
});

it("shows how income tax follows from the profit and lets another person approve it", async () => {
  const page = open("income-tax/p1?company=c1", [k.viewIncomeTax, k.approveIncomeTax]); const block = within(await screen.findByRole("region", { name: "Income for tax" }));
  expect(block.getByText("Capital allowances")).toBeTruthy(); expect(within(screen.getByRole("region", { name: "Still to pay" })).getByText(/125\.00/)).toBeTruthy(); expect(screen.queryByRole("button", { name: "Reject" })).toBeNull();
  await click("Approve"); await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Approve" })); await waitFor(() => expect(page.writes()).toEqual([{ method: "POST", path: "income-tax/p1/approve", body: null }])); cleanup();
  open("income-tax/p1?company=c1", [k.viewIncomeTax, k.approveIncomeTax], { "income-tax": [{ ...paper, outOfDate: true, accountsWithoutLabel: ["6100 Depreciation"] }] }); expect(await screen.findByText(/Reject it and prepare it again/)).toBeTruthy(); expect(screen.getByText(/6100 Depreciation/)).toBeTruthy();
});

it("starts a calculation from the last one and sends what is on the page", async () => {
  const page = open("income-tax/new?company=c1", [k.viewIncomeTax, k.viewTaxCodes, k.createIncomeTax]); expect(await screen.findByDisplayValue("Capital allowances")).toBeTruthy(); expect(screen.getByText(/Filled in from the last calculation/)).toBeTruthy();
  await click("Send for approval"); expect(await screen.findByText("Choose the last month")).toBeTruthy(); expect(page.writes()).toEqual([]);
  await click("Remove adjustment 1"); expect(screen.queryByDisplayValue("Capital allowances")).toBeNull();
});

it("changes how tax treats an account only with its own key", async () => {
  open("income-tax?company=c1&view=accounts", [k.viewIncomeTax]); expect(await screen.findByText("Not decided")).toBeTruthy(); expect(screen.queryByRole("combobox", { name: "Tax treatment of Depreciation" })).toBeNull(); cleanup();
  const page = open("income-tax?company=c1&view=accounts", [k.viewIncomeTax, k.editTaxLabels]); await pick("Tax treatment of Depreciation", "Left out"); await waitFor(() => expect(page.writes()).toEqual([{ method: "PUT", path: "account-labels/a9", body: { label: 1 } }]));
});

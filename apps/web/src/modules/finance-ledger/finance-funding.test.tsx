// @vitest-environment jsdom
import type { ReactElement } from "react";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, Outlet, RouterProvider } from "react-router";
import { afterEach, expect, it, vi } from "vitest";
import { ApiProvider } from "@/shared/api/api-provider";
import { SessionProvider } from "@/shared/auth/session-provider";
import { PageSearchProvider } from "@/shared/search/page-search";
import { forgetSession, rememberSession, stubBackend, testUserId } from "@/test/backend";
import { modules } from "../registry";
import { canAccess, routeAccessRule } from "../registry-model";
import { CovenantsPage } from "./components/covenants-page";
import { FacilitiesPage } from "./components/facilities-page";
import { FundingDetailPage } from "./components/funding-detail-page";
import { FundingDuePage } from "./components/funding-due-page";
import { FundingListPage } from "./components/funding-list-page";
import { FundingPaymentsPage } from "./components/funding-payments-page";
import { FundingProofPage } from "./components/funding-proof-page";
import { FundingSettingsPage } from "./components/funding-settings-page";
import { factTypeLabel } from "./lib/facts";
import { fundingSchema, nextSteps, registers } from "./lib/funding";
import { bankStepSchema, fundingFormSchema, linesOf } from "./lib/funding-forms";
import { ledgerKeys as k, roleLabel } from "./lib/ledger";

HTMLElement.prototype.hasPointerCapture = () => false;
HTMLElement.prototype.setPointerCapture = () => {};
HTMLElement.prototype.releasePointerCapture = () => {};
HTMLElement.prototype.scrollIntoView = () => {};
// Several of these open a page many times, which takes longer on a busy computer.
vi.setConfig({ testTimeout: 30_000 });
afterEach(() => { cleanup(); forgetSession(); });

const dollar = { id: "usd", name: "US Dollar", symbol: "$" }; const cedi = { id: "ghs", name: "Ghanaian Cedi", symbol: "GH₵" };
const company = { id: "c1", legalName: "Practice Pharma", kind: 0, ledgerCurrency: dollar, ledgerDecimals: 2, rateMaxAgeDays: 7, firstDate: "2026-01-01", lastDate: "2026-12-31", version: 1, periods: [], stockCostMethod: 0, stockCostMethodFixed: false };
const waits = { status: 0, createdById: "someone", createdBy: "Ada Mensah", decidedBy: null, decisionReason: null }; const agreed = { ...waits, status: 1, decidedBy: "Kofi Boateng" };
const terms = { id: "t1", version: 1, fromDate: "2026-01-10", amount: 1000, endDate: "2027-12-10", rate: 12, referenceRate: null, instalments: [], onDemand: false, tolerancePercent: 0, latestShipmentOn: null, reason: null, waitsForBank: false, confirmedOn: null, confirmationReference: null, ...agreed };
const base = { id: "f1", number: "LOAN-1", purpose: "Working capital", bank: "First Bank", beneficiary: null, currency: dollar, amount: 1000, open: 600, startDate: "2026-01-10", endDate: "2027-12-10", bankReference: null, facilityId: null, facility: null, security: null, relatedParty: false, variable: false, revolving: false,
  dayBasis: 0, plan: 0, repayEveryMonths: 0, interestEveryMonths: 1, pays: null, paidBy: [], deferredDays: 0, marginPercent: 0, papers: [], guarantee: null, appliedOn: null, issuedOn: null, closedOn: null, closingEvidence: null, current: terms, terms: [terms], ledgerCurrency: dollar, balances: [], interestThrough: "2026-01-31",
  schedule: [], steps: [], payments: [], currencies: [dollar, cedi], documents: [], orders: [], ...agreed };
const loan = { ...base, kind: 0 }; const credit = { ...base, kind: 2, number: "LC-1", beneficiary: "Good Supplier", marginPercent: 10, status: 3, issuedOn: "2026-01-12", balances: [{ role: 71, amount: 100, ledger: 100 }] }; const guarantee = { ...credit, kind: 4, number: "BG-1", guarantee: 1 };
const papers = { id: "d1", reference: "DOC-1", receivedOn: "2026-02-01", replyBy: "2026-02-06", amount: 500, differences: [] as string[], status: 0, answeredOn: null, dueOn: null, answerReason: null, createdById: "someone", createdBy: "Ada Mensah", answeredBy: null, shipment: null };
const nextTerms = { ...terms, id: "t2", version: 2, amount: 1500, reason: "More room", ...waits };
const payment = { id: "p1", kind: 0, fundingId: "f1", fundingKind: 0, facilityId: null, documentsId: null, for: "LOAN-1", bank: "First Bank", date: "2026-02-10", amount: 110, currency: "$", bankAmount: null, bankCurrency: null, reference: "ADV-7", note: null, parts: [{ name: "principal", amount: 100 }, { name: "interest", amount: 10 }], createdAt: "2026-02-10T09:00:00Z", ...waits };
const limit = { id: "l1", version: 1, fromDate: "2026-01-01", limit: 5000, expiresOn: "2026-12-31", reason: null };
const facility = { id: "x1", name: "Import line", reference: null, bank: "First Bank", currency: dollar, security: null, warnAtPercent: 80, closedOn: null, limit: 5000, expiresOn: "2026-12-31", used: 1000, reserved: 500, available: 3500, rateMissing: null, warn: false, limits: [{ ...limit, ...agreed }], uses: [] };
const covenant = { id: "v1", name: "Debt to equity", for: "Import line", measure: 1, atLeast: false, limit: 2, warnWithinPercent: 10, value: 1.5, state: 0, nextTestOn: "2026-01-31", owner: "Ada Mensah", endedOn: null, tests: [] };
const settings = { dueSoonDays: 30, interestCheckPercent: 1, rateCheckPercent: 5, versions: [] as object[] }; const version = { id: "s1", version: 1, dueSoonDays: 45, interestCheckPercent: 2, rateCheckPercent: 5, reason: "Longer view", createdAt: "2026-02-01T09:00:00Z", decidedAt: null, ...waits };
const lists = { names: [{ id: "b1", name: "First Bank" }], currencies: [dollar, cedi], facilities: [{ id: "x1", name: "Import line", bankId: "b1", currencyId: "usd" }], credits: [] };
const page = (...data: object[]) => ({ data, pageIndex: 1, pageCount: 1, totalRecordCount: data.length, numberOfPagesToShow: 5, startPageIndex: 1, stopPageIndex: 1 });

interface Call { method: string; path: string; query: string; body: object | null }
interface Answers { record?: object; facility?: object; covenant?: object; settings?: object; due?: object[]; proof?: object; payment?: object; refuse?: string[] }
const pages: Record<string, ReactElement> = { "loans/:id": <FundingDetailPage register={registers.loans} />, "trade-credits/:id": <FundingDetailPage register={registers.credits} />, "guarantees/:id": <FundingDetailPage register={registers.guarantees} />, loans: <FundingListPage register={registers.loans} />, "trade-credits": <FundingListPage register={registers.credits} />,
  guarantees: <FundingListPage register={registers.guarantees} />, facilities: <FacilitiesPage />, "funding-payments": <FundingPaymentsPage />, "funding-due": <FundingDuePage />, "funding-proof": <FundingProofPage />, covenants: <CovenantsPage />, "funding-settings": <FundingSettingsPage /> };
function open(address: string, permissions: string[], answers: Answers = {}) {
  const backend = stubBackend({ permissions: [k.viewCompanies, ...permissions] }); const session = backend.fetcher.getMockImplementation();
  rememberSession(); const calls: Call[] = []; const refusals = [...answers.refuse ?? []];
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const url = new URL(input.url); const root = "/api/v1/finance-ledger/";
    if (!url.pathname.startsWith(root)) return session ? session(input, init) : new Response(null, { status: 404 });
    const path = url.pathname.slice(root.length).replace("companies/c1/", ""); const sent = input.body ? await input.clone().text() : "";
    calls.push({ method: input.method, path, query: url.search, body: sent ? JSON.parse(sent) : null });
    if (input.method !== "GET") { const code = refusals.shift(); return code ? Response.json({ errors: [{ code, description: `Refused: ${code}` }] }, { status: 409 }) : Response.json("new-id"); }
    if (path === "companies") return Response.json([company]);
    if (path.endsWith("/position")) return Response.json({ principal: 600, due: 100, interest: 7.4, feesLeft: 0 });
    if (path === "loans/suppliers") return Response.json([{ id: "b2", name: "Good Supplier" }]);
    if (path === "covenants/options") return Response.json({ people: [{ id: "u1", name: "Ada Mensah" }], facilities: [], loans: [] });
    if (path.endsWith("/options")) return Response.json(lists);
    if (/^(loans|trade-credits|guarantees)$/.test(path)) return Response.json(page(answers.record ?? loan));
    if (/^(loans|trade-credits|guarantees)\//.test(path)) return Response.json(answers.record ?? loan);
    if (path === "facilities") return Response.json([answers.facility ?? facility]);
    if (path === "funding-payments") return Response.json(page(answers.payment ?? payment));
    if (path === "funding-due") return Response.json(answers.due ?? []);
    if (path === "funding-proof") return Response.json(answers.proof ?? { asOf: "2026-02-28", currency: dollar, agrees: true, rows: [] });
    if (path === "funding-settings") return Response.json(answers.settings ?? settings);
    if (path === "covenants") return Response.json([answers.covenant ?? covenant]);
    return new Response(null, { status: 404 });
  });
  const router = createMemoryRouter([{ element: <PageSearchProvider><Outlet /></PageSearchProvider>, children: Object.entries(pages).map(([path, element]) => ({ path: `/finance-ledger/${path}`, element })) }], { initialEntries: [`/finance-ledger/${address}${address.includes("?") ? "&" : "?"}company=c1`] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return { calls, router, writes: () => calls.filter((call) => call.method !== "GET").map(({ method: _method, query: _query, ...call }) => call) };
}
const click = async (name: string | RegExp) => { await userEvent.click(await screen.findByRole("button", { name })); };
const act = async (menu: string, name: string) => { await click(menu); await userEvent.click(await screen.findByRole("menuitem", { name })); };
const type = async (name: string | RegExp, text: string, role = "textbox") => { const box = within(await screen.findByRole("dialog")).getByRole(role, { name }); await userEvent.clear(box); await userEvent.type(box, text); };
/** The cross of a dialog is also named "Close", so the button that sends the form goes first. */
const send = async (name: string) => { const found = within(await screen.findByRole("dialog")).getAllByRole("button", { name }); const button = found.find((item) => item.getAttribute("type") === "submit") ?? found[0]; if (button) await userEvent.click(button); };
const all = Object.values(k); const without = (...keys: string[]) => all.filter((item) => !keys.includes(item));

it("opens each page with its own key and never without it", () => {
  const can = (path: string, permissions: string[]) => { const rule = routeAccessRule(modules, `/finance-ledger/${path}`); return rule !== null && canAccess(rule, { state: "authenticated", permissions: new Set(permissions), departmentType: null }); };
  const rows: [string, string][] = [["loans", k.viewLoans], ["loans/f1", k.viewLoans], ["trade-credits", k.viewCredits], ["trade-credits/f1", k.viewCredits], ["guarantees", k.viewGuarantees], ["guarantees/f1", k.viewGuarantees], ["facilities", k.viewFacilities], ["funding-payments", k.viewFundingPayments],
    ["funding-due", k.viewFundingDue], ["funding-proof", k.viewFundingProof], ["covenants", k.viewCovenants], ["funding-settings", k.viewFundingSettings]];
  for (const [path, key] of rows) { expect(can(path, [k.viewCompanies, key]), path).toBe(true); expect(can(path, without(key)), path).toBe(false); expect(can(path, without(k.viewCompanies)), path).toBe(false); }
});

it("names the new uses and facts by the server's number", () => {
  expect([roleLabel(65), roleLabel(71), roleLabel(74)]).toEqual(["Loans due after a year", "Deposits held by banks", "Guarantees called by others"]);
  for (const number of [90, 91, 92, 93, 94, 95, 96, 98, 99]) expect(factTypeLabel(number), String(number)).not.toBe("Other");
  expect(factTypeLabel(97)).toBe("Other");
});

it("offers the next step that fits where a record stands", () => {
  const next = (record: object) => { const can = nextSteps(fundingSchema.parse(record)); return Object.entries(can).filter(([, yes]) => yes).map(([name]) => name); };
  expect(next(loan)).toEqual(["draw", "repay", "interest", "fee", "terms", "close"]); expect(next({ ...loan, status: 0 })).toEqual([]);
  expect(next({ ...loan, kind: 1, pays: { id: "f2", number: "LC-1", kind: 2, status: 3, available: 100 } })).not.toContain("draw");
  expect(next({ ...credit, status: 1 })).toContain("apply"); expect(next({ ...credit, status: 1 })).not.toContain("receive"); expect(next({ ...credit, status: 2 })).toContain("issue"); expect(next(credit)).toEqual(["margin", "marginReturn", "receive", "fee", "terms", "close"]);
  expect(next({ ...credit, kind: 3, status: 1, marginPercent: 0, balances: [] })).toEqual(["receive", "fee", "terms", "close"]); expect(next(guarantee)).toContain("call"); expect(next({ ...credit, terms: [terms, nextTerms] })).not.toContain("terms");
});

it("checks what a person enters before it is sent", () => {
  const step = { date: new Date(2026, 1, 10), reference: "ADV-7", note: "", bankCurrency: null, bankAmount: null, confirmInterest: false, confirmRate: false, amount: null, interest: null, charge: null, early: false, closes: false, feeKept: null, spreadFee: false, supplier: null, use: null, fromMargin: null, loan: null, fromLoan: null };
  const wrong = (kind: "repay" | "fee" | "papers", more: object) => bankStepSchema(kind).safeParse({ ...step, ...more }).error?.issues.map((issue) => issue.path[0]) ?? [];
  expect(wrong("repay", {})).toEqual(["amount"]); expect(wrong("repay", { interest: 5 })).toEqual([]); expect(wrong("repay", { interest: 5, charge: -1 })).toContain("charge"); expect(wrong("fee", { amount: Number.NaN })).toContain("amount");
  expect(wrong("fee", { amount: 5, bankAmount: 60 })).toEqual(["bankCurrency"]); expect(wrong("fee", { amount: 5, bankCurrency: { value: "ghs", label: "GH₵" } })).toEqual(["bankAmount"]); expect(wrong("papers", { fromLoan: 5 })).toEqual(["loan"]);
  const pick = (value: number) => ({ value: String(value), label: "x" }); const day = new Date(2026, 1, 1); const later = new Date(2026, 5, 1);
  const form = { kind: pick(0), number: "L", bankReference: "", purpose: "P", facility: null, bank: pick(1), beneficiary: null, currency: pick(1), startDate: day, dayBasis: pick(0), plan: pick(0), repayEveryMonths: 1, interestEveryMonths: 1, firstRepaymentOn: null, pays: null, variable: false, revolving: false, relatedParty: false, deferredDays: 0, marginPercent: null, replyDays: 5,
    papers: "", guarantee: null, orders: [], security: "", amount: 100, endDate: later, rate: null, referenceRate: "", tolerancePercent: null, latestShipmentOn: null, onDemand: false, instalments: [] as object[] };
  const bad = (more: object) => fundingFormSchema.safeParse({ ...form, ...more }).error?.issues.map((issue) => issue.path[0]) ?? [];
  expect(bad({})).toEqual([]); expect(bad({ bank: null })).toEqual(["bank"]); expect(bad({ endDate: day })).toEqual(["endDate"]); expect(bad({ variable: true })).toEqual(["referenceRate"]); expect(bad({ kind: pick(2) })).toEqual(["beneficiary"]); expect(bad({ kind: pick(4), beneficiary: pick(1) })).toEqual(["guarantee"]);
  expect(bad({ plan: pick(3) })).toEqual(["instalments"]); expect(bad({ plan: pick(3), instalments: [{ dueOn: later, principal: 60 }] })).toEqual(["instalments"]); expect(bad({ plan: pick(3), instalments: [{ dueOn: day, principal: 60 }, { dueOn: later, principal: 40 }] })).toEqual([]);
  expect(linesOf(" Invoice \n\n Bill of lading ")).toEqual(["Invoice", "Bill of lading"]);
});

it("lists one register, and adds a loan that waits for another person", async () => {
  const { calls, router, writes } = open("loans", all); expect(await screen.findByText("LOAN-1")).toBeTruthy(); expect(calls.some((call) => call.path === "trade-credits" || call.path === "guarantees")).toBe(false);
  await click("New loan"); await send("Send for approval"); expect(await screen.findByText("Give it a number")).toBeTruthy(); expect(writes()).toHaveLength(0);
  await type(/^Number/, "LOAN-2"); await type(/What it is for/, "New line"); await type(/^Amount/, "2500", "spinbutton");
  await userEvent.click(screen.getByRole("combobox", { name: /^Facility/ })); await userEvent.click(await screen.findByRole("option", { name: "Import line" }));
  await send("Send for approval"); expect(await screen.findByText("Choose the last day")).toBeTruthy(); expect(writes()).toHaveLength(0); expect(router.state.location.pathname).toBe("/finance-ledger/loans");
});

it("asks for every repayment of a loan with a plan of its own", async () => {
  open("loans", all); await click("New loan"); expect(screen.queryByRole("button", { name: "Add repayment" })).toBeNull();
  await userEvent.click(await screen.findByRole("combobox", { name: /^Repaid/ })); await userEvent.click(await screen.findByRole("option", { name: "By a plan of its own" }));
  await click("Add repayment"); await click("Add repayment"); await type("Amount of repayment 1", "60", "spinbutton"); await type("Amount of repayment 2", "40", "spinbutton"); expect(screen.getByText("Together 100")).toBeTruthy();
  await click("Remove repayment 2"); expect(screen.getByText("Together 60")).toBeTruthy(); await send("Send for approval"); expect(await screen.findByText("Give each repayment a day and an amount above zero")).toBeTruthy();
});

it("sends a repayment with the bank's figures, and asks before it accepts a difference", async () => {
  const { writes } = open("loans/f1", all, { refuse: ["FinanceLedger.InterestDiffers"] });
  await act("Record", "Repayment"); expect(await screen.findByText("Interest worked out")).toBeTruthy(); expect(screen.getByText("$ 7.40")).toBeTruthy(); expect(screen.queryByRole("checkbox", { name: /interest is right/ })).toBeNull();
  await type(/Number of the bank's advice/, "ADV-7"); await type(/Repaid of the loan/, "100", "spinbutton"); await type(/^Interest/, "10", "spinbutton"); await send("Send for approval");
  await userEvent.click(await screen.findByRole("checkbox", { name: /interest is right/ })); await send("Send for approval"); await waitFor(() => expect(writes()).toHaveLength(2));
  const [first, second] = writes(); expect(first).toMatchObject({ path: "loans/f1/repayments", body: { reference: "ADV-7", principal: 100, interest: 10, charge: 0, early: false, closes: false, confirmInterest: false, confirmRate: false, bankCurrencyId: null, bankAmount: null } });
  expect(second?.body).toEqual({ ...first?.body, confirmInterest: true });
});

it("sends every step of a bank to the address of its own record", async () => {
  const fee = async (address: string, record: object) => { const { writes } = open(address, all, { record }); await act("Record", "Fee of the bank"); await type(/Number of the bank's advice/, "ADV-1"); await type(/^Fee/, "5", "spinbutton"); await send("Send for approval"); await waitFor(() => expect(writes()).toHaveLength(1)); const [call] = writes(); cleanup(); return call; };
  expect(await fee("loans/f1", loan)).toMatchObject({ path: "loans/f1/fees", body: { amount: 5, use: 0 } }); expect((await fee("trade-credits/f1", credit))?.path).toBe("trade-credits/f1/fees"); expect((await fee("guarantees/f1", guarantee))?.path).toBe("guarantees/f1/fees");
  const amount = async (address: string, record: object, item: string, label: RegExp, button: string) => { const { writes } = open(address, all, { record }); await act("Record", item); await type(/Number of the bank's advice/, "ADV-1"); await type(label, "50", "spinbutton"); await send(button); await waitFor(() => expect(writes()).toHaveLength(1)); const [call] = writes(); cleanup(); return call; };
  expect(await amount("loans/f1", loan, "Money drawn", /^Amount drawn/, "Post")).toMatchObject({ path: "loans/f1/drawings", body: { amount: 50, feeKept: 0, spreadFee: false, supplierId: null } });
  expect((await amount("trade-credits/f1", credit, "Deposit paid", /^Deposit/, "Send for approval"))?.path).toBe("trade-credits/f1/margin"); expect((await amount("guarantees/f1", guarantee, "Deposit paid", /^Deposit/, "Send for approval"))?.path).toBe("guarantees/f1/margin");
  expect((await amount("trade-credits/f1", credit, "Deposit returned", /^Returned/, "Post"))?.path).toBe("trade-credits/f1/margin-returns"); expect((await amount("guarantees/f1", guarantee, "Deposit returned", /^Returned/, "Post"))?.path).toBe("guarantees/f1/margin-returns");
  expect(await amount("guarantees/f1", guarantee, "Called guarantee", /^Amount called/, "Send for approval")).toMatchObject({ path: "guarantees/f1/calls", body: { amount: 50, fromMargin: 0 } });
}, 60_000);

it("takes papers in, answers them and pays them", async () => {
  const received = open("trade-credits/f1", all, { record: credit }); await act("Record", "Papers from the bank"); await type(/Number of the bank's advice/, "DOC-2"); await type(/^Amount/, "500", "spinbutton"); await type(/Where they differ/, "Late shipment\nNo stamp"); await send("Record papers");
  await waitFor(() => expect(received.writes()).toHaveLength(1)); expect(received.writes()[0]).toMatchObject({ path: "trade-credits/f1/documents", body: { reference: "DOC-2", amount: 500, shipmentId: null, differences: ["Late shipment", "No stamp"] } }); cleanup();
  const good = open("trade-credits/f1", all, { record: { ...credit, documents: [papers] } }); await act("Actions for papers DOC-1", "Accept"); await send("Accept"); await waitFor(() => expect(good.writes()[0]?.path).toBe("trade-credits/f1/documents/d1/accept")); cleanup();
  const differs = open("trade-credits/f1", all, { record: { ...credit, documents: [{ ...papers, differences: ["Late shipment"] }] } }); await act("Actions for papers DOC-1", "Accept with differences"); await send("Accept"); expect(await screen.findByText("Give the reason")).toBeTruthy(); expect(differs.writes()).toHaveLength(0);
  await type(/^Reason/, "Agreed with sales"); await send("Accept"); await waitFor(() => expect(differs.writes()[0]).toMatchObject({ path: "trade-credits/f1/documents/d1/accept-differences", body: { reason: "Agreed with sales" } })); cleanup();
  const paid = open("trade-credits/f1", all, { record: { ...credit, documents: [{ ...papers, status: 1, dueOn: "2026-02-10" }] } }); await act("Actions for papers DOC-1", "Record payment"); await type(/Number of the bank's advice/, "ADV-9"); await type(/Paid from the deposit/, "50", "spinbutton"); await send("Send for approval");
  await waitFor(() => expect(paid.writes()[0]).toMatchObject({ path: "trade-credits/f1/documents/d1/payments", body: { reference: "ADV-9", fromMargin: 50, loanId: null, fromLoan: 0 } })); cleanup();
  open("trade-credits/f1", all, { record: { ...credit, documents: [{ ...papers, status: 1 }], payments: [{ ...payment, documentsId: "d1", kind: 3 }] } }); expect(await screen.findByText("Payment waits for approval")).toBeTruthy(); expect(screen.queryByRole("button", { name: "Actions for papers DOC-1" })).toBeNull();
}, 60_000);

it("records what the bank did and changes terms through a second person", async () => {
  const apply = open("trade-credits/f1", all, { record: { ...credit, status: 1 } }); await act("Record", "Sent to the bank"); await send("Record"); await waitFor(() => expect(apply.writes()[0]).toMatchObject({ path: "trade-credits/f1/apply", body: { reference: null } })); cleanup();
  const issue = open("guarantees/f1", all, { record: { ...guarantee, status: 2 } }); await act("Record", "Issued by the bank"); await send("Record"); expect(await screen.findByText("Give the number of the bank")).toBeTruthy(); await type(/Number the bank gave it/, "BG/77"); await send("Record"); await waitFor(() => expect(issue.writes()[0]).toMatchObject({ path: "guarantees/f1/issue", body: { reference: "BG/77" } })); cleanup();
  const change = open("loans/f1", all); await act("Change", "Change the terms"); await type(/^Amount/, "1500", "spinbutton"); await type(/^Reason/, "More room"); await send("Send for approval"); await waitFor(() => expect(change.writes()[0]).toMatchObject({ path: "loans/f1/terms", body: { amount: 1500, endDate: "2027-12-10", rate: 12, reason: "More room", instalments: [] } })); cleanup();
  const decide = open("loans/f1?tab=terms", all, { record: { ...loan, terms: [nextTerms, terms] } }); await act("Actions for version 2", "Approve"); await send("Approve"); await waitFor(() => expect(decide.writes()).toEqual([{ path: "loans/f1/terms/t2/approve", body: null }])); cleanup();
  const confirm = open("trade-credits/f1?tab=terms", all, { record: { ...credit, terms: [{ ...nextTerms, ...agreed, waitsForBank: true }, terms] } }); await act("Actions for version 2", "Confirmed by the bank"); await type(/Number of the bank's advice/, "AM-1"); await send("Record"); await waitFor(() => expect(confirm.writes()[0]).toMatchObject({ path: "trade-credits/f1/terms/t2/confirm", body: { reference: "AM-1" } })); cleanup();
  const close = open("guarantees/f1", all, { record: guarantee }); await act("Change", "Close"); await type(/Letter of the bank/, "Letter 5"); await send("Close"); await waitFor(() => expect(close.writes()[0]).toMatchObject({ path: "guarantees/f1/close", body: { evidence: "Letter 5" } }));
}, 60_000);

it("posts interest for one loan and the month end for all", async () => {
  const one = open("loans/f1", all); await act("Record", "Interest up to a day"); await send("Post"); await waitFor(() => expect(one.writes()[0]?.path).toBe("loans/f1/interest")); cleanup();
  const every = open("loans", all); await click("Post the month end"); await send("Post"); await waitFor(() => expect(every.writes()[0]?.path).toBe("loans/month-end"));
});

it("shows the money that waits, and lets another person post it", async () => {
  const { calls, writes } = open("funding-payments", all); expect(await screen.findByText("Loan 100.00, Interest 10.00")).toBeTruthy();
  await act("Actions for repayment for LOAN-1", "Approve and post"); await send("Approve and post"); await waitFor(() => expect(writes()).toEqual([{ path: "funding-payments/p1/approve", body: null }]));
  await click("Rejected"); await waitFor(() => expect(calls.some((call) => call.path === "funding-payments" && new URLSearchParams(call.query).get("status") === "2")).toBe(true)); cleanup();
  const other = open("funding-payments", all); await act("Actions for repayment for LOAN-1", "Reject"); await type(/^Reason/, "Wrong day"); await send("Reject"); await waitFor(() => expect(other.writes()).toEqual([{ path: "funding-payments/p1/reject", body: { reason: "Wrong day" } }]));
});

it("shows what is due, the late ones marked, and what the ledger says", async () => {
  const due = { kind: 0, dueOn: "2026-02-10", late: true, name: "LOAN-1", with: "First Bank", amount: 100, currency: "$", recordId: "f1", recordKind: 0 };
  open("funding-due", all, { due: [due, { ...due, kind: 2, late: false, name: "Import line", recordKind: null, recordId: "x1" }] }); expect(await screen.findByText("One day has passed.")).toBeTruthy(); expect(screen.getByRole("link", { name: "LOAN-1" }).getAttribute("href")).toContain("/finance-ledger/loans/f1"); expect(screen.getByRole("link", { name: "Import line" }).getAttribute("href")).toContain("/finance-ledger/facilities"); cleanup();
  open("funding-due", without(k.viewLoans), { due: [due] }); expect(await screen.findByText("LOAN-1")).toBeTruthy(); expect(screen.queryByRole("link", { name: "LOAN-1" })).toBeNull(); cleanup();
  const row = { role: 65, account: "2500 Loans", register: -600, byHand: 0, ledger: -600 };
  open("funding-proof", all, { proof: { asOf: "2026-02-28", currency: dollar, agrees: true, rows: [row] } }); expect(await screen.findByText("Every loan, credit and guarantee agrees with the ledger.")).toBeTruthy(); cleanup();
  open("funding-proof", all, { proof: { asOf: "2026-02-28", currency: dollar, agrees: false, rows: [{ ...row, ledger: -590 }] } }); expect(await screen.findByText(/^They do not agree with the ledger/)).toBeTruthy();
});

it("shows the server's reason in place of a page it refuses", async () => {
  open("loans/f1", all, { record: { number: "LOAN-1" } }); expect(await screen.findByText("This record could not be read.")).toBeTruthy();
});

/** Opens a menu and tells whether it holds the item. A menu without items has no button at all. */
async function offers(menu: string | null, name: string, settled: string | RegExp) {
  await screen.findAllByText(settled); const button = screen.queryByRole("button", { name: menu ?? name }); if (!button) return false; if (menu === null) return true;
  await userEvent.click(button); await screen.findAllByRole("menuitem"); const found = screen.queryByRole("menuitem", { name }) !== null; await userEvent.keyboard("{Escape}"); return found;
}
type Case = [key: string, address: string, menu: string | null, item: string, answers?: Answers, settled?: string | RegExp];
const waitingLimit = { facility: { ...facility, limits: [{ ...limit, ...waits }] } }; const twoTerms = (record: object) => ({ record: { ...record, terms: [nextTerms, terms] } }); const waitingRecord = (record: object) => ({ record: { ...record, status: 0 } }); const withPapers = (more: object = {}) => ({ record: { ...credit, documents: [{ ...papers, ...more }] } });
const cases: Record<string, { view: string; rows: Case[] }> = {
  loans: { view: k.viewLoans, rows: [
    [k.createLoan, "loans", null, "New loan"], [k.postInterest, "loans", null, "Post the month end"], [k.postInterest, "loans/f1", "Record", "Interest up to a day"], [k.approveLoan, "loans/f1", null, "Approve", waitingRecord(loan)], [k.rejectLoan, "loans/f1", null, "Reject", waitingRecord(loan)], [k.editLoanTerms, "loans/f1", "Change", "Change the terms"],
    [k.approveLoanTerms, "loans/f1?tab=terms", "Actions for version 2", "Approve", twoTerms(loan)], [k.rejectLoanTerms, "loans/f1?tab=terms", "Actions for version 2", "Reject", twoTerms(loan)], [k.closeLoan, "loans/f1", "Change", "Close"], [k.drawLoan, "loans/f1", "Record", "Money drawn"], [k.repayLoan, "loans/f1", "Record", "Repayment"], [k.bankFee, "loans/f1", "Record", "Fee of the bank"]] },
  credits: { view: k.viewCredits, rows: [
    [k.createCredit, "trade-credits", null, "New trade credit"], [k.approveCredit, "trade-credits/f1", null, "Approve", waitingRecord(credit)], [k.rejectCredit, "trade-credits/f1", null, "Reject", waitingRecord(credit)], [k.editCreditTerms, "trade-credits/f1", "Change", "Change the terms", { record: credit }], [k.approveCreditTerms, "trade-credits/f1?tab=terms", "Actions for version 2", "Approve", twoTerms(credit)],
    [k.rejectCreditTerms, "trade-credits/f1?tab=terms", "Actions for version 2", "Reject", twoTerms(credit)], [k.creditBankStep, "trade-credits/f1", "Record", "Sent to the bank", { record: { ...credit, status: 1 } }], [k.closeCredit, "trade-credits/f1", "Change", "Close", { record: credit }], [k.receivePapers, "trade-credits/f1", "Record", "Papers from the bank", { record: credit }],
    [k.acceptPapers, "trade-credits/f1", "Actions for papers DOC-1", "Accept", withPapers()], [k.acceptDifferences, "trade-credits/f1", "Actions for papers DOC-1", "Accept with differences", withPapers({ differences: ["Late"] })], [k.refusePapers, "trade-credits/f1", "Actions for papers DOC-1", "Refuse", withPapers()], [k.payPapers, "trade-credits/f1", "Actions for papers DOC-1", "Record payment", withPapers({ status: 1 })],
    [k.payMargin, "trade-credits/f1", "Record", "Deposit paid", { record: credit }], [k.returnMargin, "trade-credits/f1", "Record", "Deposit returned", { record: credit }]] },
  guarantees: { view: k.viewGuarantees, rows: [
    [k.createGuarantee, "guarantees", null, "New guarantee"], [k.approveGuarantee, "guarantees/f1", null, "Approve", waitingRecord(guarantee)], [k.rejectGuarantee, "guarantees/f1", null, "Reject", waitingRecord(guarantee)], [k.editGuaranteeTerms, "guarantees/f1", "Change", "Change the terms", { record: guarantee }], [k.approveGuaranteeTerms, "guarantees/f1?tab=terms", "Actions for version 2", "Approve", twoTerms(guarantee)],
    [k.rejectGuaranteeTerms, "guarantees/f1?tab=terms", "Actions for version 2", "Reject", twoTerms(guarantee)], [k.guaranteeBankStep, "guarantees/f1", "Record", "Sent to the bank", { record: { ...guarantee, status: 1 } }], [k.closeGuarantee, "guarantees/f1", "Change", "Close", { record: guarantee }], [k.callGuarantee, "guarantees/f1", "Record", "Called guarantee", { record: guarantee }]] },
  facilities: { view: k.viewFacilities, rows: [
    [k.createFacility, "facilities", null, "New facility", {}, "Import line"], [k.editFacilityLimit, "facilities", "Actions for Import line", "Change the limit", {}, "Import line"], [k.closeFacility, "facilities", "Actions for Import line", "Close", {}, "Import line"], [k.bankFee, "facilities", "Actions for Import line", "Record a fee of the bank", {}, "Import line"],
    [k.approveFacilityLimit, "facilities", "Actions for Import line", "Approve the limit", waitingLimit, "Import line"], [k.rejectFacilityLimit, "facilities", "Actions for Import line", "Reject the limit", waitingLimit, "Import line"]] },
  payments: { view: k.viewFundingPayments, rows: [[k.approveFundingPayment, "funding-payments", "Actions for repayment for LOAN-1", "Approve and post"], [k.rejectFundingPayment, "funding-payments", "Actions for repayment for LOAN-1", "Reject"]] },
  promises: { view: k.viewCovenants, rows: [[k.createCovenant, "covenants", null, "New promise", {}, "Debt to equity"], [k.confirmCovenant, "covenants", "Actions for Debt to equity", "Confirm the test", {}, "Debt to equity"], [k.endCovenant, "covenants", "Actions for Debt to equity", "End", {}, "Debt to equity"]] },
  settings: { view: k.viewFundingSettings, rows: [[k.editFundingSettings, "funding-settings", null, "Change the settings", {}, "Settings now"], [k.approveFundingSettings, "funding-settings", "Actions for version 1", "Approve", { settings: { ...settings, versions: [version] } }, "Settings now"], [k.rejectFundingSettings, "funding-settings", "Actions for version 1", "Reject", { settings: { ...settings, versions: [version] } }, "Settings now"]] },
};
for (const [name, { view, rows }] of Object.entries(cases)) it(`offers each step of ${name} only with its own key`, async () => {
  for (const [key, address, menu, item, answers = {}, settled = /^(LOAN|LC|BG)-1$/] of rows) {
    open(address, [view, key], answers); expect(await offers(menu, item, settled), `with ${key}`).toBe(true); cleanup();
    open(address, without(key), answers); expect(await offers(menu, item, settled), `without ${key}`).toBe(false); cleanup();
  }
}, 90_000);

it("tests every key of this area", () => {
  const start = all.indexOf(k.viewLoans); const own = all.slice(start).filter((key) => /Finance(Loan|TradeCredit|TradeDocument|Guarantee|Facilit|BankFee|Margin|Funding|Covenant)/.test(key)); expect(own).toHaveLength(57);
  const tested = new Set(Object.values(cases).flatMap((group) => [group.view, ...group.rows.map(([key]) => key)])); expect(own.filter((key) => !tested.has(key))).toEqual([k.viewFundingDue, k.viewFundingProof]);
});

it("does not let a person approve what they prepared", async () => {
  const same = { createdById: testUserId }; const own = async (address: string, answers: Answers, menu: string, settled: string | RegExp) => { open(address, all, answers); await offers(null, "none", settled); const button = screen.queryByRole("button", { name: menu }); if (button) await userEvent.click(button); const has = screen.queryByRole("menuitem", { name: /^Approve/ }); cleanup(); return { button, has }; };
  expect((await own("funding-payments", { payment: { ...payment, ...same } }, "Actions for repayment for LOAN-1", "LOAN-1")).has).toBeNull(); expect((await own("facilities", { facility: { ...facility, limits: [{ ...limit, ...waits, ...same }] } }, "Actions for Import line", "Import line")).has).toBeNull();
  expect((await own("funding-settings", { settings: { ...settings, versions: [{ ...version, ...same }] } }, "Actions for version 1", "Settings now")).has).toBeNull(); expect((await own("loans/f1", { record: { ...loan, status: 0, ...same } }, "Approve", /^LOAN-1$/)).button).toBeNull();
  // The company let one person decide these. A payment of the bank and the settings always take two.
  const alone = { ...same, ownMayApprove: true };
  expect((await own("loans/f1", { record: { ...loan, status: 0, ...alone } }, "Approve", /^LOAN-1$/)).button).toBeTruthy(); expect((await own("facilities", { facility: { ...facility, limits: [{ ...limit, ...waits, ...alone }] } }, "Actions for Import line", "Import line")).has).toBeTruthy();
  expect((await own("funding-payments", { payment: { ...payment, ...alone } }, "Actions for repayment for LOAN-1", "LOAN-1")).has).toBeNull();
});

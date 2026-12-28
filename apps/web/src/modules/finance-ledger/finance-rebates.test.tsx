// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, Outlet, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import { ApiProvider } from "@/shared/api/api-provider";
import { SessionProvider } from "@/shared/auth/session-provider";
import { PageSearchProvider } from "@/shared/search/page-search";
import { forgetSession, rememberSession, stubBackend, testUserId } from "@/test/backend";
import { chooseAction, openMenu } from "@/test/menu";
import { modules } from "../registry";
import { canAccess, routeAccessRule } from "../registry-model";
import { RebateDetailPage } from "./components/rebate-detail-page";
import { RebatesPage } from "./components/rebates-page";
import { taskPage } from "./lib/closing";
import { factTypeLabel, factTypeNumber } from "./lib/facts";
import { ledgerKeys as k, roleLabel, roleNumber } from "./lib/ledger";
import { claimState, rebateFormSchema, rewardText, sized } from "./lib/rebates";
import { setupStep } from "./lib/setup";
import { partLabel } from "./lib/stock";

HTMLElement.prototype.hasPointerCapture = () => false;
HTMLElement.prototype.setPointerCapture = () => {};
HTMLElement.prototype.releasePointerCapture = () => {};
HTMLElement.prototype.scrollIntoView = () => {};
afterEach(() => { cleanup(); forgetSession(); });

const dollar = { id: "usd", name: "US Dollar", symbol: "$" };
const company = { id: "c1", legalName: "Practice Pharma", kind: 0, ledgerCurrency: dollar, ledgerDecimals: 2, rateMaxAgeDays: 7, firstDate: "2026-01-01", lastDate: "2026-12-31", version: 1, periods: [] };
const row = { id: "a1", name: "Volume rebate 2026", reference: "RB-7", supplier: "Example Chemicals", startDate: "2026-01-01", lastDay: "2026-12-31", currency: dollar, status: 1, ended: false, earned: 500, recorded: 300, claimed: 200, changeWaiting: true };
const proof = (agrees = true) => ({ asOf: "2026-06-30", currency: dollar, agrees, recorded: { rebates: 300, withoutAgreement: 0, ledger: agrees ? 300 : 310 }, claims: { rebates: 200, withoutAgreement: 0, ledger: 200 } });
const late = [{ kind: 1, agreementId: "a1", agreement: "Volume rebate 2026", supplier: "Example Chemicals", document: "REBATE-1", dueDate: "2026-05-01", daysLate: 60, currency: dollar, amount: 200 }, { kind: 0, agreementId: "a2", agreement: "Old rebate", supplier: "Example Chemicals", document: null, dueDate: "2026-06-01", daysLate: 29, currency: dollar, amount: 75 }];
const change = { id: "h1", kind: 0, claimId: null, claim: null, date: "2026-06-30", counted: 1000, expectedTotal: null, total: 500, amount: 100, reason: null, status: 0, createdById: "someone", createdBy: "Ada Mensah", decidedBy: null, decisionReason: null, reversed: false, entries: [], places: [] };
const posted = { ...change, id: "h0", status: 1, amount: 400, decidedBy: "Kojo Osei", entries: [{ id: "e1", number: 21, status: 1 }], places: [{ place: 7, value: -300 }, { place: 14, value: -100 }] };
const claim = { id: "m1", document: "REBATE-1", date: "2026-04-01", dueDate: "2026-05-01", amount: 200, extra: 0, credited: 50, writtenOff: 0, open: 150, daysLate: 60, note: null, createdBy: "Ada Mensah", reversed: false, entry: { id: "e2", number: 22, status: 1 }, credits: [{ id: "d1", date: "2026-04-20", document: "CN-9", amount: 50, createdBy: "Ada Mensah", reversed: false, entry: { id: "e3", number: 23, status: 1 } }] };
const progress = { asOf: "2026-06-30", counted: 1000, countedValue: 10000, received: 1300, waitingForQuality: 200, rejected: 100, earned: 500, steps: [{ from: 500, needed: 500, reward: 5, reached: true }, { from: 2000, needed: 2000, reward: 8, reached: false }],
  next: { needed: 2000, missing: 1000, reward: 8, rebate: 1600, forecast: true }, forecastTotal: 2016.5746, forecastRebate: 1613.26, recordedTotal: 500, recorded: 300, claimable: 300, claimedTotal: 200, claimsOpen: 150, claimBy: "2027-01-30", problem: null };
const agreement = { id: "a1", name: "Volume rebate 2026", reference: "RB-7", partyId: "p1", supplier: "Example Chemicals", startDate: "2026-01-01", endDate: "2026-12-31", currency: dollar, items: [{ key: "i1", name: "Active ingredient" }], unit: "kg", measure: 0, reward: 0, scope: 0, growthBase: null, claimDays: 30, creditDays: 30, notes: null,
  status: 1, createdById: "someone", createdBy: "Ada Mensah", decidedBy: "Kojo Osei", decisionReason: null, endedOn: null, endedBy: null, endReason: null, progress, changes: [posted], claims: [claim] };
const purchase = { batchId: "b1", batch: "RM-1", item: "Active ingredient", unit: "kg", date: "2026-02-01", reference: "GRN-4", entry: { id: "e4", number: 4, status: 1 }, received: 1300, waitingForQuality: 200, rejected: 100, counted: 1000, value: 10000, recorded: 500, problem: null };

interface Call { method: string; path: string; query: Record<string, string>; body: object | null }
interface Answers { agrees?: boolean; refuse?: string; agreement?: object }
function open(address: string, permissions: string[], answers: Answers = {}) {
  const backend = stubBackend({ permissions: [k.viewCompanies, ...permissions] }); const session = backend.fetcher.getMockImplementation();
  rememberSession(); const calls: Call[] = [];
  const page = (data: object[]) => Response.json({ data, pageIndex: 1, pageCount: 1, totalRecordCount: data.length });
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const url = new URL(input.url); const root = "/api/v1/finance-ledger/";
    if (!url.pathname.startsWith(root)) return session ? session(input, init) : new Response(null, { status: 404 });
    const path = url.pathname.slice(root.length).replace("companies/c1/", "");
    calls.push({ method: input.method, path, query: Object.fromEntries(url.searchParams), body: input.body ? await input.clone().json() : null });
    if (path === "rebates/earlier-purchases") return Response.json({ from: "2025-01-01", to: "2025-12-31", quantity: 800, value: 7600, problem: null });
    if (input.method !== "GET") return answers.refuse ? Response.json({ errors: [{ code: "FinanceLedger.Rebate", description: answers.refuse }] }, { status: 409 }) : Response.json("n1");
    if (path === "companies") return Response.json([company]);
    if (path === "currencies") return Response.json([dollar]);
    if (path === "rebates") return page([row]);
    if (path === "rebates/late") return page(late);
    if (path === "rebates/proof") return Response.json(proof(answers.agrees));
    if (path === "rebates/suppliers") return Response.json([{ id: "p1", name: "Example Chemicals", symbol: null }]);
    if (path === "rebates/items") return Response.json([{ key: "i1", name: "Active ingredient", unit: "kg" }]);
    if (path === "rebates/a1/purchases") return page([purchase]);
    if (path === "rebates/a1/accrual-preview") return Response.json({ counted: 1000, total: 500, recordedBefore: 400, amount: 100, batches: 1 });
    if (path === "rebates/a1") return Response.json({ ...agreement, ...answers.agreement });
    return new Response(null, { status: 404 });
  });
  const router = createMemoryRouter([{ element: <PageSearchProvider><Outlet /></PageSearchProvider>, children: [{ path: "/finance-ledger/rebates", element: <RebatesPage /> }, { path: "/finance-ledger/rebates/:id", element: <RebateDetailPage /> }] }], { initialEntries: [`/finance-ledger${address}`] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return { calls, router, writes: () => calls.filter((call) => call.method !== "GET"), last: (path: string) => calls.filter((call) => call.path === path).at(-1) };
}
const click = async (name: string | RegExp) => { await userEvent.click(await screen.findByRole("button", { name })); };
const all = Object.values(k);
const without = (...keys: string[]) => all.filter((item) => !keys.includes(item));
const detail = "/rebates/a1?company=c1&asOf=2026-06-30";
const changeMenu = /^Actions for Rebate recorded/; const claimMenu = "Actions for REBATE-1";

it("opens the list and an agreement with the key of the page and never without it", () => {
  const can = (path: string, permissions: string[]) => { const rule = routeAccessRule(modules, path); return rule !== null && canAccess(rule, { state: "authenticated", permissions: new Set(permissions), departmentType: null }); };
  for (const path of ["/finance-ledger/rebates", "/finance-ledger/rebates/a1"]) { expect(can(path, [k.viewCompanies, k.viewRebates])).toBe(true); expect(can(path, without(k.viewRebates))).toBe(false); expect(can(path, without(k.viewCompanies))).toBe(false); }
});

it("lists agreements on a day beside the ledger, and what is late", async () => {
  const { last, router } = open("/rebates?company=c1&asOf=2026-06-30", [k.viewRebates]);
  expect(await screen.findByText("Volume rebate 2026")).toBeTruthy(); expect(screen.getByText("A change waits for approval")).toBeTruthy(); expect(screen.getByText("$ 500.00")).toBeTruthy();
  expect(await screen.findByText("Agrees with the ledger: $ 300.00 to claim and $ 200.00 claimed.")).toBeTruthy(); expect(last("rebates")?.query).toEqual({ asOf: "2026-06-30", page: "1", pageSize: "20" });
  await click("Awaiting approval"); await waitFor(() => expect(last("rebates")?.query.status).toBe("0"));
  await click("Late"); expect(await screen.findByText("REBATE-1 is not credited")).toBeTruthy(); expect(screen.getByText("Earned, but not claimed")).toBeTruthy(); expect(screen.getByText("60")).toBeTruthy();
  expect(Object.fromEntries(new URLSearchParams(router.state.location.search))).toEqual({ company: "c1", view: "late", asOf: "2026-06-30" }); expect(screen.queryByRole("button", { name: "New agreement" })).toBeNull();
});

it("says loudly when the agreements and the ledger differ", async () => {
  open("/rebates?company=c1&asOf=2026-06-30", [k.viewRebates], { agrees: false });
  expect((await screen.findByText(/^Does not agree with the ledger/)).textContent).toContain("the agreements say $ 300.00, the account $ 310.00");
});

it("shows progress, the next step and the claims, and links entries only with their key", async () => {
  open(detail, [k.viewRebates, k.viewEntries]);
  expect(await screen.findByText("1,000 kg more brings the next step: 8%, about $ 1,600.00 in all. At the pace so far it is reached.")).toBeTruthy(); expect(screen.getByText("200 kg waits for quality · 100 kg rejected")).toBeTruthy();
  const claims = within(screen.getByRole("table", { name: "Claims" })); expect(claims.getByText("60 days late")).toBeTruthy(); expect(claims.getByText(/^Credit note CN-9/)).toBeTruthy(); expect(claims.getByRole("link", { name: "Entry 22" }).getAttribute("href")).toBe("/finance-ledger/entries/e2?company=c1");
  await click("Recorded rebate"); const recorded = within(await screen.findByRole("table", { name: "Recorded rebate" })); expect(recorded.getByText("Sold")).toBeTruthy(); expect(recorded.getByText("($ 300.00)")).toBeTruthy();
  await click("Purchases"); expect(await screen.findByText("RM-1")).toBeTruthy(); expect(screen.getByText("200 kg waits for quality")).toBeTruthy();
  for (const name of ["Record rebate", "Claim", "End early"]) expect(screen.queryByRole("button", { name })).toBeNull(); cleanup();
  open(detail, without(k.viewEntries)); await screen.findByRole("table", { name: "Claims" }); expect(screen.queryByRole("link", { name: "Entry 22" })).toBeNull();
});

it("enters an agreement with its steps, and only with its key", async () => {
  const user = userEvent.setup(); const { last, router } = open("/rebates?company=c1&asOf=2026-06-30", [k.viewRebates, k.createRebate]);
  const choose = async (label: RegExp, name: string) => { await user.click(await screen.findByRole("combobox", { name: label })); await user.click(await screen.findByRole("option", { name })); };
  await click("New agreement"); await click("Send for approval"); expect(await screen.findByText("Choose the supplier")).toBeTruthy(); expect(screen.getByText("Say where the step starts, from zero")).toBeTruthy(); expect(last("rebates")?.method).toBe("GET");
  await choose(/^Supplier/, "Example Chemicals"); await user.type(screen.getByRole("textbox", { name: /^Name/ }), "Growth 2026"); await user.type(screen.getByRole("textbox", { name: /Agreement or letter number/ }), "RB-8");
  await choose(/The steps count/, "The value bought"); await choose(/A step gives/, "A percentage of the purchases");
  await user.type(screen.getByRole("spinbutton", { name: "From, step 1" }), "0"); await user.type(screen.getByRole("spinbutton", { name: "Rebate (%), step 1" }), "2.5"); await click("Send for approval");
  expect(await screen.findByText("Choose the first day")).toBeTruthy(); expect(router.state.location.pathname).toBe("/finance-ledger/rebates"); cleanup();
  open("/rebates?company=c1", without(k.createRebate)); await screen.findByText("Volume rebate 2026"); expect(screen.queryByRole("button", { name: "New agreement" })).toBeNull();
}, 20_000);

it("checks the terms before they are sent", () => {
  const option = (value: string) => ({ value, label: value });
  const good = { supplier: option("p1"), name: "Growth", reference: "RB", startDate: new Date(2026, 0, 1), endDate: new Date(2026, 11, 31), currency: option("usd"), items: [option("i1")], measure: option("0"), reward: option("0"), scope: option("0"), growthBase: Number.NaN, steps: [{ from: 0, reward: 1 }, { from: 10, reward: 2 }], claimDays: 30, creditDays: 0, notes: "" };
  const wrong = (more: object) => { const answer = rebateFormSchema.safeParse({ ...good, ...more }); return answer.success ? [] : answer.error.issues.map((item) => item.message); };
  expect(rebateFormSchema.parse(good).growthBase).toBeNull(); expect(wrong({ items: [] })).toEqual(["Choose the items, because a quantity needs one unit"]); expect(wrong({ items: [], measure: option("1") })).toEqual([]);
  expect(wrong({ steps: [{ from: 10, reward: 1 }, { from: 10, reward: 2 }] })).toEqual(["Start above the step before it"]); expect(wrong({ steps: [{ from: 0, reward: 100 }] })).toEqual(["Enter less than 100%"]); expect(wrong({ endDate: new Date(2025, 0, 1) })).toEqual(["Choose a day after the first day"]); expect(wrong({ growthBase: 0 })).toEqual(["Enter an amount above zero, or leave it empty"]);
});

it("approves and rejects an agreement, each with its own key, and never one's own", async () => {
  const waiting = { status: 0, decidedBy: null, changes: [], claims: [] };
  const approving = open(detail, [k.viewRebates, k.approveRebate], { agreement: waiting }); await click("Approve"); await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Approve" })); await waitFor(() => expect(approving.writes()).toMatchObject([{ path: "rebates/a1/approve" }])); cleanup();
  const rejecting = open(detail, [k.viewRebates, k.rejectRebate], { agreement: waiting }); await click("Reject"); expect(screen.queryByRole("button", { name: "Approve" })).toBeNull(); const dialog = within(await screen.findByRole("dialog")); await userEvent.type(dialog.getByRole("textbox", { name: /Reason/ }), "Wrong steps"); await userEvent.click(dialog.getByRole("button", { name: "Reject" }));
  await waitFor(() => expect(rejecting.writes()).toMatchObject([{ path: "rebates/a1/reject", body: { reason: "Wrong steps" } }])); cleanup();
  open(detail, without(k.rejectRebate), { agreement: waiting }); await screen.findByRole("button", { name: "Approve" }); expect(screen.queryByRole("button", { name: "Reject" })).toBeNull();
});

it("keeps one's own agreement and record for another person, unless the company lets one person decide", async () => {
  const own = { status: 0, decidedBy: null, createdById: testUserId }; const all = without();
  open(detail, all, { agreement: { ...own, changes: [{ ...posted, ...own }], claims: [] } }); expect(await screen.findByText(/Another person must approve it\./)).toBeTruthy(); expect(screen.queryByRole("button", { name: "Approve" })).toBeNull(); expect(screen.getByRole("button", { name: "Reject" })).toBeTruthy(); cleanup();
  const { writes } = open(detail, all, { agreement: { ...own, ownMayApprove: true, changes: [], claims: [] } }); await click("Approve"); expect(screen.queryByText(/Another person must approve it/)).toBeNull();
  await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Approve" })); await waitFor(() => expect(writes()).toMatchObject([{ path: "rebates/a1/approve" }]));
});

it("ends an agreement early only with its key", async () => {
  const { writes } = open(detail, [k.viewRebates, k.endRebate]); await click("End early"); await click("End agreement"); expect(await screen.findByText("Choose the last day that counts")).toBeTruthy(); expect(writes()).toEqual([]); cleanup();
  open(detail, without(k.endRebate)); await screen.findByRole("button", { name: "Record rebate" }); expect(screen.queryByRole("button", { name: "End early" })).toBeNull();
});

it("records the rebate after showing what would change, and only with its key", async () => {
  const { writes } = open(detail, [k.viewRebates, k.recordRebate], { refuse: "The recorded rebate already fits these purchases." }); await click("Record rebate"); expect((await screen.findByText(/counts so far, which brings/)).textContent).toContain("To record: $ 100.00 on 1 batch.");
  await click("Send for approval"); expect(await screen.findByText("The recorded rebate already fits these purchases.")).toBeTruthy(); expect(writes()).toMatchObject([{ path: "rebates/a1/accruals" }]); expect(writes()[0]?.body).not.toHaveProperty("expectedTotal"); cleanup();
  open(detail, without(k.recordRebate)); await screen.findByRole("button", { name: "Claim" }); expect(screen.queryByRole("button", { name: "Record rebate" })).toBeNull();
});

it("claims what is recorded, and only with its key", async () => {
  const { writes } = open(detail, [k.viewRebates, k.claimRebate]); await click("Claim"); const dialog = within(await screen.findByRole("dialog")); expect(await dialog.findByText("$ 300.00 is earned, recorded and not claimed yet.")).toBeTruthy(); await userEvent.click(dialog.getByRole("button", { name: "Claim" }));
  await waitFor(() => expect(writes()).toMatchObject([{ path: "rebates/a1/claims", body: { amount: 300 } }])); cleanup();
  open(detail, without(k.claimRebate)); await screen.findByRole("button", { name: "Record rebate" }); expect(screen.queryByRole("button", { name: "Claim" })).toBeNull();
});

it("records a credit note and a difference on a claim, each with its own key", async () => {
  const crediting = open(detail, [k.viewRebates, k.creditRebate]); await screen.findByRole("table", { name: "Claims" }); await chooseAction(claimMenu, "Record credit note"); await userEvent.type(await screen.findByRole("textbox", { name: /Number on the credit note/ }), "CN-10"); await click("Record credit note");
  await waitFor(() => expect(crediting.writes()).toMatchObject([{ path: "rebate-claims/m1/credits", body: { document: "CN-10", amount: 150 } }])); cleanup();
  const differing = open(detail, [k.viewRebates, k.differRebate]); await screen.findByRole("table", { name: "Claims" }); await chooseAction(claimMenu, "Settle a difference"); await userEvent.type(await screen.findByRole("textbox", { name: /Reason/ }), "Price was wrong"); await click("Send for approval");
  await waitFor(() => expect(differing.writes()).toMatchObject([{ path: "rebate-claims/m1/differences", body: { amount: -150, reason: "Price was wrong" } }])); cleanup();
  open(detail, without(k.creditRebate)); await screen.findByRole("table", { name: "Claims" }); await openMenu(claimMenu); expect(await screen.findByRole("menuitem", { name: "Settle a difference" })).toBeTruthy(); expect(screen.queryByRole("menuitem", { name: "Record credit note" })).toBeNull(); cleanup();
  open(detail, without(k.differRebate)); await screen.findByRole("table", { name: "Claims" }); await openMenu(claimMenu); expect(await screen.findByRole("menuitem", { name: "Record credit note" })).toBeTruthy(); expect(screen.queryByRole("menuitem", { name: "Settle a difference" })).toBeNull();
}, 20_000);

it.each([["a recorded rebate", change, k.approveRebateRecord, k.rejectRebateRecord, "rebate-accruals/h1", changeMenu], ["a difference", { ...change, kind: 1, claim: "REBATE-1", amount: -50, reason: "Short" }, k.approveRebateDifference, k.rejectRebateDifference, "rebate-differences/h1", /^Actions for Written off on REBATE-1/]] as const)("decides %s with its own two keys", async (_name, waiting, approve, reject, path, menu) => {
  const recorded = `${detail}&part=recorded`; const answers = { agreement: { changes: [waiting] } }; const table = () => screen.findByRole("table", { name: "Recorded rebate" });
  const approving = open(recorded, [k.viewRebates, approve], answers); await table(); await chooseAction(menu, "Approve"); await click("Approve and post"); await waitFor(() => expect(approving.writes()).toMatchObject([{ path: `${path}/approve` }])); cleanup();
  const rejecting = open(recorded, [k.viewRebates, reject], answers); await table(); await chooseAction(menu, "Reject"); await userEvent.type(await screen.findByRole("textbox", { name: /Reason/ }), "Not yet"); await click("Reject"); await waitFor(() => expect(rejecting.writes()).toMatchObject([{ path: `${path}/reject`, body: { reason: "Not yet" } }])); cleanup();
  open(recorded, without(approve), answers); await table(); await openMenu(menu); expect(await screen.findByRole("menuitem", { name: "Reject" })).toBeTruthy(); expect(screen.queryByRole("menuitem", { name: "Approve" })).toBeNull(); cleanup();
  open(recorded, without(reject), answers); await table(); await openMenu(menu); expect(await screen.findByRole("menuitem", { name: "Approve" })).toBeTruthy(); expect(screen.queryByRole("menuitem", { name: "Reject" })).toBeNull();
  expect(screen.getByRole("button", { name: "Record rebate", hidden: true }).hasAttribute("disabled")).toBe(true); expect(screen.getByRole("button", { name: "Claim", hidden: true }).hasAttribute("disabled")).toBe(true);
}, 20_000);

it("names the facts, uses, cost and checks of rebates by the server's numbers", () => {
  expect([130, 131, 132, 133].map(factTypeLabel)).not.toContain("Other"); expect(factTypeNumber("130")).toBe(130); expect(roleLabel(95)).toBe("Supplier rebates to claim"); expect(roleNumber("96")).toBe(96); expect(partLabel(130)).toBe("Rebate from the supplier"); expect(setupStep({ code: 42, state: 1, detail: "" }).title).toBe("Supplier rebates");
  expect(taskPage({ key: "supplier-rebates", name: "", detail: "", state: 1, page: "rebates", canSign: true, signerId: null, seen: null, outdated: false, result: null, evidence: null, signedBy: null, signedAt: null }, "c1")).toMatchObject({ to: "/finance-ledger/rebates?company=c1", label: "Open rebates" });
  const terms = { measure: 0, reward: 1, unit: "kg", currency: dollar }; expect(sized(terms, 0.00001)).not.toBe("0 kg"); expect(rewardText(terms, 0.125)).toBe("$ 0.125 for each kg"); expect(claimState({ open: 5, daysLate: 1, reversed: false })).toBe("1 day late");
});

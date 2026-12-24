// @vitest-environment jsdom
import { cleanup, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { forgetSession } from "@/test/backend";
import { all, cedi, dialog, dollar, fill, menu, menuNames, openPage, opens, page, press, without } from "./asset-books";
import { LeaseDetailPage } from "./components/lease-detail-page";
import { LeaseFormPage } from "./components/lease-form-page";
import { LeaseReportPage } from "./components/lease-report-page";
import { LeaseRulesPage } from "./components/lease-rules-page";
import { LeasesPage } from "./components/leases-page";
import { LeaseInterestPage } from "./components/month-runs-page";
import { emptyLease, leaseChangeSchemaFor, leaseFormSchema, leaseRequest, leaseSteps, leaseStepsFor, monthsLater, paymentList, type LeaseStep, type PaymentGroup } from "./lib/leases";
import { dateText, ledgerKeys as k } from "./lib/ledger";

const limits = { method: 0, lifeMonths: null, yearRate: null, residualShare: 0, factory: false, fromNextMonth: false, taxClass: null, shortMonths: 12, lowValue: 5000 };
const limitRule = { id: "r1", fromDate: "2026-01-01", values: limits, before: null, reason: null, status: 1, createdAt: "2026-01-01T08:00:00Z", createdById: "u9", createdBy: "Ama Maker", decidedBy: "Kofi Checker", decisionReason: null };

HTMLElement.prototype.hasPointerCapture = () => false; HTMLElement.prototype.setPointerCapture = () => {}; HTMLElement.prototype.releasePointerCapture = () => {}; HTMLElement.prototype.scrollIntoView = () => {};
// Several of these open the page two or three times, which takes longer on a busy computer.
vi.setConfig({ testTimeout: 30_000 });
afterEach(() => { cleanup(); forgetSession(); });

const row = { id: "l1", number: "LS-0001", name: "Warehouse", lessor: "Harbour Estates", currency: cedi, startsOn: "2026-01-01", endsOn: "2027-12-31", exemption: 0, status: 1, amount: 9000, value: 750, assetValue: 700, waiting: false };
const paid = { id: "r1", leaseId: "l1", leaseNumber: "LS-0001", leaseName: "Warehouse", kind: 0, date: "2026-02-28", reason: "Rent of February", amount: 500, yearRate: null, endsOn: null, payments: [], givenBack: 0, currency: cedi, status: 0, entry: null, createdById: "someone", createdBy: "Ada Mensah", decidedBy: null, decisionReason: null };
const lease = { ...row, ledgerCurrency: dollar, contract: "H-7", class: "Buildings", factory: false, purchaseOption: false, startCosts: 0, incentive: 0, note: null, yearRate: 0.2, assetId: "a1", assetMonths: null, endedOn: null, schedule: [{ date: "2026-01-31", opening: 9500, interest: 150, payment: 500, closing: 9150 }], payments: [{ date: "2026-01-31", amount: 500 }, { date: "2026-02-28", amount: 500 }],
  moves: [{ entryId: "e1", entryNumber: 4, date: "2026-01-01", reason: "Lease started", amount: 9500, value: 800, interest: 0, exchange: 0, paid: 0, balanceAmount: 9500, balance: 800 }], changes: [] as object[], createdById: "someone", createdBy: "Ada Mensah", decidedBy: null, decisionReason: null };
const detail = (permissions: string[], more: object = {}, refuse?: string) => openPage(<LeaseDetailPage />, "leases/:id", "leases/l1", permissions, { "leases/l1": { ...lease, ...more } }, refuse);
const loaded = () => screen.findByRole("heading", { name: /LS-0001 Warehouse/ });

it.each([["leases", k.viewLeases], ["leases/l1", k.viewLeases], ["leases/new", k.createLease], ["lease-interest", k.viewLeaseInterest], ["lease-report", k.viewLeaseReport], ["lease-rules", k.viewLeaseRules]])("opens %s with its own key and never without it", (path, key) => {
  const needed = path === "leases/new" ? [k.viewCompanies, k.viewLeases, key] : [k.viewCompanies, key];
  expect(opens(`/finance-ledger/${path}`, needed)).toBe(true); for (const missing of needed) expect(opens(`/finance-ledger/${path}`, without(missing))).toBe(false);
});

const group = (more: Partial<PaymentGroup>): PaymentGroup => ({ amount: 100, first: new Date(2026, 0, 31), every: { value: "1", label: "" }, times: 3, ...more });
it("turns rows of payments into days", () => {
  expect(dateText(monthsLater(new Date(2026, 0, 31), 1))).toBe("2026-02-28"); expect(dateText(monthsLater(new Date(2026, 1, 28), 1))).toBe("2026-03-31"); expect(dateText(monthsLater(new Date(2026, 0, 30), 1))).toBe("2026-02-28"); expect(dateText(monthsLater(new Date(2026, 0, 15), 12))).toBe("2027-01-15");
  expect(paymentList([group({})])).toEqual([{ date: "2026-01-31", amount: 100 }, { date: "2026-02-28", amount: 100 }, { date: "2026-03-31", amount: 100 }]);
  expect(paymentList([group({ times: 1 }), group({ times: 1, amount: 0.05 })])).toEqual([{ date: "2026-01-31", amount: 100.05 }]); expect(paymentList([group({ first: null }), group({ amount: Number.NaN })])).toEqual([]);
});

it("checks a lease and sends shares, not percent", () => {
  const good = { ...emptyLease(new Date(2026, 0, 1)), name: "Warehouse", lessor: "Harbour", class: { value: "k1", label: "" }, currency: { value: "ghs", label: "" }, endsOn: new Date(2027, 11, 31), yearRate: 28, groups: [group({})] };
  const wrong = (values: object) => { const result = leaseFormSchema.safeParse({ ...good, ...values }); return result.success ? [] : [...new Set(result.error.issues.map((issue) => issue.path[0]))]; };
  expect(wrong({})).toEqual([]); expect(wrong({ yearRate: Number.NaN })).toEqual(["yearRate"]); expect(wrong({ yearRate: Number.NaN, exemption: { value: "1", label: "" } })).toEqual([]); expect(wrong({ endsOn: new Date(2025, 0, 1) })).toEqual(["endsOn"]); expect(wrong({ groups: [] })).toEqual(["groups"]);
  expect(leaseRequest(good, "q")).toMatchObject({ yearRate: 0.28, exemption: 0, startsOn: "2026-01-01", endsOn: "2027-12-31" }); expect(leaseRequest({ ...good, exemption: { value: "2", label: "" }, startCosts: 9 }, "q")).toMatchObject({ yearRate: null, exemption: 2, startCosts: 0 });
  const end = { date: new Date(2026, 4, 2), reason: "Closed", amount: Number.NaN, yearRate: Number.NaN, endsOn: null, groups: [], givenBack: Number.NaN }; expect(leaseChangeSchemaFor("end").safeParse(end).success).toBe(false); expect(leaseChangeSchemaFor("end").safeParse({ ...end, date: new Date(2026, 4, 1) }).success).toBe(true);
});

it("offers only what fits the lease", () => {
  const steps = (status: number, exemption: number, changes: object[] = []) => leaseStepsFor({ status, exemption, changes: changes as [] });
  expect(steps(0, 0)).toEqual([]); expect(steps(2, 0)).toEqual([]); expect(steps(1, 0)).toEqual(["payments", "terms", "end"]); expect(steps(1, 1)).toEqual(["payments", "end"]); expect(steps(1, 0, [{ kind: 0, status: 0 }])).toEqual(["payments"]); expect(steps(1, 0, [{ kind: 1, status: 0 }])).toEqual([]);
});

it("lists leases, and offers a new one only with its key", async () => {
  const lists = { leases: page([row]) }; openPage(<LeasesPage />, "leases", "leases", all, lists); expect(await screen.findByRole("link", { name: "LS-0001" })).toBeTruthy(); expect(screen.getByRole("link", { name: "New lease" })).toBeTruthy(); cleanup();
  openPage(<LeasesPage />, "leases", "leases", without(k.createLease), lists); await screen.findByRole("link", { name: "LS-0001" }); expect(screen.queryByRole("link", { name: "New lease" })).toBeNull();
});

it("shows the debt before a lease is sent", async () => {
  const options = { ledgerCurrency: dollar, taxCurrency: null, currencies: [dollar], leaseRules: limits, classes: [{ id: "k2", name: "Leased buildings", kind: 2, rules: { inUse: { ...limitRule, values: { ...limits, method: 1 } }, next: null, waiting: null }, closed: false, assets: 0, version: 0 }], departments: [], taxClasses: [], locations: [], parties: [] };
  const { calls, writes } = openPage(<LeaseFormPage />, "leases/new", "leases/new", all, { "leases/options": options, "leases/preview": { liability: 950, interest: 50, payments: 1000, rows: lease.schedule } });
  await fill("spinbutton", /^Interest of a year/, "10"); await fill("spinbutton", /^Payment/, "500"); await fill("spinbutton", /^How many/, "2"); expect(screen.getByText("2 payments, together 1,000.00")).toBeTruthy();
  await press("Show the debt and the plan"); expect(await screen.findByText("950.00")).toBeTruthy(); expect(calls.find((call) => call.path === "leases/preview")?.body).toMatchObject({ yearRate: 0.1, payments: [{ amount: 500 }, { amount: 500 }] });
  await fill("spinbutton", /^Interest of a year/, "12"); expect(screen.queryByText("950.00")).toBeNull(); await press("Send for approval"); expect(await screen.findByText("Say what is leased")).toBeTruthy(); expect(writes()).toHaveLength(0);
});

it.each(Object.keys(leaseSteps) as LeaseStep[])("offers %s of a lease only with its own key", async (step) => {
  const words = leaseSteps[step]; detail([k.viewLeases, words.key]); await loaded(); await press("Change"); expect(menuNames()).toEqual([words.title]); cleanup();
  detail(without(words.key)); await loaded(); await press("Change"); expect(menuNames()).not.toContain(words.title); expect(menuNames()).toHaveLength(2);
});

it("records a payment and shows the server's reason", async () => {
  const { writes } = detail(all, {}, "There is no approved rate for Ghanaian Cedi."); await loaded(); await menu("Change", "Record a payment"); await fill("spinbutton", /^Paid, in/, "500"); await fill("textbox", /What for/, "Rent of January"); await press("Send for approval");
  await waitFor(() => expect(writes()).toMatchObject([{ method: "POST", path: "leases/l1/payments", body: { amount: 500, reason: "Rent of January", payments: [], yearRate: null } }])); expect(await screen.findByText(/^There is no approved rate/)).toBeTruthy();
});

it("lets another person decide a lease and its changes, with a key each", async () => {
  const first = detail(all, { status: 0 }); await loaded(); await press("Approve"); await userEvent.click((await dialog()).getByRole("button", { name: "Approve" })); await waitFor(() => expect(first.writes()).toMatchObject([{ path: "leases/l1/approve" }])); cleanup();
  detail(without(k.approveLease), { status: 0 }); await loaded(); expect(screen.queryByRole("button", { name: "Approve" })).toBeNull(); expect(screen.getByRole("button", { name: "Reject" })).toBeTruthy(); cleanup();
  detail(without(k.rejectLease), { status: 0 }); await loaded(); expect(screen.queryByRole("button", { name: "Reject" })).toBeNull(); expect(screen.getByRole("button", { name: "Approve" })).toBeTruthy(); cleanup();
  const actions = /^Actions for Payment/; const show = async () => { await loaded(); await press("Payments and changes"); await press(actions); };
  detail(without(k.approveLeaseChange), { changes: [paid] }); await show(); expect(menuNames()).toEqual(["Reject"]); cleanup(); detail(without(k.rejectLeaseChange), { changes: [paid] }); await show(); expect(menuNames()).toEqual(["Approve"]); cleanup();
  const last = detail(all, { changes: [paid] }); await show(); await userEvent.click(screen.getByRole("menuitem", { name: "Approve" })); await userEvent.click((await dialog()).getByRole("button", { name: "Approve" })); await waitFor(() => expect(last.writes()).toMatchObject([{ path: "lease-changes/r1/approve" }]));
});

it("decides a month of interest with its own keys, not those of depreciation", async () => {
  const run = { id: "m1", month: "2026-01-01", kind: 1, status: 0, total: 20, exchange: 3, count: 1, entry: null, createdById: "someone", createdBy: "Ada Mensah", decidedBy: null, decisionReason: null }; const months = { "lease-interest": { next: "2026-02-01", currency: dollar, runs: [run] } }; const actions = "Actions for January 2026";
  openPage(<LeaseInterestPage />, "lease-interest", "lease-interest", without(k.approveLeaseInterest), months); await press(actions); expect(menuNames()).toEqual(["Show the amounts", "Reject"]); cleanup();
  openPage(<LeaseInterestPage />, "lease-interest", "lease-interest", without(k.rejectLeaseInterest), months); await press(actions); expect(menuNames()).toEqual(["Show the amounts", "Approve"]); cleanup();
  openPage(<LeaseInterestPage />, "lease-interest", "lease-interest", without(k.prepareLeaseInterest), { "lease-interest": { ...months["lease-interest"], runs: [] } }); expect(await screen.findByText("February 2026")).toBeTruthy(); expect(screen.queryByRole("button", { name: /^Prepare/ })).toBeNull();
});

it("shows the figures for the yearly accounts and why payments are missing", async () => {
  openPage(<LeaseReportPage />, "lease-report", "lease-report?from=2026-01-01&to=2026-12-31", all, { "lease-disclosure": { from: "2026-01-01", to: "2026-12-31", currency: dollar, depreciation: 100, interest: 40, shortTermRent: 5, lowValueRent: 6, exchange: 0, gainsAndLosses: 0, cashPaid: 90, assetsAdded: 800, assetValue: 700, classes: [], liability: 750, dueWithinAYear: 300, dueLater: 450, maturity: [{ band: 0, amount: 333 }], problem: "There is no approved rate." } });
  expect(await screen.findByText("Within one year")).toBeTruthy(); expect(screen.getAllByText("333.00")).toHaveLength(2); expect(screen.getByText("There is no approved rate.")).toBeTruthy(); expect(screen.getByText("450.00")).toBeTruthy();
});

it("shows the limits for leases off the balance sheet and asks for others", async () => {
  const reads = { "lease-rules": { currency: dollar, usual: { ...limits, lowValue: null }, rules: { inUse: null, next: null, waiting: null } }, "lease-rules/history": page([]) };
  openPage(<LeaseRulesPage />, "lease-rules", "lease-rules", [k.viewLeaseRules], reads); expect(await screen.findByText("Up to 12 months")).toBeTruthy(); expect(screen.getByText("No limit")).toBeTruthy(); expect(screen.queryByRole("button", { name: "Change the rules" })).toBeNull(); cleanup();
  const second = openPage(<LeaseRulesPage />, "lease-rules", "lease-rules", [k.viewLeaseRules, k.changeLeaseRules], reads); await screen.findByText("No limit"); await press("Change the rules"); await fill("spinbutton", /^Most months/, "6"); await fill("spinbutton", /^Low value/, "5000"); await press("Send for approval");
  await waitFor(() => expect(second.writes()).toMatchObject([{ method: "POST", path: "lease-rules", body: { fromDate: "2026-01-01", basedOn: null, values: { shortMonths: 6, lowValue: 5000 } } }]));
});

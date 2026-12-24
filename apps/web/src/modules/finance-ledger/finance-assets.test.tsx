// @vitest-environment jsdom
import { cleanup, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { forgetSession } from "@/test/backend";
import { all, dialog, dollar, fill, menu, menuNames, openPage, opens, page, press, choose, without } from "./asset-books";
import { AssetClassPage } from "./components/asset-class-page";
import { AssetClassesPage } from "./components/asset-classes-page";
import { AssetCountDetailPage } from "./components/asset-count-detail-page";
import { AssetCountsPage } from "./components/asset-counts-page";
import { AssetDetailPage } from "./components/asset-detail-page";
import { NewAssetPage, TakeOnAssetPage } from "./components/asset-form-page";
import { AssetReportsPage } from "./components/asset-reports-page";
import { AssetTaxPage } from "./components/asset-tax-page";
import { AssetsPage } from "./components/assets-page";
import { DepreciationPage } from "./components/month-runs-page";
import { assetFormSchema, costRequest, emptyAsset, emptyCosts, planRequest } from "./lib/asset-forms";
import { changeSteps, lifeText, percentText, planText, stepsFor } from "./lib/assets";
import { factTypeLabel } from "./lib/facts";
import { ledgerKeys as k, roleLabel } from "./lib/ledger";

HTMLElement.prototype.hasPointerCapture = () => false; HTMLElement.prototype.setPointerCapture = () => {}; HTMLElement.prototype.releasePointerCapture = () => {}; HTMLElement.prototype.scrollIntoView = () => {};
// Several of these open the page two or three times, which takes longer on a busy computer.
vi.setConfig({ testTimeout: 30_000 });
afterEach(() => { cleanup(); forgetSession(); });

const values = { method: 1, lifeMonths: 60, yearRate: null, residualShare: 0.1, factory: true, fromNextMonth: true, taxClass: "2", shortMonths: null, lowValue: null };
const rule = { id: "r1", fromDate: "2026-01-01", values, before: null, reason: "First rules", status: 1, createdAt: "2026-01-01T08:00:00Z", createdById: "u9", createdBy: "Ama Maker", decidedBy: "Kofi Checker", decisionReason: null };
const machines = { id: "k1", name: "Machines", kind: 0, rules: { inUse: rule, next: null, waiting: null }, closed: false, assets: 1, version: 3 };
const options = { ledgerCurrency: dollar, taxCurrency: null, currencies: [dollar], classes: [machines], departments: [{ id: "d1", name: "Packing", symbol: null }], taxClasses: [{ key: "2", name: "Class 2", rate: 0.3, shared: true }], locations: ["Line 1"], parties: [{ id: "p1", name: "Acme Machines", symbol: null }] };
const row = { id: "a1", number: "FA-0001", name: "Blister machine", class: "Machines", kind: 0, status: 2, parentId: null, parent: null, acquiredOn: "2026-01-10", readyOn: "2026-01-15", location: "Line 1", cost: 1200, depreciation: 100, value: 1100, waiting: false };
const change = { id: "r1", assetId: "a1", assetNumber: "FA-0001", assetName: "Blister machine", kind: 8, date: "2026-06-30", reason: "Sold to a buyer", currency: null, party: null, status: 0, entry: null, createdById: "someone", createdBy: "Ada Mensah", decidedBy: null, decisionReason: null, details: { costs: [], parts: [], paid: false, depreciated: 0, proceeds: 0 } };
const asset = { ...row, classId: "k1", factory: true, disposedOn: null, reserve: 0, currency: dollar, terms: { method: 1, months: 60, yearRate: null, units: null, residual: 0, fromMonth: "2026-01-01", base: 1200 }, plan: null, department: "Packing", taxClass: "Class 2", parts: [], changes: [] as object[], version: 4 };
const reads = (more: object = {}) => ({ "assets/options": options, "assets/a1": { ...asset, ...more }, "assets/a1/history": page([{ entryId: "e1", entryNumber: 12, date: "2026-01-10", reason: "Bill 77", kind: 0, reversal: false, cost: 1200, depreciation: 0, result: 0, value: 1200 }]), "assets/a1/schedule": { byUnits: false, rows: [{ month: "2026-01-01", charge: 20, value: 1180, posted: true }] } });
const detail = (permissions: string[], more: object = {}, refuse?: string) => openPage(<AssetDetailPage />, "assets/:id", "assets/a1", permissions, reads(more), refuse);
const loaded = () => screen.findByRole("heading", { name: /FA-0001 Blister machine/ });

it.each([["assets", k.viewAssets], ["assets/a1", k.viewAssets], ["assets/new", k.buyAsset], ["assets/take-on", k.takeOnAsset], ["asset-classes", k.viewAssetClasses], ["asset-classes/k1", k.viewAssetClasses], ["depreciation", k.viewDepreciation], ["asset-tax-book", k.viewTaxBook], ["asset-counts", k.viewCounts], ["asset-counts/n1", k.viewCounts], ["asset-reports", k.viewAssetReport]])("opens %s with its own key and never without it", (path, key) => {
  const needed = path === "assets/new" || path === "assets/take-on" ? [k.viewCompanies, k.viewAssets, key] : [k.viewCompanies, key];
  expect(opens(`/finance-ledger/${path}`, needed)).toBe(true);
  for (const missing of needed) expect(opens(`/finance-ledger/${path}`, without(missing))).toBe(false);
});

it("names uses, facts, lives and plans", () => {
  expect([roleLabel(55), roleLabel(64), factTypeLabel(80), factTypeLabel(88)].some((name) => name === "–" || name === "Other")).toBe(false);
  expect([lifeText(60), lifeText(12), lifeText(18), lifeText(null), percentText(0.125), percentText(null)]).toEqual(["5 years", "1 year", "18 months", "–", "12.5%", "–"]);
  expect(planText({ method: 1, months: 60, yearRate: null, units: null, residual: 0 })).toBe("Equal parts over 5 years"); expect(planText({ method: 0, months: null, yearRate: null, units: null, residual: 0 })).toBe("Not depreciated");
});

it("offers only what fits the asset", () => {
  expect(stepsFor({ status: 2, kind: 0, waiting: true })).toEqual([]); expect(stepsFor({ status: 3, kind: 0, waiting: false })).toEqual([]); expect(stepsFor({ status: 2, kind: 2, waiting: false })).toEqual(["impair", "restore", "move"]);
  expect(stepsFor({ status: 1, kind: 0, waiting: false })).toContain("put-in-use"); expect(stepsFor({ status: 2, kind: 0, waiting: false })).not.toContain("put-in-use");
});

it("checks the form before anything is sent", () => {
  const good = { ...emptyAsset(new Date(2026, 0, 10)), name: "Mixer", reason: "New line", class: { value: "k1", label: "Machines" }, currency: { value: "usd", label: "US Dollar" }, party: { value: "p1", label: "Acme" }, price: 100, method: { value: "1", label: "" }, months: 60 };
  const wrong = (values: object, takeOn = false) => { const result = assetFormSchema(takeOn).safeParse({ ...good, ...values }); return result.success ? [] : [...new Set(result.error.issues.map((issue) => issue.path[0]))]; };
  expect(wrong({})).toEqual([]); expect(wrong({ price: Number.NaN, training: 50 })).toEqual(["price"]); expect(wrong({ party: null })).toEqual(["party"]); expect(wrong({ party: null, settled: "paid" })).toEqual([]);
  expect(wrong({ settled: "entry", party: null, currency: null })).toEqual(["entry"]); expect(wrong({ months: Number.NaN })).toEqual(["months"]); expect(wrong({ readyOn: null })).toEqual(["readyOn"]); expect(wrong({ readyOn: null, building: true })).toEqual([]); expect(wrong({ party: null, currency: null }, true)).toEqual([]);
  expect(costRequest({ ...emptyCosts, price: 100, training: 5 })).toEqual([{ kind: 0, amount: 100 }, { kind: 6, amount: 5 }]);
  expect(planRequest({ method: { value: "2", label: "" }, months: 60, yearRate: 40, units: 9, residual: Number.NaN })).toEqual({ method: 2, months: 60, yearRate: 0.4, units: null, residual: 0 });
});

it("lists the register and offers a new asset only with its key", async () => {
  const lists = { assets: page([row]), "asset-changes": page([change]) };
  openPage(<AssetsPage />, "assets", "assets", all, lists); expect(await screen.findByRole("link", { name: "FA-0001" })).toBeTruthy();
  await press("New asset"); expect(menuNames()).toEqual(["Bought or being built", "From before ORYX"]); cleanup();
  openPage(<AssetsPage />, "assets", "assets", without(k.takeOnAsset), lists); await press("New asset"); expect(menuNames()).toEqual(["Bought or being built"]); cleanup();
  openPage(<AssetsPage />, "assets", "assets", without(k.takeOnAsset, k.buyAsset), lists); await screen.findByRole("link", { name: "FA-0001" }); expect(screen.queryByRole("button", { name: "New asset" })).toBeNull();
});

it("sends a bought asset with the life its class proposes", async () => {
  const { writes } = openPage(<NewAssetPage />, "assets/new", "assets/new", all, { "assets/options": options });
  await fill("textbox", /^Name/, "Mixer"); await choose(/^Class\b(?! in)/, "Machines"); await fill("textbox", /What it is for/, "New line"); await choose(/^Supplier/, "Acme Machines"); await fill("spinbutton", /^Price/, "1000"); await fill("spinbutton", /^Training/, "50");
  expect(screen.getByText(/^Part of the asset: 1,000 US Dollar/).textContent).toContain("An expense: 50"); await press("Send for approval");
  await waitFor(() => expect(writes()).toHaveLength(1)); expect(writes()[0]).toMatchObject({ method: "POST", path: "assets", body: { name: "Mixer", classId: "k1", takeOn: false, factory: true, taxClass: "2", parts: [], details: { costs: [{ kind: 0, amount: 1000 }, { kind: 6, amount: 50 }], currencyId: "usd", partyId: "p1", paid: false, entryId: null, plan: { method: 1, months: 60 } } } });
});

it("takes on an asset from before ORYX at its own address", async () => {
  const { writes } = openPage(<TakeOnAssetPage />, "assets/take-on", "assets/take-on", all, { "assets/options": options });
  await fill("textbox", /^Name/, "Old mixer"); await choose(/^Class\b(?! in)/, "Machines"); await fill("textbox", /What it is for/, "Opening"); await fill("spinbutton", /What it cost/, "900"); await fill("spinbutton", /Depreciated before/, "300"); await userEvent.click(screen.getByRole("checkbox", { name: /Still being built/ })); await press("Send for approval");
  await waitFor(() => expect(writes()).toHaveLength(1)); expect(writes()[0]).toMatchObject({ path: "assets/take-on", body: { takeOn: true, details: { costs: [{ kind: 0, amount: 900 }], depreciated: 300, readyOn: null, currencyId: null } } });
});

it.each(Object.entries(changeSteps).filter(([step]) => step !== "put-in-use").map(([step, words]) => [step, words.key, words.title]))("offers %s only with its own key", async (_step, key, title) => {
  detail([k.viewAssets, key]); await loaded(); await press("Change"); expect(menuNames()).toEqual([title]); cleanup();
  detail(without(key)); await loaded(); await press("Change"); expect(menuNames()).not.toContain(title); expect(menuNames()).toHaveLength(6);
});

it("puts an asset in use only with its own key", async () => {
  detail([k.viewAssets, k.useAsset], { status: 1 }); await loaded(); await press("Change"); expect(menuNames()).toEqual(["Put in use"]); cleanup();
  detail(without(k.useAsset), { status: 1 }); await loaded(); await press("Change"); expect(menuNames()).not.toContain("Put in use");
});

it("asks to scrap an asset, and shows the server's reason", async () => {
  const { writes } = detail(all, {}, "Post the depreciation of May 2026 first."); await loaded(); await menu("Change", "Sell or scrap"); await press("Send for approval");
  expect(await screen.findByText("Say why")).toBeTruthy(); expect(writes()).toHaveLength(0);
  await fill("textbox", /^Reason/, "Broken"); await fill("spinbutton", /^Sold for/, "0"); await press("Send for approval");
  await waitFor(() => expect(writes()).toHaveLength(1)); expect(writes()[0]).toMatchObject({ path: "assets/a1/dispose", body: { reason: "Broken", details: { proceeds: 0, costPart: null } } }); expect(await screen.findByText(/^Post the depreciation of May 2026 first/)).toBeTruthy();
});

it("lets another person decide a request, each with its own key", async () => {
  const waiting = { waiting: true, changes: [change] };
  const first = detail(all, waiting); await loaded(); expect(screen.queryByRole("button", { name: "Change" })).toBeNull(); await press("Approve"); await userEvent.click((await dialog()).getByRole("button", { name: "Approve" }));
  await waitFor(() => expect(first.writes()).toMatchObject([{ method: "POST", path: "asset-changes/r1/approve" }])); cleanup();
  const second = detail(all, waiting); await loaded(); await press("Reject"); const box = await dialog(); await userEvent.type(box.getByRole("textbox", { name: "Reason" }), "Too cheap"); await userEvent.click(box.getByRole("button", { name: "Reject" }));
  await waitFor(() => expect(second.writes()).toMatchObject([{ path: "asset-changes/r1/reject", body: { reason: "Too cheap" } }])); cleanup();
  detail(without(k.approveAssetChange), waiting); await loaded(); expect(screen.queryByRole("button", { name: "Approve" })).toBeNull(); expect(screen.getByRole("button", { name: "Reject" })).toBeTruthy(); cleanup();
  detail(without(k.rejectAssetChange), waiting); await loaded(); expect(screen.queryByRole("button", { name: "Reject" })).toBeNull(); expect(screen.getByRole("button", { name: "Approve" })).toBeTruthy();
});

it("changes the details with the version that was shown, and only with its key", async () => {
  const { writes } = detail(all); await loaded(); await press("Edit details"); await fill("textbox", /^Name/, "Blister machine 2"); await press("Save");
  await waitFor(() => expect(writes()).toMatchObject([{ method: "PUT", path: "assets/a1", body: { name: "Blister machine 2", version: 4 } }])); cleanup();
  detail(without(k.editAsset)); await loaded(); expect(screen.queryByRole("button", { name: "Edit details" })).toBeNull();
});

it("renames a class, asks for other rules and adds one, with a key each", async () => {
  const list = { "asset-classes": [machines], "assets/options": options }; const show = (keys: string[]) => openPage(<AssetClassesPage />, "asset-classes", "asset-classes", keys, list);
  const first = show([k.viewAssetClasses, k.editAssetClass]); await press("Actions for Machines"); expect(menuNames()).toEqual(["Edit"]); await userEvent.click(screen.getByRole("menuitem", { name: "Edit" })); await fill("textbox", /^Name/, "Factory machines"); await press("Save");
  await waitFor(() => expect(first.writes()).toEqual([{ method: "PUT", path: "asset-classes/k1", body: { name: "Factory machines", closed: false, version: 3 } }])); cleanup();
  const second = show([k.viewAssetClasses, k.changeClassRules]); await menu("Actions for Machines", "Change the rules"); await fill("spinbutton", /^Life in months/, "72"); await press("Send for approval");
  await waitFor(() => expect(second.writes()).toMatchObject([{ method: "POST", path: "asset-classes/k1/rules", body: { basedOn: "r1", values: { method: 1, lifeMonths: 72, residualShare: 0.1, factory: true, fromNextMonth: true, taxClass: "2" } } }])); cleanup();
  show([k.viewAssetClasses]); await screen.findByRole("table", { name: "Asset classes" }); expect(screen.queryByRole("button", { name: "New class" })).toBeNull(); expect(screen.queryByRole("button", { name: "Actions for Machines" })).toBeNull(); cleanup();
  const third = show([k.viewAssetClasses, k.createAssetClass]); await press("New class"); await fill("textbox", /^Name/, "Land"); await choose(/What is in it/, /^Things/); await choose(/^Depreciation/, /^Not depreciated/); await press("Send for approval");
  await waitFor(() => expect(third.writes()).toMatchObject([{ method: "POST", path: "asset-classes", body: { name: "Land", kind: 0, rules: { fromDate: "2026-01-01", basedOn: null, values: { method: 0, lifeMonths: null } } } }]));
});

it("shows what a change of rules does, and lets only another person approve it", async () => {
  const waiting = { ...rule, id: "r2", fromDate: "2027-01-01", values: { ...values, lifeMonths: 72 }, before: values, status: 0, reason: "They last longer", decidedBy: null }; const reads = { "asset-classes": [{ ...machines, rules: { inUse: rule, next: null, waiting } }], "assets/options": options, "asset-classes/k1/rules": page([waiting, rule]) };
  const show = (keys: string[]) => openPage(<AssetClassPage />, "asset-classes/:id", "asset-classes/k1", keys, reads);
  const first = show([k.viewAssetClasses, k.approveClassRules]); const table = within(await screen.findByRole("table", { name: "Changes of the rules" })); expect(await table.findByText(/6 years/)).toBeTruthy(); expect(screen.queryByRole("button", { name: "Change the rules" })).toBeNull(); expect(screen.queryByRole("button", { name: "Reject" })).toBeNull();
  await press("Approve"); await userEvent.click((await dialog()).getByRole("button", { name: "Approve" })); await waitFor(() => expect(first.writes()).toMatchObject([{ method: "POST", path: "asset-class-rules/r2/approve" }])); cleanup();
  const second = show([k.viewAssetClasses, k.rejectClassRules]); await press("Reject"); await userEvent.type((await dialog()).getByRole("textbox"), "Not agreed"); await userEvent.click((await dialog()).getByRole("button", { name: "Reject" })); await waitFor(() => expect(second.writes()).toEqual([{ method: "POST", path: "asset-class-rules/r2/reject", body: { reason: "Not agreed" } }]));
});

const run = { id: "m1", month: "2026-01-01", kind: 0, status: 0, total: 20, exchange: 0, count: 1, entry: null, createdById: "someone", createdBy: "Ada Mensah", decidedBy: null, decisionReason: null };
const charged = { id: "a1", number: "FA-0001", name: "Blister machine", amount: 20, units: 0, exchange: 0, factory: true };
it("works out a month before it is sent, and asks what machines made", async () => {
  const first = openPage(<DepreciationPage />, "depreciation", "depreciation", all, { depreciation: { next: "2026-02-01", currency: dollar, runs: [] }, "depreciation/preview": { month: "2026-02-01", currency: dollar, lines: [charged], total: 20, exchange: 0, problems: [], needUnits: [] } });
  await press("Prepare February 2026"); expect(await screen.findByText("FA-0001 Blister machine")).toBeTruthy(); await press("Send for approval"); await waitFor(() => expect(first.writes()).toMatchObject([{ method: "POST", path: "depreciation", body: { month: "2026-02-01", units: [] } }])); cleanup();
  openPage(<DepreciationPage />, "depreciation", "depreciation", all, { depreciation: { next: "2026-02-01", currency: dollar, runs: [] }, "depreciation/preview": { month: "2026-02-01", currency: dollar, lines: [], total: 0, exchange: 0, problems: ["Enter how much each of these made."], needUnits: [charged] } });
  await press("Prepare February 2026"); const send = async () => (await screen.findByRole("button", { name: "Send for approval" })) as HTMLButtonElement; expect(await screen.findByRole("spinbutton", { name: /Made by FA-0001/ })).toBeTruthy(); expect((await send()).disabled).toBe(true); cleanup();
  openPage(<DepreciationPage />, "depreciation", "depreciation", without(k.prepareDepreciation), { depreciation: { next: "2026-02-01", currency: dollar, runs: [] } }); expect(await screen.findByText("February 2026")).toBeTruthy(); expect(screen.queryByRole("button", { name: /^Prepare/ })).toBeNull();
});

it("decides a month with a key each, and never by the person who prepared it", async () => {
  const months = (more: object = {}) => ({ depreciation: { next: "2026-02-01", currency: dollar, runs: [{ ...run, ...more }] } }); const actions = "Actions for January 2026";
  const first = openPage(<DepreciationPage />, "depreciation", "depreciation", all, months()); await menu(actions, "Approve"); await userEvent.click((await dialog()).getByRole("button", { name: "Approve" })); await waitFor(() => expect(first.writes()).toMatchObject([{ path: "depreciation/m1/approve" }])); cleanup();
  openPage(<DepreciationPage />, "depreciation", "depreciation", without(k.approveDepreciation), months()); await press(actions); expect(menuNames()).toEqual(["Show the amounts", "Reject"]); cleanup();
  openPage(<DepreciationPage />, "depreciation", "depreciation", without(k.rejectDepreciation), months()); await press(actions); expect(menuNames()).toEqual(["Show the amounts", "Approve"]); cleanup();
  openPage(<DepreciationPage />, "depreciation", "depreciation", all, months({ status: 1 })); await press(actions); expect(menuNames()).toEqual(["Show the amounts"]);
});

const book = (more: object = {}) => ({ "asset-tax-book": { missing: null, rules: "Test rules", notes: ["Pools are shared."], reviewedBy: null, currency: dollar, year: 2026, from: "2026-01-01", to: "2026-12-31", lines: [{ taxClass: "2", name: "Class 2", itemId: null, item: null, rate: 0.3, cost: 0, opening: 0, added: 1000, sold: 0, allowance: 300, income: 0, closing: 700 }], allowance: 300, income: 0, closing: 700, problems: [],
  items: [{ id: "i1", kind: 0, taxClass: "2", description: "Old pool", date: "2026-01-01", amount: 1000, allowedBefore: 0 }], years: [], classes: [{ key: "2", name: "Class 2", rate: 0.3, shared: true }], ...more } });
const taxed = (permissions: string[], more?: object) => openPage(<AssetTaxPage />, "asset-tax-book", "asset-tax-book", permissions, book(more));
it("shows the tax book with its warning, and gives each step its key", async () => {
  const first = taxed(all); expect(await screen.findByText(/No tax adviser has checked/)).toBeTruthy(); await press("Send year for approval"); await userEvent.click((await dialog()).getByRole("button", { name: "Send for approval" })); await waitFor(() => expect(first.writes()).toMatchObject([{ method: "POST" }])); cleanup();
  taxed(without(k.prepareTaxYear, k.addTaxOpening, k.removeTaxOpening)); await screen.findByRole("table", { name: "Capital allowances" }); for (const name of ["Send year for approval", "Balance from before", "Actions for Old pool"]) expect(screen.queryByRole("button", { name })).toBeNull(); cleanup();
  const third = taxed([k.viewTaxBook, k.removeTaxOpening]); await menu("Actions for Old pool", "Take out"); await userEvent.click((await dialog()).getByRole("button", { name: "Take out" })); await waitFor(() => expect(third.writes()).toMatchObject([{ method: "DELETE" }])); cleanup();
  const fourth = taxed([k.viewTaxBook, k.addTaxOpening]); await press("Balance from before"); await choose(/^Class/, "Class 2"); await fill("textbox", /What it is/, "Pool of 2025"); await fill("spinbutton", /Left in the pool/, "500"); await press("Add balance"); await waitFor(() => expect(fourth.writes()).toMatchObject([{ method: "POST", body: { taxClass: "2", amount: 500, allowedBefore: 0, date: "2026-01-01" } }])); cleanup();
  const year = { id: "y1", year: 2026, status: 0, allowance: 300, createdById: "someone", createdBy: "Ada", decidedBy: null, decisionReason: null };
  taxed(without(k.rejectTaxYear), { years: [year] }); expect(await screen.findByRole("button", { name: "Approve" })).toBeTruthy(); expect(screen.queryByRole("button", { name: "Reject" })).toBeNull(); cleanup();
  taxed(without(k.approveTaxYear), { years: [year] }); expect(await screen.findByRole("button", { name: "Reject" })).toBeTruthy(); expect(screen.queryByRole("button", { name: "Approve" })).toBeNull();
});

const count = { id: "n1", name: "Year-end count", date: "2026-12-20", location: null, status: 0, total: 1, counted: 1, missing: 0, elsewhere: 1, createdById: "someone", createdBy: "Ada Mensah", decidedBy: null, countedByMe: false, lines: [{ assetId: "a1", number: "FA-0001", name: "Blister machine", serialNumber: "S-9", expected: "Line 1", found: 0, location: null, condition: null, note: null, countedBy: null }] };
const counted = (permissions: string[], more: object = {}) => openPage(<AssetCountDetailPage />, "asset-counts/:id", "asset-counts/n1", permissions, { "asset-counts/n1": { ...count, ...more } });
it("starts, counts and approves with a key each", async () => {
  const list = { "asset-counts": page([count]) }; const start = openPage(<AssetCountsPage />, "asset-counts", "asset-counts", all, list); await press("Start a count"); await fill("textbox", /^Name/, "Spot check"); await press("Start"); await waitFor(() => expect(start.writes()).toMatchObject([{ path: "asset-counts", body: { name: "Spot check", location: null } }])); cleanup();
  openPage(<AssetCountsPage />, "asset-counts", "asset-counts", without(k.startCount), list); await screen.findByRole("link", { name: "Year-end count" }); expect(screen.queryByRole("button", { name: "Start a count" })).toBeNull(); cleanup();
  const first = counted(all); await menu("Actions for FA-0001", "Count"); await userEvent.click(await screen.findByRole("radio", { name: "Missing" })); await press("Save"); expect(await screen.findByText("Say where you looked for it")).toBeTruthy(); await fill("textbox", /Where you looked/, "Everywhere"); await press("Save");
  await waitFor(() => expect(first.writes()).toMatchObject([{ body: { assetId: "a1", found: 2, note: "Everywhere" } }])); cleanup();
  counted(without(k.countAssets, k.approveCount)); await screen.findByRole("table", { name: "Assets to count" }); expect(screen.queryByRole("button", { name: "Approve" })).toBeNull(); expect(screen.queryByRole("button", { name: "Actions for FA-0001" })).toBeNull(); cleanup();
  const last = counted(all); await press("Approve"); await userEvent.click((await dialog()).getByRole("button", { name: "Approve" })); await waitFor(() => expect(last.writes()).toMatchObject([{ path: "asset-counts/n1/approve" }])); cleanup();
  counted(all, { countedByMe: true }); expect(await screen.findByText(/Someone who did not take part approves it/)).toBeTruthy(); expect(screen.queryByRole("button", { name: "Approve" })).toBeNull();
});

it("shows entries without an asset beside the register", async () => {
  const account = { role: 55, accountId: "x", number: "1500", name: "Machines", register: 1200, ledger: 1250, outside: 50 }; const proof = (more: object = {}) => ({ "assets/proof": { asOf: "2026-06-30", currency: dollar, agrees: true, accounts: [{ ...account, ...more }] } });
  openPage(<AssetReportsPage />, "asset-reports", "asset-reports?view=proof&to=2026-06-30", all, proof()); const table = within(await screen.findByRole("table", { name: "Register beside the ledger" })); expect(table.getAllByText("1,250.00").length).toBeGreaterThan(0); expect(screen.getByText(/^Entries made by hand stand on these accounts/)).toBeTruthy(); cleanup();
  openPage(<AssetReportsPage />, "asset-reports", "asset-reports?view=proof&to=2026-06-30", all, proof({ outside: 0, ledger: 1200 })); expect(await screen.findByText(/^The register agrees with the ledger/)).toBeTruthy();
});

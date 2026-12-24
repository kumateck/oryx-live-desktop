// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, Outlet, RouterProvider } from "react-router";
import { afterEach, expect, it, vi } from "vitest";
import { ApiProvider } from "@/shared/api/api-provider";
import { SessionProvider } from "@/shared/auth/session-provider";
import { PageSearchProvider } from "@/shared/search/page-search";
import { forgetSession, rememberSession, stubBackend, userId } from "@/test/backend";
import { modules } from "../registry";
import { canAccess, routeAccessRule } from "../registry-model";
import { SettingsPage } from "./components/settings-page";
import { ledgerKeys as k, needsAnother } from "./lib/ledger";
import { numberFormSchema, settingGroups, settingWords, settingsSchema, type LedgerSetting } from "./lib/settings";

HTMLElement.prototype.hasPointerCapture = () => false;
HTMLElement.prototype.setPointerCapture = () => {};
HTMLElement.prototype.releasePointerCapture = () => {};
HTMLElement.prototype.scrollIntoView = () => {};
// Several of these open the page two or three times, which takes longer on a busy computer.
vi.setConfig({ testTimeout: 20_000 });
afterEach(() => { cleanup(); forgetSession(); });

const dollar = { id: "usd", name: "US Dollar", symbol: "$" };
const company = { id: "c1", legalName: "Practice Pharma", kind: 0, ledgerCurrency: dollar, ledgerDecimals: 2, rateMaxAgeDays: 7, firstDate: "2026-01-01", lastDate: "2026-12-31", version: 1, periods: [], stockCostMethod: 0, stockCostMethodFixed: false };
const base = { explanation: "On: the person who prepared it cannot approve it.", kind: 0, value: "on", default: "on", choices: [], lowest: null, highest: null, unit: null, changeWaits: false };
const entries = { ...base, key: "approval.entry", group: "Second person", name: "Ledger entries" };
const rates = { ...base, key: "approval.rate", group: "Second person", name: "Exchange rates", value: "off", changeWaits: true };
const bank = { ...base, key: "close.bank-agreed", group: "Month close", name: "Bank agrees", explanation: "What happens when this check finds a problem.", kind: 1, value: "right", default: "right",
  choices: [{ value: "right", name: "The month cannot close" }, { value: "sign", name: "A person may sign it with a reason" }, { value: "left-out", name: "Not checked" }] };
const days = { ...base, key: "bank.days", group: "Payments", name: "Waiting days", explanation: null, kind: 2, value: "3", default: "3", lowest: 1, highest: 30, unit: "days" };
const change = { id: "s1", key: "approval.rate", name: "Second person: Exchange rates", oldValue: "Off", value: "On", reason: "The team grew", status: 0, createdById: "someone", createdBy: "Ada Mensah", createdAt: "2026-02-04T09:00:00Z", decidedBy: null, decidedAt: null, decisionReason: null };
const task = { id: "t1", name: "Count the petty cash", detail: "Two people count it.", signerId: "p1", signer: "Ada Mensah", changeWaits: false };
const settings = { settings: [entries, rates, bank, days] as object[], closeTasks: [task] as object[], people: [{ id: "p1", name: "Ada Mensah" }, { id: "p2", name: "Kofi Boateng" }], changes: [change] as object[] };

interface Call { method: string; path: string; body: object | null }
function open(view: string, permissions: string[], answers: { settings?: object; refuse?: string } = {}) {
  const backend = stubBackend({ permissions: [k.viewCompanies, ...permissions] }); const session = backend.fetcher.getMockImplementation();
  rememberSession(); const calls: Call[] = [];
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const url = new URL(input.url); const root = "/api/v1/finance-ledger/";
    if (!url.pathname.startsWith(root)) return session ? session(input, init) : new Response(null, { status: 404 });
    const path = url.pathname.slice(root.length).replace("companies/c1/", "");
    const sent = input.body ? await input.clone().text() : ""; calls.push({ method: input.method, path, body: sent ? JSON.parse(sent) : null });
    if (input.method !== "GET") return answers.refuse ? Response.json({ errors: [{ code: "FinanceLedger.SettingWaits", description: answers.refuse }] }, { status: 409 }) : Response.json("done");
    if (path === "companies") return Response.json([company]);
    return path === "settings" ? Response.json({ ...settings, ...answers.settings }) : new Response(null, { status: 404 });
  });
  const router = createMemoryRouter([{ element: <PageSearchProvider><Outlet /></PageSearchProvider>, children: [{ path: "/finance-ledger/settings", element: <SettingsPage /> }] }], { initialEntries: [`/finance-ledger/settings?company=c1&view=${view}`] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return { router, writes: () => calls.filter((call) => call.method !== "GET") };
}
const click = async (name: string | RegExp) => { await userEvent.click(await screen.findByRole("button", { name })); };
const act = async (row: string, name: string) => { await click(`Actions for ${row}`); await userEvent.click(await screen.findByRole("menuitem", { name })); };
const choose = async (field: RegExp, name: string) => { await userEvent.click(await screen.findByRole("combobox", { name: field })); await userEvent.click(await screen.findByRole("option", { name })); };
const write = async (field: RegExp, value: string) => { await userEvent.type(await screen.findByRole("textbox", { name: field }), value); };
const all = Object.values(k); const without = (...keys: string[]) => all.filter((item) => !keys.includes(item));

it("opens with its own key and never without it", () => {
  const can = (permissions: string[]) => { const rule = routeAccessRule(modules, "/finance-ledger/settings"); return rule !== null && canAccess(rule, { state: "authenticated", permissions: new Set(permissions), departmentType: null }); };
  expect(can([k.viewCompanies, k.viewSettings])).toBe(true); expect(can(without(k.viewSettings))).toBe(false); expect(can(without(k.viewCompanies))).toBe(false);
});

it("puts values in words, keeps the server's groups and limits a number", () => {
  const read = settingsSchema.parse(settings).settings; const [first, , check, number] = read as [LedgerSetting, LedgerSetting, LedgerSetting, LedgerSetting];
  expect([settingWords(first, "off"), settingWords(check, "sign"), settingWords(check, "new-one"), settingWords(number, "3")]).toEqual(["Off", "A person may sign it with a reason", "new-one", "3 days"]);
  expect(settingGroups(read).map((group) => [group.name, group.settings.length])).toEqual([["Second person", 2], ["Month close", 1], ["Payments", 1]]);
  const allows = (value: number) => numberFormSchema(number).safeParse({ value, reason: "X" }).success; expect([allows(0), allows(1), allows(30), allows(31), allows(2.5)]).toEqual([false, true, true, false, false]);
});

it("offers approval to the person who prepared a document only when the company allows it", () => {
  const mine = (ownMayApprove: boolean) => needsAnother({ createdById: "me", ownMayApprove }, "me");
  expect([mine(false), mine(true), needsAnother({ createdById: "other", ownMayApprove: false }, "me")]).toEqual([true, false, false]);
});

it("shows every setting with its value, and offers no change while one waits", async () => {
  open("settings", all); const people = within(await screen.findByRole("table", { name: "Second person" }));
  expect(people.getByText("Ledger entries")).toBeTruthy(); expect(people.getByText("Usual: On")).toBeTruthy(); expect(people.getByText("A change waits")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Actions for Exchange rates" })).toBeNull(); expect(screen.getByText("The month cannot close")).toBeTruthy(); expect(screen.getByRole("button", { name: "Changes (1 waits)" })).toBeTruthy();
  expect(screen.getByRole("link", { name: "Posting rules" }).getAttribute("href")).toBe("/finance-ledger/rules?company=c1");
});

it("sends a change with its reason for approval, and shows the server's reason when it refuses", async () => {
  const { writes } = open("settings", all, { refuse: "A change of this setting already waits. Decide it first." });
  await act("Bank agrees", "Change"); await click("Send for approval"); expect(await screen.findByText("Say why")).toBeTruthy(); expect(writes()).toHaveLength(0);
  await write(/Why/, "Small company"); await click("Send for approval"); expect(await screen.findByText("This is already the value in use.")).toBeTruthy(); expect(writes()).toHaveLength(0);
  await choose(/New value/, "Not checked"); await click("Send for approval");
  await waitFor(() => expect(writes()).toEqual([{ method: "POST", path: "settings/changes", body: { key: "close.bank-agreed", value: "left-out", reason: "Small company" } }]));
  expect(await screen.findByText(/already waits/)).toBeTruthy();
});

it("adds, changes and stops a close task", async () => {
  const { writes } = open("close-tasks", all);
  await click("New task"); await write(/^Task/, "Check the safe"); await write(/What to do/, "Open and count."); await choose(/Who signs it/, "Kofi Boateng"); await write(/Why/, "House rule"); await click("Send for approval");
  await waitFor(() => expect(writes()[0]).toEqual({ method: "POST", path: "settings/close-tasks", body: { id: null, name: "Check the safe", detail: "Open and count.", signerId: "p2", inUse: true, reason: "House rule" } }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  await act("Count the petty cash", "Stop"); await write(/Why/, "No petty cash"); await click("Send for approval");
  await waitFor(() => expect(writes()[1]).toEqual({ method: "POST", path: "settings/close-tasks", body: { id: "t1", name: task.name, detail: task.detail, signerId: "p1", inUse: false, reason: "No petty cash" } }));
});

it("lets another person approve a change, and the person who asked only withdraw it", async () => {
  const { writes } = open("changes", all); const row = "the change of Second person: Exchange rates";
  await act(row, "Approve"); await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Approve" }));
  await waitFor(() => expect(writes()).toEqual([{ method: "POST", path: "settings/changes/s1/approve", body: null }]));
  cleanup(); open("changes", all, { settings: { changes: [{ ...change, createdById: userId }] } }); await click(`Actions for ${row}`);
  expect((await screen.findAllByRole("menuitem")).map((item) => item.textContent)).toEqual(["Withdraw"]); expect(screen.getByText("Another person must approve it")).toBeTruthy();
});

it("hides each action without its key", async () => {
  open("settings", without(k.changeSettings)); await screen.findByRole("table", { name: "Second person" }); expect(screen.queryByRole("button", { name: "Actions for Ledger entries" })).toBeNull();
  cleanup(); open("close-tasks", without(k.changeSettings)); await screen.findByText("Count the petty cash"); expect(screen.queryByRole("button", { name: "New task" })).toBeNull();
  cleanup(); open("changes", without(k.approveSettings)); await click(/^Actions for the change/); expect((await screen.findAllByRole("menuitem")).map((item) => item.textContent)).toEqual(["Reject"]);
});

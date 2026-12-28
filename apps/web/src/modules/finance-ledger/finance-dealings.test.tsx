// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, Outlet, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import { ApiProvider } from "@/shared/api/api-provider";
import { SessionProvider } from "@/shared/auth/session-provider";
import { PageSearchProvider } from "@/shared/search/page-search";
import { forgetSession, rememberSession, stubBackend } from "@/test/backend";
import { DealingDetailPage } from "./components/dealing-detail-page";
import { DealingFormPage } from "./components/dealing-form-page";
import { DealingsPage } from "./components/dealings-page";
import * as s from "./finance-groups.samples";
import { claimOptions, dealingFormSchema, dealingKind, dealingState, dealingSteps } from "./lib/dealings";
import { factTypeLabel } from "./lib/facts";
import { ledgerKeys as k, roleLabel } from "./lib/ledger";

HTMLElement.prototype.hasPointerCapture = () => false; HTMLElement.prototype.scrollIntoView = () => {};
afterEach(() => { cleanup(); forgetSession(); });

function open(address: string, permissions: string[], refuses?: string) {
  const backend = stubBackend({ permissions: [k.viewCompanies, k.viewDealings, ...permissions] }); const session = backend.fetcher.getMockImplementation(); rememberSession();
  const calls: { method: string; path: string; query: Record<string, string>; body: object | null }[] = [];
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const url = new URL(input.url); const root = "/api/v1/finance-ledger/"; if (!url.pathname.startsWith(root)) return session ? session(input, init) : new Response(null, { status: 404 });
    const path = url.pathname.slice(root.length).replace("companies/c1/", "").replace("group-dealings", "d"); const text = input.method === "GET" ? "" : await input.clone().text(); const body: object | null = text ? JSON.parse(text) : null;
    calls.push({ method: input.method, path, query: Object.fromEntries(url.searchParams), body });
    if (input.method !== "GET") return refuses ? Response.json({ errors: [{ code: "FinanceLedger.NotPosted", description: refuses }] }, { status: 409 }) : Response.json("d1");
    if (path === "companies") return Response.json([s.maker]); if (path === "currencies") return Response.json([s.dollar, s.cedi]); if (path === "d/partners") return Response.json([{ companyId: "c2", name: "Practice Distribution" }]); if (path === "d/stock") return Response.json(s.paged(s.stock));
    if (path === "accounts") return Response.json([{ id: "a62", number: "6200", name: "Administration", type: 4, role: null, control: null, group: 8, isClosed: false, version: 0 }, { id: "a10", number: "1000", name: "Bank", type: 0, role: 0, control: null, group: 1, isClosed: false, version: 0 }]);
    if (path === "d") return Response.json(s.paged(url.searchParams.get("open") === "true" ? [s.dealing, s.owed] : s.dealings));
    const one = s.dealings.find((item) => path === `d/${item.id}`); return one ? Response.json(one) : new Response(null, { status: 404 });
  });
  const at = (path: string, element: React.ReactNode) => ({ path: `/finance-ledger/${path}`, element });
  const router = createMemoryRouter([{ element: <PageSearchProvider><Outlet /></PageSearchProvider>, children: [at("group-dealings", <DealingsPage />), at("group-dealings/new", <DealingFormPage />), at("group-dealings/:id", <DealingDetailPage />)] }], { initialEntries: [`/finance-ledger/${address}`] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return { router, calls, sent: () => calls.filter((call) => call.method !== "GET"), last: (path: string) => calls.filter((call) => call.path === path).at(-1) };
}
const click = async (name: string | RegExp) => { await userEvent.click(await screen.findByRole("button", { name })); };
const pick = async (label: string | RegExp, option: string | RegExp) => { await userEvent.click(await screen.findByRole("combobox", { name: label })); await userEvent.click(await screen.findByRole("option", { name: option })); };
const write = async (label: string | RegExp, value: string, role: "textbox" | "spinbutton" = "textbox") => { const field = await screen.findByRole(role, { name: label }); await userEvent.clear(field); await userEvent.type(field, value); };
const all = Object.values(k); const without = (...keys: string[]) => all.filter((item) => !keys.includes(item)); const button = (name: string | RegExp) => screen.queryByRole("button", { name });

it("lists dealings in the words of the company that looks at them", async () => {
  const { last } = open("group-dealings?company=c1", all); const table = within(await screen.findByRole("table", { name: "Dealings with group companies" })); await table.findByText("IC-0001");
  for (const words of ["Cancellation waits for you", "Awaiting approval", "Disputed, answer it", "$ 5,000.00"]) expect(table.getAllByText(words).length).toBeGreaterThan(0); expect(table.getAllByText("Waits for you to accept")).toHaveLength(2);
  await click("Not paid yet"); await waitFor(() => expect(last("d")?.query).toMatchObject({ open: "true" })); await click("Disputed"); await waitFor(() => expect(last("d")?.query).toMatchObject({ status: "3" })); cleanup();
  open("group-dealings?company=c1", without(k.createDealing)); await screen.findByText("IC-0001"); expect(screen.queryByRole("link", { name: "New dealing" })).toBeNull();
});

it("shows a dealing with its batches, what settled it and the entry of this company only", async () => {
  open("group-dealings/d1?company=c1", all); await screen.findByRole("table", { name: "Batches" }); expect(screen.getByText("1,000 pack")).toBeTruthy(); expect(screen.getByText("Cost plus a margin")).toBeTruthy(); expect(screen.getByRole("link", { name: "IC-0002" }).getAttribute("href")).toBe("/finance-ledger/group-dealings/d2?company=c1");
  expect(screen.getByRole("link", { name: "Entry 14" }).getAttribute("href")).toBe("/finance-ledger/entries/n1?company=c1"); expect(button("Ask to cancel")).toBeTruthy(); cleanup();
  open("group-dealings/d1?company=c1", without(k.viewEntries, k.askCancellation)); await screen.findByRole("table", { name: "Batches" }); expect(screen.queryByRole("link", { name: "Entry 14" })).toBeNull(); expect(button("Ask to cancel")).toBeNull();
});

it.each([["d7", "Approve and send", k.approveDealing, "d/d7/approve", { version: 0 }, "Approve and send"], ["d3", "Accept", k.acceptDealing, "d/d3/accept", { version: 1 }, "Accept"], ["d6", "Agree to cancel", k.answerCancellation, "d/d6/cancellation/answer", { version: 3, agree: true }, "Agree"]] as const)("%s: %s needs its own key and asks first", async (id, name, key, path, body, confirm) => {
  open(`group-dealings/${id}?company=c1`, without(key)); await screen.findByText("Practice Pharma", { selector: "span" }); expect(button(name)).toBeNull(); cleanup();
  const { sent } = open(`group-dealings/${id}?company=c1`, all); await click(name); await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: confirm }));
  await waitFor(() => expect(sent().map((call) => [call.path, call.body])).toEqual([[path, body]]));
});

it.each([["d3", "Dispute", k.disputeDealing, "d/d3/dispute"], ["d5", "Answer and send again", k.createDealing, "d/d5/answer"], ["d5", "Withdraw", k.withdrawDealing, "d/d5/withdraw"], ["d6", "Keep the dealing", k.answerCancellation, "d/d6/cancellation/answer"]] as const)("%s: %s needs its own key and a reason", async (id, name, key, path) => {
  open(`group-dealings/${id}?company=c1`, without(key)); await screen.findByText("Practice Pharma", { selector: "span" }); expect(button(name)).toBeNull(); cleanup();
  const { sent } = open(`group-dealings/${id}?company=c1`, all); await click(name); const dialog = within(await screen.findByRole("dialog")); await userEvent.type(dialog.getByRole("textbox"), "Because"); await userEvent.click(dialog.getByRole("button", { name }));
  await waitFor(() => expect(sent()[0]).toMatchObject({ path, body: { reason: "Because" } }));
});

it("asks for the cost account when the other company paid, and shows why the server refused", async () => {
  const { sent } = open("group-dealings/d4?company=c1", all, "The books of Practice Distribution cannot take this yet."); await click("Accept"); const dialog = within(await screen.findByRole("dialog")); await userEvent.click(dialog.getByRole("button", { name: "Accept" })); expect(await dialog.findByText("Choose the cost account")).toBeTruthy(); expect(sent()).toEqual([]);
  await userEvent.click(dialog.getByRole("combobox")); expect(screen.queryByRole("option", { name: "1000 Bank" })).toBeNull(); await userEvent.click(await screen.findByRole("option", { name: "6200 Administration" })); await userEvent.click(dialog.getByRole("button", { name: "Accept" }));
  expect(await dialog.findByText(/cannot take this yet/)).toBeTruthy(); expect(sent()[0]).toMatchObject({ path: "d/d4/accept", body: { version: 1, costAccountId: "a62" } });
});

it("prepares a sale of goods from the company's own batches", async () => {
  const { sent } = open("group-dealings/new?company=c1", all); await pick("What it is", "Goods"); await pick("Other company", "Practice Distribution"); await pick("How the price was set", "Cost plus a margin"); await write(/Description/, "Tablets"); await pick("Batch", /TB-2601/); await write("Quantity", "1000", "spinbutton"); await write("Price of the quantity", "8000", "spinbutton"); await click("Send for approval");
  await waitFor(() => expect(sent()[0]?.body).toMatchObject({ kind: 0, otherCompanyId: "c2", isClaim: true, priceBasis: 2, amount: 0, currencyId: "usd", lots: [{ lotId: "l1", quantity: 1000, amount: 8000 }], parts: [] }));
});

it("settles only what is open, and a set-off takes the same from both sides", async () => {
  const { sent, last } = open("group-dealings/new?company=c1", all); await pick("What it is", "Set-off"); await pick("Other company", "Practice Distribution"); await write(/Description/, "January"); await write(/Agreement it rests on/, "Agreement 7");
  await write("Settle of IC-0001", "9000", "spinbutton"); await write("Settle of IC-0008", "400", "spinbutton"); expect(last("d")?.query).toMatchObject({ open: "true", otherCompanyId: "c2" }); await click("Send for approval"); expect(await screen.findByText("At most what is open")).toBeTruthy(); expect(sent()).toEqual([]);
  await write("Settle of IC-0001", "500", "spinbutton"); await click("Send for approval"); expect(await screen.findByText("A set-off takes the same amount from both sides")).toBeTruthy(); await write("Settle of IC-0001", "400", "spinbutton"); await click("Send for approval");
  await waitFor(() => expect(sent()[0]?.body).toMatchObject({ kind: 7, isClaim: true, agreement: "Agreement 7", parts: [{ dealingId: "d1", amount: 400 }, { dealingId: "d8", amount: 400 }] }));
});

it("pays what this company owes, and lists only that", async () => {
  const pays = open("group-dealings/new?company=c1", all); await pick("What it is", "Payment"); await userEvent.click(await screen.findByRole("radio", { name: "This company pays it" })); await pick("Other company", "Practice Distribution"); await write(/Description/, "Storage"); await write("Settle of IC-0008", "150", "spinbutton"); expect(screen.queryByRole("spinbutton", { name: "Settle of IC-0001" })).toBeNull(); await click("Send for approval");
  await waitFor(() => expect(pays.sent()[0]?.body).toMatchObject({ kind: 6, isClaim: false, amount: 0, parts: [{ dealingId: "d8", amount: 150 }] }));
});

it("offers steps by side, person and state", () => {
  expect(dealingSteps(s.prepared, "u1")).toEqual(["approve", "withdraw"]); expect(dealingSteps({ ...s.prepared, preparedHere: false }, "u1")).toEqual([]); expect(dealingSteps(s.incoming, "u1")).toEqual(["accept", "dispute"]); expect(dealingSteps(s.incoming, "u2")).toEqual(["dispute"]);
  expect(dealingSteps(s.cancelling, "u3")).toEqual(["refuse"]); expect(dealingSteps({ ...s.cancelling, cancelWaitsHere: false }, "u1")).toEqual([]); expect(dealingSteps({ ...s.dealing, status: 5 }, "u1")).toEqual([]); expect(dealingState({ ...s.dealing, status: 5 })).toBe("Cancelled"); expect(dealingState({ ...s.incoming, preparedHere: true })).toBe("With the other company");
  expect(claimOptions(dealingKind.payment).map((item) => item.label)).toEqual(["This company receives it", "This company pays it"]); expect([factTypeLabel(121), factTypeLabel(128), roleLabel(91)]).toEqual(["Goods bought from a group company", "Share in a company sold", "Owed by group companies"]);
  const base = { kind: { value: "4", label: "" }, other: { value: "c2", label: "" }, claim: "no", date: new Date(2026, 0, 5), dueDate: null, document: "", description: "X", currency: { value: "usd", label: "" }, amount: 5, priceBasis: null, agreement: "", costAccount: null, lots: [], parts: [] };
  expect(dealingFormSchema.safeParse(base).error?.issues.map((issue) => issue.path[0])).toEqual(["costAccount"]); expect(dealingFormSchema.safeParse({ ...base, claim: "yes" }).success).toBe(true); expect(dealingFormSchema.safeParse({ ...base, claim: "yes", dueDate: new Date(2026, 0, 4) }).success).toBe(false);
});

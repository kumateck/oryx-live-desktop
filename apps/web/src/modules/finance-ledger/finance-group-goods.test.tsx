// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, Outlet, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import { ApiProvider } from "@/shared/api/api-provider";
import { SessionProvider } from "@/shared/auth/session-provider";
import { PageSearchProvider } from "@/shared/search/page-search";
import { forgetSession, rememberSession, stubBackend } from "@/test/backend";
import { GroupGoodsPage } from "./components/group-goods-page";
import * as s from "./finance-groups.samples";
import { ledgerKeys as k } from "./lib/ledger";

HTMLElement.prototype.hasPointerCapture = () => false; HTMLElement.prototype.scrollIntoView = () => {};
afterEach(() => { cleanup(); forgetSession(); });

const live = { id: "k1", batchId: "b0", batchNumber: "RM-1", material: "Active ingredient", grnNumber: "GRN-1", quantity: 400, note: "Same label", createdAt: "2026-01-05T08:00:00Z", createdBy: "Maker Tester", undoneAt: null, undoneBy: null, undoReason: null };
const goods = { lotId: "l1", number: "RM-1", itemName: "Active ingredient", unit: "kg", seller: "Practice Distribution", bought: 1_000, linked: 400, inQuarantine: 600, links: [{ ...live, id: "k0", batchNumber: "RM-9", undoneAt: "2026-01-04T08:00:00Z", undoneBy: "Checker Tester", undoReason: "Wrong pallet" }, live] };
const received = [{ batchId: "b1", batchNumber: "RM-1", material: "Active ingredient", grnNumber: "GRN-2", receivedOn: "2026-01-06", quantity: 600, unit: "kg", inLedgerUnit: 600, needsNote: false, refusal: null },
  { batchId: "b2", batchNumber: "RM-2", material: "Active ingredient", grnNumber: "GRN-3", receivedOn: "2026-01-06", quantity: 100, unit: "kg", inLedgerUnit: 100, needsNote: true, refusal: null },
  { batchId: "b3", batchNumber: "RM-3", material: "Starch", grnNumber: "GRN-4", receivedOn: "2026-01-06", quantity: 5, unit: "kg", inLedgerUnit: 5, needsNote: true, refusal: "The batch is Starch." }];

function open(permissions: string[], refuses?: string) {
  const backend = stubBackend({ permissions: [k.viewCompanies, k.viewGroupGoods, ...permissions] }); const session = backend.fetcher.getMockImplementation(); rememberSession();
  const calls: { method: string; path: string; query: Record<string, string>; body: object | null }[] = [];
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const url = new URL(input.url); const root = "/api/v1/finance-ledger/"; if (!url.pathname.startsWith(root)) return session ? session(input, init) : new Response(null, { status: 404 });
    const path = url.pathname.slice(root.length).replace("companies/c1/", ""); const text = input.method === "GET" ? "" : await input.clone().text(); const body: object | null = text ? JSON.parse(text) : null;
    calls.push({ method: input.method, path, query: Object.fromEntries(url.searchParams), body });
    if (input.method !== "GET") return refuses ? Response.json({ errors: [{ code: "FinanceLedger.GroupGoodsPosted", description: refuses }] }, { status: 409 }) : Response.json("k2");
    if (path === "companies") return Response.json([s.maker]); if (path === "group-goods") return Response.json(s.paged([goods])); if (path === "group-goods/l1/received-batches") return Response.json(s.paged(received));
    return new Response(null, { status: 404 });
  });
  const router = createMemoryRouter([{ element: <PageSearchProvider><Outlet /></PageSearchProvider>, children: [{ path: "/finance-ledger/group-goods", element: <GroupGoodsPage /> }] }], { initialEntries: ["/finance-ledger/group-goods?company=c1"] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return { sent: () => calls.filter((call) => call.method !== "GET"), last: (path: string) => calls.filter((call) => call.path === path).at(-1) };
}
const menu = async () => { await userEvent.click(await screen.findByRole("button", { name: "Actions for RM-1" })); };
const choose = async (option: RegExp) => { await userEvent.click(await screen.findByRole("combobox", { name: /Batch the store received/ })); await userEvent.click(await screen.findByRole("option", { name: option })); };

it("lists what was bought from the group, with every link and why one was undone", async () => {
  const { last } = open([]); const table = within(await screen.findByRole("table", { name: "Goods from the group" })); await table.findByText("Practice Distribution");
  for (const words of ["1,000 kg", "400 kg", "600 kg", "RM-1, GRN-1 · 400 kg", "Linked by Maker Tester: Same label", "Undone by Checker Tester: Wrong pallet"]) expect(table.getByText(words)).toBeTruthy();
  expect(last("group-goods")?.query).toMatchObject({ open: "true" }); expect(screen.queryByRole("button", { name: "Actions for RM-1" })).toBeNull();
  await userEvent.click(screen.getByRole("button", { name: "All" })); await waitFor(() => expect(last("group-goods")?.query).toMatchObject({ open: "false" }));
});

it("offers each step only with its own key", async () => {
  open([k.linkGroupGoods]); await menu(); expect(await screen.findByRole("menuitem", { name: "Link a received batch" })).toBeTruthy(); expect(screen.queryByRole("menuitem", { name: /Undo the link/ })).toBeNull(); cleanup();
  open([k.undoGroupGoodsLink]); await menu(); expect(await screen.findByRole("menuitem", { name: "Undo the link of RM-1, GRN-1" })).toBeTruthy(); expect(screen.queryByRole("menuitem", { name: "Link a received batch" })).toBeNull();
});

it("links a received batch, and asks for a note when the number differs", async () => {
  const { sent } = open([k.linkGroupGoods]); await menu(); await userEvent.click(await screen.findByRole("menuitem", { name: "Link a received batch" }));
  await userEvent.click(await screen.findByRole("combobox", { name: /Batch the store received/ })); expect(await screen.findByRole("option", { name: /The batch is Starch/ })).toHaveProperty("disabled", true);
  await userEvent.click(await screen.findByRole("option", { name: /RM-2/ })); await userEvent.click(screen.getByRole("button", { name: "Link batch" }));
  expect(await screen.findByText("Say how you know that these are the same goods")).toBeTruthy(); expect(sent()).toEqual([]);
  await userEvent.type(screen.getByRole("textbox", { name: /How you know/ }), "Both numbers are on the label"); await userEvent.click(screen.getByRole("button", { name: "Link batch" }));
  await waitFor(() => expect(sent().map((call) => [call.path, call.body])).toEqual([["group-goods/l1/links", { batchId: "b2", note: "Both numbers are on the label" }]]));
});

it("links the same number without a note, and shows why the server refused", async () => {
  const { sent } = open([k.linkGroupGoods], "Reverse it first, then try again."); await menu(); await userEvent.click(await screen.findByRole("menuitem", { name: "Link a received batch" })); await choose(/GRN-2/); await userEvent.click(screen.getByRole("button", { name: "Link batch" }));
  expect(await screen.findByText(/Reverse it first/)).toBeTruthy(); expect(sent()[0]?.body).toEqual({ batchId: "b1", note: null });
});

it("undoes a link with a reason", async () => {
  const { sent } = open([k.undoGroupGoodsLink]); await menu(); await userEvent.click(await screen.findByRole("menuitem", { name: /Undo the link/ })); const dialog = within(await screen.findByRole("dialog"));
  await userEvent.type(dialog.getByRole("textbox"), "Wrong batch"); await userEvent.click(dialog.getByRole("button", { name: "Undo link" }));
  await waitFor(() => expect(sent().map((call) => [call.path, call.body])).toEqual([["group-goods/links/k1/undo", { reason: "Wrong batch" }]]));
});

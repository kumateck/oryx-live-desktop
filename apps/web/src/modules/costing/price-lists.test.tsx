// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, Outlet, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import { ApiProvider } from "@/shared/api/api-provider";
import { SessionProvider } from "@/shared/auth/session-provider";
import { PageSearchProvider } from "@/shared/search/page-search";
import { AnimatedSearch } from "@/components/shell/animated-search";
import { forgetSession, rememberSession, stubBackend } from "@/test/backend";
import { openMenu } from "@/test/menu";
import { modules } from "../registry";
import { canAccess, routeAccessRule } from "../registry-model";
import { PriceListRevisionsPage } from "./components/price-list-revisions-page";
import { PriceListDetailPage } from "./components/price-list-detail-page";
import { priceListKeys, editablePriceList, priceListSummarySchema } from "./lib/price-lists";

HTMLElement.prototype.hasPointerCapture = () => false;
HTMLElement.prototype.setPointerCapture = () => {};
HTMLElement.prototype.releasePointerCapture = () => {};
HTMLElement.prototype.scrollIntoView = () => {};
afterEach(() => { cleanup(); forgetSession(); });
const id = "10000000-0000-4000-8000-000000000001";
const packing = "10000000-0000-4000-8000-000000000002";
const product = "10000000-0000-4000-8000-000000000003";
const currency = "10000000-0000-4000-8000-000000000004";
const dollars = "10000000-0000-4000-8000-000000000005";
const correctionId = "10000000-0000-4000-8000-000000000006";
const revision = { id, division: null, documentNumber: "FIN/PL/001", revisionNumber: 21, previousRevisionId: null,
  supersedesRevision: 20, effectiveFrom: "2026-12-01T00:00:00Z", revisionReason: "Packaging review", status: 4,
  stage: "Draft", reviewStatus: null, version: 3, lineCount: 2, preparedBy: "Price Officer", createdAt: "2026-11-21T12:00:00Z", approvedAt: null,
  preparedBySignatory: null, checkedBy: null, approvedBy: null };
const line = { id: "line1", productId: product, productPackingId: packing, packingStyle: "24 x 100 ml bottles", productCode: "FP001", productName: "Suspension",
  price: 240, previousPrice: 220, previousCurrencySymbol: "GHS", priceUoM: "pack", currencyId: currency, currencyName: "Cedi", currencySymbol: "GHS" };
interface Call { method: string; path: string; query: string; body: object | null }
let openDivisionRevisionId: string | null = null;
afterEach(() => { openDivisionRevisionId = null; });
function open(address: string, permissions: string[], stage: object = revision, paged = false) {
  const backend = stubBackend({ permissions }); const session = backend.fetcher.getMockImplementation();
  rememberSession(); const calls: Call[] = [];
  let deleted = false;
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const url = new URL(input.url); const path = url.pathname;
    calls.push({ method: input.method, path, query: url.search, body: input.body ? await input.clone().json() : null });
    if (path === "/api/v1/collection") return Response.json({ Currency: [{ id: currency, name: "Cedi", symbol: "GHS" }, { id: dollars, name: "US Dollar", symbol: "$" }] });
    if (path === "/api/v1/costing/price-lists") return Response.json({ data: deleted ? [] : [stage], pageIndex: 1, pageCount: 1, totalRecordCount: deleted ? 0 : 1,
      latestApproved: deleted ? null : { ...stage, status: 1, stage: "Current" }, openRevisionId: null, nextRevisionNumber: 22,
      hasDivisionHistory: true, openDivisionRevisionId });
    if (path.endsWith("/lines") && input.method === "GET") {
      const other = { ...line, id: "line2", productPackingId: "other", productCode: "FP002", productName: "Capsules", packingStyle: "100 ml bottle", price: 12 };
      const pageIndex = Number(url.searchParams.get("page") ?? "1");
      const search = url.searchParams.get("searchQuery")?.toLowerCase();
      const matches = [line, other].filter((item) => !search || [item.productName, item.productCode, item.packingStyle]
        .some((value) => value.toLowerCase().includes(search)));
      const data = paged && !search ? [pageIndex === 2 ? line : other] : matches;
      return Response.json({ data, pageIndex, pageCount: paged && !search ? 2 : 1, totalRecordCount: paged && !search ? 31 : matches.length });
    }
    if (path === `/api/v1/costing/price-lists/${id}/correction`) return Response.json(correctionId, { status: 201 });
    if (path === `/api/v1/costing/price-lists/${correctionId}`) return Response.json({ ...revision, id: correctionId, correctionOfId: id });
    if (path === `/api/v1/costing/price-lists/${id}`) {
      if (input.method === "DELETE") { deleted = true; return new Response(null, { status: 204 }); }
      return deleted ? new Response(null, { status: 404 }) : Response.json(stage);
    }
    if (path === `/api/v1/costing/price-lists/${id}/print`) return Response.json({ revision: stage, lines: [line] });
    if (path === `/api/v1/costing/price-lists/${id}/return`) return new Response(null, { status: 204 });
    if (path === `/api/v1/costing/price-lists/${id}/submit` || input.method === "PUT") return new Response(null,{ status:204 });
    if (path.includes("document-review")) return Response.json({ reviewRequired: true, canConfirm:false, canReturn:false, canResubmit:false, review:null });
    return new Response(null,{status:404});
  });
  const router = createMemoryRouter([{
    element: <PageSearchProvider><AnimatedSearch groups={[]} /><Outlet /></PageSearchProvider>,
    children: [{ path: "/finance/costing", element: <PriceListRevisionsPage /> },
      { path: "/finance/costing/revisions/:id", element: <PriceListDetailPage /> }],
  }], { initialEntries: [address] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router}/></ApiProvider></SessionProvider>);
  return calls;
}
it("requires the price-list view key and never infers it from agreement management", () => {
  const rule=routeAccessRule(modules,`/finance/costing/revisions/${id}`);
  expect(rule).toEqual({kind:"all",permissions:[priceListKeys.view]});
  expect(canAccess(rule ?? {kind:"all",permissions:["never"]},{state:"authenticated",permissions:new Set(["ManageCosting"])})).toBe(false);
  expect(canAccess(rule ?? {kind:"all",permissions:["never"]},{state:"authenticated",permissions:new Set([priceListKeys.view])})).toBe(true);
  expect(editablePriceList(priceListSummarySchema.parse(revision))).toBe(true);
  expect(editablePriceList(priceListSummarySchema.parse({...revision,status:1}))).toBe(false);
});
it("loads the Price List Master without a division and offers a revision with its own permission", async () => {
  const calls=open("/finance/costing",[priceListKeys.view,priceListKeys.revise]);
  expect(await screen.findByText("Rev. 21")).toBeTruthy();
  expect(screen.getByRole("heading",{name:"Price List Master"})).toBeTruthy();
  expect(screen.getByRole("button",{name:"New revision"})).toBeTruthy();
  expect(calls.find(call=>call.path==="/api/v1/costing/price-lists")?.query).not.toContain("division");
  expect(calls.some(call=>call.path.endsWith("/lines") || call.path.endsWith("/print") || call.path.includes("/product/"))).toBe(false);
  await userEvent.click(screen.getByRole("button",{name:"New revision"}));
  const dialog=await screen.findByRole("dialog");
  expect(await within(dialog).findByDisplayValue("22")).toBeTruthy();
});
it("prepares a new revision for the master, never for a division", async () => {
  const calls=open("/finance/costing",[priceListKeys.view,priceListKeys.revise]);
  await userEvent.click(await screen.findByRole("button",{name:"New revision"}));
  const dialog=await screen.findByRole("dialog");
  await userEvent.type(within(dialog).getByRole("textbox",{name:/Revision reason/}),"Annual review");
  await userEvent.click(within(dialog).getByRole("button",{name:"Prepare revision"}));
  await waitFor(()=>expect(calls.find(call=>call.method==="POST")).toMatchObject({ path:"/api/v1/costing/price-lists/revise" }));
  expect(calls.find(call=>call.method==="POST")?.body).toMatchObject({ previousRevisionId:id, revisionNumber:22 });
  expect(calls.find(call=>call.method==="POST")?.body).not.toHaveProperty("division");
});
it("shows an earlier division list as history with no way to prepare one", async () => {
  const calls=open("/finance/costing?division=1",[priceListKeys.view,priceListKeys.create,priceListKeys.revise],{ ...revision, division:1, status:1, stage:"Superseded" });
  expect(await screen.findByText("Rev. 21")).toBeTruthy();
  expect(screen.getByRole("heading",{name:"Earlier division price list"})).toBeTruthy();
  expect(calls.find(call=>call.path==="/api/v1/costing/price-lists")?.query).toContain("division=1");
  expect(screen.queryByRole("button",{name:/New revision|Prepare/})).toBeNull();
  await userEvent.click(screen.getByRole("button",{name:"Price List Master"}));
  await waitFor(()=>expect(calls.filter(call=>call.path==="/api/v1/costing/price-lists").at(-1)?.query).not.toContain("division"));
});
it("waits for an open division revision before the first master is prepared", async () => {
  openDivisionRevisionId="10000000-0000-4000-8000-000000000009";
  open("/finance/costing",[priceListKeys.view,priceListKeys.create,priceListKeys.revise]);
  expect(await screen.findByText(/An earlier division revision is still open/)).toBeTruthy();
  expect(screen.queryByRole("button",{name:/New revision|Prepare/})).toBeNull();
});
it("filters the master's prices by division without changing the revision", async () => {
  const calls=open(`/finance/costing/revisions/${id}`,[priceListKeys.view]);
  await screen.findByText("GHS 240.00");
  await userEvent.click(screen.getByRole("button",{name:"Non-beta-lactam"}));
  await waitFor(()=>expect(calls.some(call=>call.path.endsWith("/lines") && new URLSearchParams(call.query).get("division")==="1")).toBe(true));
  expect(calls.some(call=>call.method!=="GET")).toBe(false);
});
it("shows pack-specific prices and hides writes and print without their own keys", async () => {
  const calls=open(`/finance/costing/revisions/${id}`,[priceListKeys.view]);
  expect(await screen.findByText("GHS 240.00")).toBeTruthy(); expect(screen.getByText("GHS 12.00")).toBeTruthy();
  expect(screen.queryByRole("button",{name:"Add product pack"})).toBeNull();
  expect(screen.queryByRole("button",{name:/Actions for Revision/})).toBeNull();
  expect(calls.some(call=>call.method!=="GET" || call.path.endsWith("/print"))).toBe(false);
});

it("searches all product packs by code, syncs the header, and returns to the first page when cleared", async () => {
  const calls = open(`/finance/costing/revisions/${id}`, [priceListKeys.view], revision, true);
  await screen.findByText("Capsules");
  await userEvent.click(screen.getByRole("button", { name: "Next page" }));
  await screen.findByText("Suspension");
  const input = screen.getByRole<HTMLInputElement>("searchbox", { name: "Search product pack prices" });
  await userEvent.type(input, "fp001");
  await waitFor(() => expect(calls.some((call) => {
    const query = new URLSearchParams(call.query);
    return call.path.endsWith("/lines") && query.get("page") === "1" && query.get("searchQuery") === "fp001";
  })).toBe(true));
  expect(await screen.findByText("Suspension")).toBeTruthy();
  await userEvent.click(screen.getByRole("button", { name: "Open search" }));
  expect(screen.getByRole<HTMLInputElement>("searchbox", { name: "Search products and packing styles" }).value).toBe("fp001");
  await userEvent.clear(input);
  expect(await screen.findByText("Capsules")).toBeTruthy();
});

it.each(["Scheduled", "Current", "Superseded"])("deletes a %s revision after confirmation and refreshes the list", async (stage) => {
  const calls = open("/finance/costing", [priceListKeys.view, priceListKeys.delete], { ...revision, status: 1, stage });
  await screen.findByText("Rev. 21");
  await openMenu("Actions for revision 21");
  await userEvent.click(await screen.findByRole("menuitem", { name: "Delete revision" }));
  const dialog = await screen.findByRole("dialog", { name: "Delete revision 21?" });
  expect(calls.some((call) => call.method === "DELETE")).toBe(false);
  await userEvent.click(within(dialog).getByRole("button", { name: "Delete revision" }));
  expect(await screen.findByText("No Price List Master revisions yet")).toBeTruthy();
  expect(calls.find((call) => call.method === "DELETE")).toMatchObject({
    path: `/api/v1/costing/price-lists/${id}`, query: "?version=3",
  });
});

it("hides deletion and correction on an approved revision without their own permissions", async () => {
  const calls = open("/finance/costing", [priceListKeys.view, priceListKeys.edit],
    { ...revision, status: 1, stage: "Current" });
  await screen.findByText("Rev. 21");
  expect(screen.queryByRole("button", { name: "Actions for revision 21" })).toBeNull();
  await userEvent.click(screen.getByText("Rev. 21"));
  await screen.findByText("GHS 240.00");
  expect(screen.queryByRole("button", { name: "Actions for Revision 21" })).toBeNull();
  expect(calls.filter((call) => call.method === "POST" || call.method === "DELETE")).toEqual([]);
});

it("opens a correction draft under the same revision number", async () => {
  const calls = open(`/finance/costing/revisions/${id}`, [priceListKeys.view, priceListKeys.correct, priceListKeys.edit],
    { ...revision, status: 1, stage: "Current" });
  await screen.findByText("GHS 240.00");
  await openMenu("Actions for Revision 21");
  await userEvent.click(await screen.findByRole("menuitem", { name: "Correct revision" }));
  await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Prepare correction" }));
  expect(await screen.findByRole("heading", { name: "Correction to revision 21" })).toBeTruthy();
  expect(calls.find((call) => call.method === "POST")).toMatchObject({
    path: `/api/v1/costing/price-lists/${id}/correction`, query: "?version=3",
  });
  await openMenu("Actions for Correction to revision 21");
  await userEvent.click(await screen.findByRole("menuitem", { name: "Correct header" }));
  const header = within(await screen.findByRole("dialog", { name: "Correct revision header" }));
  expect(header.getByRole("textbox", { name: /Document number/ })).toBeTruthy();
  expect(header.queryByText("Revision number")).toBeNull();
  expect(header.queryByText("Effective from")).toBeNull();
});
it("submits the exact revision version using the submit permission", async () => {
  const calls=open(`/finance/costing/revisions/${id}`,[priceListKeys.view,priceListKeys.submit]);
  await screen.findByText("GHS 240.00"); await openMenu("Actions for Revision 21");
  await userEvent.click(await screen.findByRole("menuitem",{name:"Send for review"}));
  await waitFor(()=>expect(calls.find(call=>call.method==="POST")?.body).toEqual({version:3}));
});
it("opens print only on request and includes the selected packing style", async () => {
  const calls=open(`/finance/costing/revisions/${id}`,[priceListKeys.view,priceListKeys.print]);
  await screen.findByText("GHS 240.00"); expect(calls.some(call=>call.path.endsWith("/print"))).toBe(false);
  await openMenu("Actions for Revision 21"); await userEvent.click(await screen.findByRole("menuitem",{name:"Print"}));
  await waitFor(()=>expect(calls.some(call=>call.path.endsWith("/print"))).toBe(true));
  expect(await screen.findByRole("dialog")).toBeTruthy();
});

it("sets the pack price in the chosen currency through FormWizard", async () => {
  const calls=open(`/finance/costing/revisions/${id}`,[priceListKeys.view,priceListKeys.edit]);
  await screen.findByText("GHS 240.00");await openMenu("Actions for Suspension / 24 x 100 ml bottles");
  await userEvent.click(await screen.findByRole("menuitem",{name:"Change price"}));
  const dialog=await screen.findByRole("dialog");
  const pricedIn=await within(dialog).findByRole("combobox",{name:/Priced in/});
  await userEvent.click(pricedIn);await userEvent.click(await screen.findByRole("option",{name:"US Dollar ($)"}));
  await userEvent.click(within(dialog).getByRole("button",{name:"Save pack price"}));
  await waitFor(()=>expect(calls.find(call=>call.method==="PUT")?.body).toEqual({version:3,productId:product,productPackingId:packing,price:240,currencyId:dollars,priceUoM:"pack"}));
});
const awaitingApproval = { ...revision, status: 0, stage: "Awaiting approval", reviewStatus: 2, canReturnFromApproval: true };
it("lets the assigned approver return the list for correction, with a reason", async () => {
  const calls = open(`/finance/costing/revisions/${id}`, [priceListKeys.view, priceListKeys.returnFromApproval], awaitingApproval);
  await userEvent.click(await screen.findByRole("button", { name: "Return for correction" }));
  const dialog = await screen.findByRole("dialog");
  await userEvent.click(within(dialog).getByRole("button", { name: "Return" }));
  expect(within(dialog).getByRole("alert").textContent).toBe("Say what needs correcting.");
  expect(calls.some((call) => call.path.endsWith("/return"))).toBe(false);
  await userEvent.type(within(dialog).getByRole("textbox", { name: "What needs correcting" }), "Carton price is per bottle");
  await userEvent.click(within(dialog).getByRole("button", { name: "Return" }));
  await waitFor(() => expect(calls.find((call) => call.path.endsWith("/return"))?.body).toEqual({ version: 3, comments: "Carton price is per bottle" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
});
it.each([
  ["the caller lacks the permission", [priceListKeys.view, priceListKeys.return, priceListKeys.reject], awaitingApproval],
  ["the list is not waiting for the caller", [priceListKeys.view, priceListKeys.returnFromApproval], { ...awaitingApproval, canReturnFromApproval: false }],
])("hides the approver's return when %s", async (_case, permissions, stage) => {
  open(`/finance/costing/revisions/${id}`, permissions, stage);
  await screen.findByText("GHS 240.00");
  expect(screen.queryByRole("button", { name: "Return for correction" })).toBeNull();
});

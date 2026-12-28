import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { createMemoryRouter, Outlet, RouterProvider } from "react-router";
import { ApiProvider } from "@/shared/api/api-provider";
import { SessionProvider } from "@/shared/auth/session-provider";
import { PageSearchProvider } from "@/shared/search/page-search";
import { rememberSession, stubBackend } from "@/test/backend";
import { modules } from "../registry";
import { canAccess, routeAccessRule } from "../registry-model";
import { ledgerKeys as k } from "./lib/ledger";

// Invented books for the tests of assets and leases.
export const dollar = { id: "usd", name: "US Dollar", symbol: "$" }; export const cedi = { id: "ghs", name: "Ghanaian Cedi", symbol: "GH₵" };
export const company = { id: "c1", legalName: "Practice Pharma", kind: 0, ledgerCurrency: dollar, ledgerDecimals: 2, rateMaxAgeDays: 7, firstDate: "2026-01-01", lastDate: "2026-12-31", version: 1, periods: [], stockCostMethod: 0, stockCostMethodFixed: false };
export const page = (rows: object[]) => ({ data: rows, pageIndex: 1, pageCount: 1, totalRecordCount: rows.length, numberOfPagesToShow: 1, startPageIndex: 1, stopPageIndex: 1 });
export const all: string[] = Object.values(k); export const without = (...keys: string[]) => all.filter((item) => !keys.includes(item));
export const opens = (path: string, permissions: string[]) => { const rule = routeAccessRule(modules, path); return rule !== null && canAccess(rule, { state: "authenticated", permissions: new Set(permissions), departmentType: null }); };

export interface Call { method: string; path: string; body: Record<string, unknown> | null }
/** Opens one page over a stubbed server. `reads` answers each address below the company; `refuse` is the server's reason for every write. */
export function openPage(element: ReactNode, route: string, address: string, permissions: string[], reads: Record<string, object>, refuse?: string) {
  const backend = stubBackend({ permissions: [k.viewCompanies, ...permissions] }); const session = backend.fetcher.getMockImplementation(); rememberSession(); const calls: Call[] = [];
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const url = new URL(input.url); const root = "/api/v1/finance-ledger/"; if (!url.pathname.startsWith(root)) return session ? session(input, init) : new Response(null, { status: 404 });
    const path = url.pathname.slice(root.length).replace("companies/c1/", ""); const sent = input.body ? await input.clone().text() : ""; calls.push({ method: input.method, path, body: sent ? JSON.parse(sent) : null });
    if (path === "companies") return Response.json([company]);
    const answer = reads[path]; if (answer) return Response.json(answer);
    if (input.method === "GET") return new Response(null, { status: 404 });
    return refuse ? Response.json({ errors: [{ code: "FinanceLedger.Refused", description: refuse }] }, { status: 409 }) : Response.json("made");
  });
  const router = createMemoryRouter([{ element: <PageSearchProvider><Outlet /></PageSearchProvider>, children: [{ path: `/finance-ledger/${route}`, element }, { path: "*", element: null }] }], { initialEntries: [`/finance-ledger/${address}${address.includes("?") ? "&" : "?"}company=c1`] });
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return { router, writes: () => calls.filter((call) => call.method !== "GET" && !call.path.endsWith("/preview")), calls };
}
export const press = async (name: string | RegExp) => { await userEvent.click(await screen.findByRole("button", { name })); };
export const choose = async (name: string | RegExp, option: string | RegExp) => { await userEvent.click(await screen.findByRole("combobox", { name })); await userEvent.click(await screen.findByRole("option", { name: option })); };
export const fill = async (role: "textbox" | "spinbutton", name: string | RegExp, value: string) => { const field = await screen.findByRole(role, { name }); await userEvent.clear(field); await userEvent.type(field, value); };
export const menu = async (button: string | RegExp, item: string) => { await press(button); await userEvent.click(await screen.findByRole("menuitem", { name: item })); };
export const dialog = async () => within(await screen.findByRole("dialog"));
export const menuNames = () => screen.queryAllByRole("menuitem").map((item) => item.textContent);

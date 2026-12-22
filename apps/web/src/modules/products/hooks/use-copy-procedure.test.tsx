// @vitest-environment jsdom
import userEvent from "@testing-library/user-event";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { createMemoryRouter, RouterProvider } from "react-router";
import { ApiProvider } from "@/shared/api/api-provider";
import { SessionProvider } from "@/shared/auth/session-provider";
import { SessionReady } from "@/test/session-ready";
import { forgetSession, rememberSession, stubBackend } from "@/test/backend";
import { CopyProcedureDialog } from "../components/procedure/copy-procedure-dialog";
import { fromSavedRoutes } from "../lib/procedure";
import { savedRoutesSchema } from "../schemas/procedure-schema";

const source = (id: string, stage: number) => ({ id, stage, productStandardTestProcedure: { stpNumber: "STP-SENDER" } });
const routes = [
  { id: "r1", order: 1, operation: { id: "op1", name: "Bulk testing" }, isCritical: true, responsibleUsers: [{ user: { id: "u1", name: "Analyst" }, action: 7, productAnalyticalRawData: source("source-bulk", 1) }],
    responsibleRoles: [{ role: { id: "role1", name: "QC" }, action: 7, productAnalyticalRawData: source("source-bulk", 1) }, { role: { id: "role2", name: "Store" }, action: 1 }] },
  { id: "r2", order: 2, operation: { id: "op2", name: "Final testing" }, isCritical: true, responsibleUsers: [], responsibleRoles: [{ role: { id: "role1", name: "QC" }, action: 7, productAnalyticalRawData: source("source-finished", 2) }] },
];
const steps = fromSavedRoutes(savedRoutesSchema.parse(routes));
const bulk = { sourceArdId: "source-bulk", status: 0, stage: 1, analysisType: 0, ardId: "own-bulk", stpNumber: "STP-OWN" };
const finishedMissing = { sourceArdId: "source-finished", status: 1, stage: 2, analysisType: 0, ardId: null, stpNumber: null };
const finishedReady = { ...finishedMissing, status: 0, ardId: "own-finished", stpNumber: "STP-OWN" };
const allKeys = ["CanAddProductionProductProcedure", "CanEditProductionProductProcedure", "CanDeleteProductionProductProcedure"];

afterEach(() => { cleanup(); forgetSession(); });

async function open({ from = false, matches = [bulk, finishedReady], permissions = allKeys, saveError, secondMatches }: { from?: boolean; matches?: object[]; permissions?: string[]; saveError?: string; secondMatches?: object[] } = {}) {
  const backend = stubBackend({ permissions });
  const session = backend.fetcher.getMockImplementation(); rememberSession();
  const answer = { matches }; const writes: { path: string; body: string }[] = []; const checks: string[] = []; const onClose = vi.fn();
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return session ? session(input, init) : new Response(null, { status: 500 });
    const url = new URL(input.url); const path = url.pathname;
    if (input.method === "POST") {
      writes.push({ path, body: await input.clone().text() });
      return saveError && path.endsWith("/routes") ? Response.json({ title: "Validation", status: 400, errors: [{ code: "Route.AtrProduct", description: saveError }] }, { status: 400 }) : new Response(null, { status: 204 });
    }
    if (path.endsWith("/procedure-atr-matches")) { checks.push(`${path}?${url.searchParams.toString()}`); return Response.json(secondMatches && path.includes("/second/") ? secondMatches : answer.matches); }
    if (path.endsWith("/routes")) return Response.json(routes);
    if (path === "/api/v1/department") return Response.json({ data: [{ id: "dept", name: "Liquids" }], pageIndex: 1, pageCount: 1 });
    if (path === "/api/v1/product") return Response.json({ data: [{ id: "target", code: "DST", name: "Target" }, { id: "second", code: "TWO", name: "Second" }], pageIndex: 1, pageCount: 1 });
    return new Response(null, { status: 404 });
  });
  const router = createMemoryRouter([{ path: "/", element: <SessionReady><CopyProcedureDialog productId="current" departmentId="dept" action={from ? "from-product" : "to-products"} steps={from ? [] : steps} onClose={onClose} /></SessionReady> }]);
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  const user = userEvent.setup();
  if (from) {
    await user.click(await screen.findByRole("combobox", { name: /Procedure source in/ }));
    await user.click(await screen.findByRole("option", { name: /DST · Target/ }));
    await user.click(screen.getByRole("button", { name: "Load source procedure" }));
  } else {
    await user.click(await screen.findByRole("button", { name: /Select products|Products in/ }));
    await user.click(await screen.findByRole("checkbox", { name: /DST · Target/ }));
    if (secondMatches) await user.click(screen.getByRole("checkbox", { name: /TWO · Second/ }));
    await user.keyboard("{Escape}");
  }
  await waitFor(() => expect(screen.getByRole<HTMLButtonElement>("button", { name: "Review" }).disabled).toBe(false));
  await user.click(screen.getByRole("button", { name: "Review" }));
  await screen.findByText("Procedure steps (2)");
  const submit = () => screen.getByRole<HTMLButtonElement>("button", { name: /^Replace/ });
  return { user, writes, checks, answer, onClose, submit };
}

it.each([false, true])("saves the receiving product's own ATRs with the same people, for copy-from=%s", async (from) => {
  const page = await open({ from });
  expect(screen.getByText(/STP-OWN \(Bulk\)/)).toBeTruthy(); expect(screen.queryByText(/STP-SENDER/)).toBeNull();
  const receiver = from ? "current" : "target";
  expect(page.checks[0]).toContain(`/api/v1/product/${receiver}/procedure-atr-matches`); expect(page.checks[0]).toContain("sourceArdIds=source-bulk&sourceArdIds=source-finished");
  await page.user.click(page.submit()); await waitFor(() => expect(page.onClose).toHaveBeenCalled());
  expect(page.writes).toHaveLength(1); expect(page.writes[0]?.path).toBe(`/api/v1/product/${receiver}/routes`);
  expect(JSON.parse(page.writes[0]?.body ?? "[]")).toMatchObject([
    { responsibleUsers: [{ userId: "u1", action: 7, productAnalyticalRawDataId: "own-bulk" }], responsibleRoles: [{ roleId: "role1", productAnalyticalRawDataId: "own-bulk" }, { roleId: "role2", action: 1, productAnalyticalRawDataId: null }] },
    { responsibleRoles: [{ roleId: "role1", action: 7, productAnalyticalRawDataId: "own-finished" }] }]);
});

it("blocks the copy for a missing ATR until it is removed from the list", async () => {
  const page = await open({ matches: [bulk, finishedMissing] });
  expect(screen.getByText("DST · Target has no Finished chemical ATR.")).toBeTruthy(); expect(page.submit().disabled).toBe(true);
  await page.user.click(screen.getByRole("button", { name: /^Remove the ATR of Final testing/ }));
  expect(screen.getByText(/The whole step is left out/)).toBeTruthy(); expect(page.submit().disabled).toBe(false);
  await page.user.click(screen.getByRole("button", { name: /^Put back the ATR of Final testing/ })); expect(page.submit().disabled).toBe(true);
  await page.user.click(screen.getByRole("button", { name: /^Remove the ATR of Final testing/ })); await page.user.click(page.submit());
  await waitFor(() => expect(page.onClose).toHaveBeenCalled());
  const saved = JSON.parse(page.writes[0]?.body ?? "[]"); expect(saved).toHaveLength(1); expect(saved[0]).toMatchObject({ operationId: "op1", order: 1 });
});

it("asks QC for the missing ATR, stays blocked, and unblocks once QC has created it", async () => {
  const page = await open({ matches: [bulk, finishedMissing] });
  await page.user.click(screen.getByRole("button", { name: /^Ask QC for the ATR of Final testing/ }));
  expect(await screen.findByText(/QC has been asked/)).toBeTruthy(); expect(page.submit().disabled).toBe(true);
  expect(page.writes).toEqual([{ path: "/api/v1/product/target/procedure-atr-requests", body: JSON.stringify({ sourceArdIds: ["source-finished"] }) }]);
  page.answer.matches = [bulk, finishedReady];
  await page.user.click(screen.getByRole("button", { name: "Check again" }));
  await waitFor(() => expect(page.submit().disabled).toBe(false)); expect(screen.getByText(/STP-OWN \(Finished\)/)).toBeTruthy();
});

it("sends neither a copy nor a request to QC without a procedure permission", async () => {
  const page = await open({ permissions: [], matches: [bulk, finishedMissing] });
  await page.user.click(screen.getByRole("button", { name: /^Ask QC/ })); expect(await screen.findByText(/do not have permission/)).toBeTruthy();
  await page.user.click(screen.getByRole("button", { name: /^Remove the ATR/ })); await page.user.click(page.submit());
  await screen.findByText("0 of 1 products were updated."); expect(page.writes).toEqual([]);
});

it("shows the server's reason when it refuses the copy", async () => {
  const page = await open({ saveError: "The procedure was not saved. Step 1 (Bulk testing) uses the Bulk chemical ATR of Source." });
  await page.user.click(page.submit()); expect(await screen.findByText(/uses the Bulk chemical ATR of Source/)).toBeTruthy(); expect(page.onClose).not.toHaveBeenCalled();
});

it("settles each receiving product separately and saves nothing until all of them are settled", async () => {
  const page = await open({ secondMatches: [{ ...bulk, ardId: "second-bulk" }, finishedMissing] });
  expect(screen.getByText("TWO · Second has no Finished chemical ATR.")).toBeTruthy(); expect(screen.queryByText(/DST · Target has no/)).toBeNull(); expect(page.submit().disabled).toBe(true);
  await page.user.click(screen.getByRole("button", { name: /^Remove the ATR of Final testing for TWO/ })); await page.user.click(page.submit());
  await waitFor(() => expect(page.writes).toHaveLength(2));
  const steps = Object.fromEntries(page.writes.map((write) => [write.path, JSON.parse(write.body)]));
  expect(steps["/api/v1/product/target/routes"]).toHaveLength(2); expect(steps["/api/v1/product/second/routes"]).toHaveLength(1);
  expect(steps["/api/v1/product/second/routes"][0].responsibleUsers[0].productAnalyticalRawDataId).toBe("second-bulk");
});

// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import { ApiProvider } from "@/shared/api/api-provider";
import { SessionProvider } from "@/shared/auth/session-provider";
import { forgetSession, rememberSession, stubBackend } from "@/test/backend";
import { PayrollDetailPage } from "./components/payroll-detail-page";
import { PayrollListPage } from "./components/payroll-list-page";
import { employeeId, payrollRun, runId } from "./payroll-fixture";
function open(permissions: string[], status: 1 | 2 = 2, entry = `/hr/payroll-runs/${runId}`) {
  const backend = stubBackend({ permissions: ["CanViewPayrollRuns", ...permissions] });
  const auth = backend.fetcher.getMockImplementation();
  const reads: string[] = [];
  backend.fetcher.mockImplementation(async (input, init) => {
    if (!(input instanceof Request)) return auth ? auth(input, init) : new Response(null, { status: 500 });
    const path = new URL(input.url).pathname;
    reads.push(path);
    if (path === `/api/v1/payroll/runs/${runId}`) return Response.json({ ...payrollRun, status, approved: status === 2 });
    if (path.endsWith("/checks")) return Response.json([{ employeeId, employeeName: "Kofi Test", staffNumber: "S2", message: "This is their final pay." }]);
    if (path.endsWith("/payslips") || path.endsWith("/payroll/runs")) return Response.json({ data: [], pageIndex: 1, pageCount: 0, totalRecordCount: 0 });
    return new Response(null, { status: 404 });
  });
  rememberSession();
  const router = createMemoryRouter(
    [
      { path: "/hr/payroll-runs", element: <PayrollListPage /> },
      { path: "/hr/payroll-runs/:id", element: <PayrollDetailPage /> },
    ],
    { initialEntries: [entry] },
  );
  render(<SessionProvider><ApiProvider><RouterProvider router={router} /></ApiProvider></SessionProvider>);
  return reads;
}
afterEach(() => { cleanup(); forgetSession(); });
const returns = [["CanExportPayeReturn", "PAYE return.xlsx"], ["CanExportSsnitReturn", "SSNIT return.xlsx"], ["CanExportTier2Return", "Tier 2 and 3 return.xlsx"]] as const;
it.each(returns)("%s shows only its own file", async (key, name) => {
  open([key]);
  expect(await screen.findByRole("button", { name })).toBeTruthy();
  for (const [other, hidden] of returns) if (other !== key) expect(screen.queryByRole("button", { name: hidden })).toBeNull();
});
it("holds the returns back until the payroll is approved", async () => {
  open(["CanExportPayeReturn"], 1);
  expect(await screen.findByText("Bank advice and the tax and pension returns are available once this payroll is approved.")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "PAYE return.xlsx" })).toBeNull();
});
it("shows what to check to someone who may see payslips, and asks for it for nobody else", async () => {
  open(["CanViewPayslip"], 1);
  expect(await screen.findByText("This is their final pay.")).toBeTruthy();
  cleanup(); forgetSession();
  const reads = open([], 1);
  await screen.findByText(/Payslip access is required/);
  expect(reads.some((path) => path.endsWith("/checks"))).toBe(false);
});
it("offers the annual return only with its own key, and only for a real year", async () => {
  open(["CanExportPayeReturn"], 2, "/hr/payroll-runs");
  await screen.findByText("No matching payroll runs");
  expect(screen.queryByRole("button", { name: "Annual PAYE return" })).toBeNull();
  cleanup(); forgetSession();
  open(["CanExportAnnualPayeReturn"], 2, "/hr/payroll-runs");
  const user = userEvent.setup();
  await user.click(await screen.findByRole("button", { name: "Annual PAYE return" }));
  const year = screen.getByLabelText("Year");
  await user.clear(year);
  await user.type(year, "20");
  expect(screen.queryByRole("button", { name: /xlsx/ })).toBeNull();
  await user.type(year, "26");
  expect(screen.getByRole("button", { name: "Annual PAYE return 2026.xlsx" })).toBeTruthy();
});
